import { getPublicKeyAsync, signAsync } from '@noble/ed25519';
import {
  address, appendTransactionMessageInstructions, blockhash, compileTransaction,
  createNoopSigner, createTransactionMessage, getAddressDecoder, getBase64EncodedWireTransaction,
  getSignatureFromTransaction, isOffCurveAddress, setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash
} from '@solana/kit';
import { getTransferSolInstruction, SYSTEM_PROGRAM_ADDRESS } from '@solana-program/system';
import {
  findAssociatedTokenPda, getCreateAssociatedTokenIdempotentInstruction,
  getTransferCheckedInstruction, TOKEN_2022_PROGRAM_ADDRESS
} from '@solana-program/token-2022';

export const SOLANA_NETWORKS = Object.freeze({
  mainnet: {
    label: 'Mainnet',
    rpc: 'https://api.mainnet-beta.solana.com',
    genesis: '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d',
    mint: '4kShvfhLCUbNHbiG1PoYyi5e318jrUBtj3HSxqtRpump'
  },
  devnet: {
    label: 'DevNet',
    rpc: 'https://api.devnet.solana.com',
    genesis: 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG',
    mint: '2HRmb6QN45SNNG3uxfqSSZS9cHQNu9iLyUUvTMpazm3t'
  }
});
export const CATECASH_SOLANA_MINT = '5wZHKNWLCBMoSaM5ZYYCinP1muTQiAS5fzwxeZ2Gpump';
export const SOLANA_DECIMALS = Object.freeze({ SOL: 9, Catecoin: 6, CATECASH: 6 });
const MAX_U64 = (1n << 64n) - 1n;
const CONFIRMED = { commitment: 'confirmed' };
const PARSED = { ...CONFIRMED, encoding: 'jsonParsed' };
const encode = new TextEncoder();
const base64 = bytes => btoa(String.fromCharCode(...bytes));

async function solanaKey(secrets) {
  if (!/^[0-9a-f]{64}$/i.test(secrets?.cateKey ?? '')) throw new Error('Wallet contains an invalid Catecash key.');
  // Derive a distinct signing key so existing encrypted Chrome backups also restore the Solana address.
  const cateKey = Uint8Array.from(secrets.cateKey.match(/.{2}/g), byte => parseInt(byte, 16));
  try {
    const key = await crypto.subtle.importKey('raw', cateKey, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC', key, encode.encode('Catecash Chrome Wallet Solana Ed25519 v1')));
  } finally { cateKey.fill(0); }
}

export async function solanaAddress(secrets) {
  const seed = await solanaKey(secrets);
  try { return getAddressDecoder().decode(await getPublicKeyAsync(seed)); }
  finally { seed.fill(0); }
}

export async function signSolanaMessage(secrets, message) {
  if (typeof message !== 'string' || message.length > 4096) throw new Error('Invalid Solana message.');
  const seed = await solanaKey(secrets);
  try {
    const owner = getAddressDecoder().decode(await getPublicKeyAsync(seed));
    const signature = await signAsync(encode.encode(message), seed);
    return { owner, signature: base64(signature).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
  } finally { seed.fill(0); }
}

export function solanaAmount(text, decimals) {
  if (!/^(?:0|[1-9]\d{0,19})(?:\.\d{1,9})?$/.test(text)) throw new Error('Enter a valid amount.');
  const [whole, fraction = ''] = text.split('.');
  if (fraction.length > decimals) throw new Error(`Enter at most ${decimals} decimal places.`);
  const units = BigInt(whole + fraction.padEnd(decimals, '0'));
  if (units < 1n || units > MAX_U64) throw new Error('Amount is out of range.');
  return units;
}

function lamports(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Solana RPC returned an invalid lamport amount.');
  return BigInt(value);
}

async function verifiedRpc(cluster, fetchImpl) {
  if (!Object.hasOwn(SOLANA_NETWORKS, cluster)) throw new Error('Unknown Solana network.');
  const expected = SOLANA_NETWORKS[cluster];
  async function rpc(method, params = []) {
    const response = await fetchImpl(expected.rpc, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error(`Solana RPC is unavailable (HTTP ${response.status}).`);
    const body = await response.json();
    if (body.error || !Object.hasOwn(body, 'result')) throw new Error(`Solana RPC rejected ${method}.`);
    return body.result;
  }
  if (await rpc('getGenesisHash') !== expected.genesis) throw new Error('Solana RPC returned the wrong network.');
  return rpc;
}

async function associatedAccount(owner, mint) {
  const [ata] = await findAssociatedTokenPda({ owner, mint, tokenProgram: TOKEN_2022_PROGRAM_ADDRESS });
  return ata;
}

function isWallet(account) {
  return account === null || (account?.owner === SYSTEM_PROGRAM_ADDRESS && account.executable === false && account.space === 0);
}

function tokenBalance(account, mint, owner, decimals = 6) {
  if (account === null) return 0n;
  const parsed = account?.data?.parsed;
  const amount = parsed?.info?.tokenAmount?.amount;
  if (account?.owner !== TOKEN_2022_PROGRAM_ADDRESS || parsed?.type !== 'account' ||
      parsed.info.mint !== mint || parsed.info.owner !== owner || parsed.info.state !== 'initialized' ||
      parsed.info.tokenAmount?.decimals !== decimals || (typeof amount !== 'string' || !/^\d{1,20}$/.test(amount) || BigInt(amount) > MAX_U64)) {
    throw new Error('Solana RPC returned an unexpected token account.');
  }
  return BigInt(amount);
}

export async function solanaBalances(cluster, owner, fetchImpl = fetch) {
  const rpc = await verifiedRpc(cluster, fetchImpl);
  const { mint } = SOLANA_NETWORKS[cluster];
  const ata = await associatedAccount(owner, mint);
  const holderAta = cluster === 'mainnet' ? await associatedAccount(owner, CATECASH_SOLANA_MINT) : null;
  const [balance, token, holder] = await Promise.all([
    rpc('getBalance', [owner, CONFIRMED]), rpc('getAccountInfo', [ata, PARSED]),
    holderAta ? rpc('getAccountInfo', [holderAta, PARSED]) : Promise.resolve({ value: null })
  ]);
  return { SOL: lamports(balance.value), Catecoin: tokenBalance(token.value, mint, owner),
    CATECASH: holderAta ? tokenBalance(holder.value, CATECASH_SOLANA_MINT, owner) : 0n };
}

export async function prepareSolanaSend({ cluster, asset, owner, recipient, amount }, fetchImpl = fetch) {
  if (!Object.hasOwn(SOLANA_DECIMALS, asset)) throw new Error('Unknown Solana asset.');
  if (asset === 'CATECASH' && cluster !== 'mainnet') throw new Error('CATECASH is available on Solana mainnet only.');
  const units = solanaAmount(amount, SOLANA_DECIMALS[asset]);
  const destination = address(recipient);
  if (destination === owner || await isOffCurveAddress(destination)) throw new Error('Choose a different Solana wallet address.');
  const rpc = await verifiedRpc(cluster, fetchImpl);
  const ownerAccount = await rpc('getAccountInfo', [destination, PARSED]);
  if (!isWallet(ownerAccount.value)) throw new Error('The recipient must be a Solana wallet address.');

  const payer = createNoopSigner(owner);
  const instructions = [];
  let recipientAta;
  if (asset === 'SOL') {
    instructions.push(getTransferSolInstruction({ source: payer, destination, amount: units }));
  } else {
    const mint = asset === 'CATECASH' ? CATECASH_SOLANA_MINT : SOLANA_NETWORKS[cluster].mint;
    const [source, ata] = await Promise.all([associatedAccount(owner, mint), associatedAccount(destination, mint)]);
    const [mintResponse, sourceResponse, recipientResponse] = await Promise.all(
      [mint, source, ata].map(key => rpc('getAccountInfo', [key, PARSED])));
    const mintAccount = mintResponse.value;
    if (mintAccount?.owner !== TOKEN_2022_PROGRAM_ADDRESS || mintAccount.data?.parsed?.type !== 'mint' ||
        mintAccount.data.parsed.info?.decimals !== SOLANA_DECIMALS[asset]) {
      throw new Error(`The pinned ${asset} mint is unavailable or has changed.`);
    }
    if (tokenBalance(sourceResponse.value, mint, owner) < units) throw new Error(`Insufficient ${asset} balance.`);
    if (recipientResponse.value === null) {
      recipientAta = ata;
      instructions.push(getCreateAssociatedTokenIdempotentInstruction({
        payer, ata, owner: destination, mint, tokenProgram: TOKEN_2022_PROGRAM_ADDRESS
      }));
    } else {
      tokenBalance(recipientResponse.value, mint, destination);
    }
    instructions.push(getTransferCheckedInstruction({
      source, destination: ata, authority: owner, mint, amount: units, decimals: SOLANA_DECIMALS[asset]
    }));
  }

  const { value: latest } = await rpc('getLatestBlockhash', [{ commitment: 'finalized' }]);
  if (!Number.isSafeInteger(latest?.lastValidBlockHeight) || latest.lastValidBlockHeight < 1) throw new Error('Solana RPC returned an invalid block height.');
  let message = createTransactionMessage({ version: 'legacy' });
  message = setTransactionMessageFeePayerSigner(payer, message);
  message = setTransactionMessageLifetimeUsingBlockhash({
    blockhash: blockhash(latest.blockhash), lastValidBlockHeight: BigInt(latest.lastValidBlockHeight)
  }, message);
  message = appendTransactionMessageInstructions(instructions, message);
  const unsigned = compileTransaction(message);
  const options = { encoding: 'base64', sigVerify: false, commitment: 'finalized' };
  if (recipientAta) options.accounts = { encoding: 'base64', addresses: [recipientAta] };
  const [feeResponse, simulation] = await Promise.all([
    rpc('getFeeForMessage', [base64(unsigned.messageBytes), { commitment: 'finalized' }]),
    rpc('simulateTransaction', [getBase64EncodedWireTransaction(unsigned), options])
  ]);
  if (!simulation.value || simulation.value.err !== null) throw new Error('The Solana transaction could not pass simulation. Check funds and try again.');
  const rent = recipientAta ? lamports(simulation.value.accounts?.[0]?.lamports) : 0n;
  return { message, fee: lamports(feeResponse.value), rent, owner, cluster, units };
}

export async function submitSolanaSend(prepared, secrets, fetchImpl = fetch, isCurrent = () => true) {
  const { message, owner, cluster } = prepared;
  const rpc = await verifiedRpc(cluster, fetchImpl);
  const height = await rpc('getBlockHeight', [CONFIRMED]);
  if (!Number.isSafeInteger(height) || height < 0 ||
      BigInt(height) > message.lifetimeConstraint.lastValidBlockHeight) {
    throw new Error('The Solana quote expired. Review a new send.');
  }
  if (!isCurrent()) throw new Error('The active wallet changed.');
  const seed = await solanaKey(secrets);
  try {
    if (getAddressDecoder().decode(await getPublicKeyAsync(seed)) !== owner) throw new Error('The active wallet changed.');
    const unsigned = compileTransaction(message);
    const signature = await signAsync(unsigned.messageBytes, seed);
    const signed = { ...unsigned, signatures: { [owner]: signature } };
    const expected = getSignatureFromTransaction(signed);
    if (!isCurrent()) throw new Error('The active wallet changed.');
    let result;
    try {
      result = await rpc('sendTransaction', [getBase64EncodedWireTransaction(signed), {
        encoding: 'base64', skipPreflight: false, preflightCommitment: 'finalized'
      }]);
    } catch {
      throw new Error(`Submission status is unknown. Check signature ${expected} before retrying.`);
    }
    if (result !== expected) throw new Error(`Submission status is unknown. Check signature ${expected} before retrying.`);
    return result;
  } finally { seed.fill(0); }
}
