import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicKey, verify } from 'node:crypto';
import { decodeBase58 } from '../src/solana-order.js';
import { CATECASH_SOLANA_MINT, SOLANA_CLUSTERS, signSolanaMessage, solanaAddress, solanaBalances } from '../src/solana-wallet.js';
import { validateHolderChallenge } from '../src/holder-challenge.js';

test('wallet accepts only an exact, current holder challenge for its addresses', () => {
  const owner = '11111111111111111111111111111111', cateAddress = 'CaCpd4bhjmi3CfRrN1Jij5v4CUv5DhUNW97';
  const now = 1_800_000_000_000;
  const challenge = { origin: 'https://catecash.com', purpose: 'verify', solanaAddress: owner, cateAddress,
    nonce: 'A'.repeat(43), issuedAt: now, expiresAt: now + 300_000 };
  challenge.message = [
    'Catecash holder verification v1', 'No reward claim or transfer is authorized by this signature.', `Origin: ${challenge.origin}`,
    `Solana genesis: ${SOLANA_CLUSTERS.mainnet.genesis}`, `Solana mint: ${CATECASH_SOLANA_MINT}`,
    `Solana account: ${owner}`, 'Catecash network: catecash-mainnet',
    `Catecash destination: ${cateAddress}`, `Nonce: ${challenge.nonce}`,
    `Issued at: ${challenge.issuedAt}`, `Expires at: ${challenge.expiresAt}`
  ].join('\n');
  assert.equal(validateHolderChallenge(challenge, owner, cateAddress, now), challenge.message);
  assert.throws(() => validateHolderChallenge({ ...challenge, message: challenge.message.replace(CATECASH_SOLANA_MINT, SOLANA_CLUSTERS.mainnet.mint) }, owner, cateAddress, now), /changed/);
  assert.throws(() => validateHolderChallenge({ ...challenge, purpose: 'claim' }, owner, cateAddress, now), /changed/);
  assert.throws(() => validateHolderChallenge(challenge, owner, cateAddress, now + 300_001), /expired/);
});

test('wallet signs an exact holder challenge with its Solana account', async () => {
  const message = 'Catecash holder verification v1\nNonce: test';
  const { owner, signature } = await signSolanaMessage('01'.repeat(32), message);
  const key = createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), Buffer.from(decodeBase58(owner))]), format: 'der', type: 'spki' });
  assert.equal(verify(null, Buffer.from(message), key, Buffer.from(signature, 'base64url')), true);
  assert.equal(verify(null, Buffer.from(message + 'x'), key, Buffer.from(signature, 'base64url')), false);
});

test('mainnet wallet reads the holder token separately from Catecoin', async () => {
  const seed = '01'.repeat(32);
  const owner = await solanaAddress(seed);
  const originalFetch = globalThis.fetch;
  const requestedMints = [];
  globalThis.fetch = async (_url, options) => {
    const { id, method, params } = JSON.parse(options.body);
    let result;
    if (method === 'getGenesisHash') result = SOLANA_CLUSTERS.mainnet.genesis;
    else if (method === 'getBalance') result = { value: '1000000000' };
    else if (method === 'getTokenAccountsByOwner') {
      const mint = params[1].mint;
      requestedMints.push(mint);
      result = { value: [{ account: { owner: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb', data: { parsed: {
        info: { owner, mint, tokenAmount: { amount: mint === CATECASH_SOLANA_MINT ? '2500000' : '1000000', decimals: 6 } }
      } } } }] };
    } else throw new Error(`Unexpected RPC call: ${method}`);
    return { ok: true, json: async () => ({ id, result }) };
  };
  try {
    const balances = await solanaBalances(seed, 'mainnet');
    assert.equal(balances.owner, owner);
    assert.equal(balances.catecoin, 1_000_000n);
    assert.equal(balances.catecash, 2_500_000n);
    assert.deepEqual(requestedMints.sort(), [SOLANA_CLUSTERS.mainnet.mint, CATECASH_SOLANA_MINT].sort());
  } finally { globalThis.fetch = originalFetch; }
});
