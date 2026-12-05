import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicKey, verify } from 'node:crypto';
import { decodeBase58 } from '../src/solana-order.js';
import { CATECASH_SOLANA_MINT, SOLANA_CLUSTERS, signSolanaMessage, solanaAddress, solanaBalances } from '../src/solana-wallet.js';

test('wallet signs an exact holder challenge with its Solana account', async () => {
  const message = 'Catecash holder claim authorization v1\nNonce: test';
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
