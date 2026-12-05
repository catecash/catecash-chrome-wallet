import { address, createClient, createKeyPairSignerFromPrivateKeyBytes, createSignableMessage, getBase64EncodedWireTransaction, setTransactionMessageLifetimeUsingBlockhash, signTransactionMessageWithSigners } from '@solana/kit';
import { signer } from '@solana/kit-plugin-signer';
import { solanaRpc } from '@solana/kit-plugin-rpc';
import { systemProgram } from '@solana-program/system';
import { token2022Program, TOKEN_2022_PROGRAM_ADDRESS } from '@solana-program/token-2022';
import { decodeBase58, DEVNET_CATECOIN_MINT, DEVNET_SOLANA_GENESIS, DEVNET_SOLANA_RPC } from './solana-order.js';

export const SOLANA_CLUSTERS = Object.freeze({
  devnet: { rpc: DEVNET_SOLANA_RPC, genesis: DEVNET_SOLANA_GENESIS, mint: DEVNET_CATECOIN_MINT, token: 'Mock Catecoin' },
  mainnet: { rpc: 'https://api.mainnet-beta.solana.com', genesis: '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d', mint: '4kShvfhLCUbNHbiG1PoYyi5e318jrUBtj3HSxqtRpump', token: 'Catecoin' },
});
export const CATECASH_SOLANA_MINT = '5wZHKNWLCBMoSaM5ZYYCinP1muTQiAS5fzwxeZ2Gpump';

export function createSolanaSeed() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  try { return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join(''); }
  finally { bytes.fill(0); }
}

function seedBytes(seed) {
  if (typeof seed !== 'string' || !/^[0-9a-f]{64}$/i.test(seed)) throw new Error('Invalid Solana wallet key.');
  return Uint8Array.from(seed.match(/../g), byte => parseInt(byte, 16));
}

async function walletSigner(seed) {
  const bytes = seedBytes(seed);
  try { return await createKeyPairSignerFromPrivateKeyBytes(bytes); }
  finally { bytes.fill(0); }
}

export async function solanaAddress(seed) { return (await walletSigner(seed)).address; }

// Use only after the wallet UI shows the exact challenge and the owner approves it.
export async function signSolanaMessage(seed, message) {
  if (typeof message !== 'string' || !message || message.length > 4096) throw new Error('Invalid Solana message.');
  const authority = await walletSigner(seed);
  const [signed] = await authority.signMessages([createSignableMessage(message)]);
  const signature = signed[authority.address];
  if (!(signature instanceof Uint8Array) || signature.length !== 64) throw new Error('Solana message signing failed.');
  return { owner: authority.address, signature: btoa(String.fromCharCode(...signature)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
}

export function tokenAmount(input, decimals) {
  if (typeof input !== 'string' || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(input)) throw new Error('Enter a positive amount.');
  const [whole, fraction = ''] = input.split('.');
  if (fraction.length > decimals) throw new Error(`Amount has more than ${decimals} decimal places.`);
  const units = BigInt(whole) * 10n ** BigInt(decimals) + BigInt((fraction + '0'.repeat(decimals - fraction.length)) || '0');
  if (units < 1n || units > 18446744073709551615n) throw new Error('Amount is out of range.');
  return units;
}

function clusterFor(cluster) {
  const config = SOLANA_CLUSTERS[cluster];
  if (!config) throw new Error('Unknown Solana network.');
  return config;
}

async function rpc(config, method, params) {
  const response = await fetch(config.rpc, { method: 'POST', cache: 'no-store', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  if (!response.ok) throw new Error(`Solana RPC returned HTTP ${response.status}.`);
  const body = await response.json();
  if (body.error || body.result == null) throw new Error(`Solana RPC rejected ${method}.`);
  return body.result;
}

async function verifyCluster(config) {
  if (await rpc(config, 'getGenesisHash', []) !== config.genesis) throw new Error('Solana RPC returned the wrong network.');
}

async function verifyMint(config, mint = config.mint) {
  const account = (await rpc(config, 'getAccountInfo', [mint, { encoding: 'jsonParsed', commitment: 'confirmed' }])).value;
  const info = account?.data?.parsed?.info;
  if (account?.owner !== TOKEN_2022_PROGRAM_ADDRESS || account.data?.parsed?.type !== 'mint' || info?.decimals !== 6) {
    throw new Error('The pinned Solana token mint is unavailable or has changed.');
  }
}

export async function solanaBalances(seed, cluster) {
  const config = clusterFor(cluster);
  const owner = await solanaAddress(seed);
  await verifyCluster(config);
  const [sol, tokens, catecashTokens] = await Promise.all([
    rpc(config, 'getBalance', [owner, { commitment: 'confirmed' }]),
    rpc(config, 'getTokenAccountsByOwner', [owner, { mint: config.mint }, { encoding: 'jsonParsed', commitment: 'confirmed' }]),
    cluster === 'mainnet' ? rpc(config, 'getTokenAccountsByOwner', [owner, { mint: CATECASH_SOLANA_MINT }, { encoding: 'jsonParsed', commitment: 'confirmed' }]) : Promise.resolve(null),
  ]);
  const sumToken = (result, mint) => result.value.reduce((sum, account) => {
    const info = account.account.data?.parsed?.info;
    if (account.account.owner !== TOKEN_2022_PROGRAM_ADDRESS || info?.owner !== owner || info?.mint !== mint ||
        info?.tokenAmount?.decimals !== 6 || !/^(?:0|[1-9]\d*)$/.test(info?.tokenAmount?.amount ?? '')) {
      throw new Error('Unexpected Solana token account.');
    }
    return sum + BigInt(info.tokenAmount.amount);
  }, 0n);
  return { owner, sol: BigInt(sol.value), catecoin: sumToken(tokens, config.mint),
    catecash: catecashTokens ? sumToken(catecashTokens, CATECASH_SOLANA_MINT) : 0n };
}

export async function sendSolana(seed, cluster, asset, recipient, amount) {
  const config = clusterFor(cluster);
  decodeBase58(recipient);
  const destination = address(recipient);
  const authority = await walletSigner(seed);
  if (destination === authority.address) throw new Error('Choose another recipient.');
  if (!['SOL', 'Catecoin', 'CATECASH'].includes(asset) || (asset === 'CATECASH' && cluster !== 'mainnet')) throw new Error('Unknown Solana asset.');
  const units = tokenAmount(amount, asset === 'SOL' ? 9 : 6);
  await verifyCluster(config);
  const client = createClient().use(signer(authority)).use(solanaRpc({ rpcUrl: config.rpc })).use(systemProgram()).use(token2022Program());
  const plan = asset === 'SOL'
    ? client.system.instructions.transferSol({ source: authority, destination, amount: units })
    : client.token2022.instructions.transferToATA({ mint: address(asset === 'CATECASH' ? CATECASH_SOLANA_MINT : config.mint), authority, recipient: destination, amount: units, decimals: 6 });
  if (asset !== 'SOL') await verifyMint(config, asset === 'CATECASH' ? CATECASH_SOLANA_MINT : config.mint);
  const message = await plan.planTransaction();
  const latest = (await rpc(config, 'getLatestBlockhash', [{ commitment: 'confirmed' }])).value;
  const signed = await signTransactionMessageWithSigners(setTransactionMessageLifetimeUsingBlockhash(latest, message));
  return rpc(config, 'sendTransaction', [getBase64EncodedWireTransaction(signed), { encoding: 'base64', skipPreflight: false, preflightCommitment: 'confirmed' }]);
}
