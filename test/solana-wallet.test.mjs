import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSolanaSeed, solanaAddress, sendSolana, tokenAmount } from '../src/solana-wallet.js';
import { encryptVault, decryptVault } from '../src/vault.js';

test('Solana key stays recoverable when the encrypted wallet is restored', async () => {
  const solanaSeed = createSolanaSeed();
  const first = await solanaAddress(solanaSeed);
  const encrypted = await encryptVault({ cateKey: 'ab'.repeat(32), solanaSeed }, 'a password with enough length');
  const restored = await decryptVault(encrypted, 'a password with enough length');
  assert.equal(await solanaAddress(restored.solanaSeed), first);
  assert.equal(restored.solanaSeed, solanaSeed);
});

test('Solana amounts use exact integer units and reject excess precision', () => {
  assert.equal(tokenAmount('0.000000001', 9), 1n);
  assert.equal(tokenAmount('100.123456', 6), 100123456n);
  assert.throws(() => tokenAmount('0.0000001', 6));
  assert.throws(() => tokenAmount('0', 9));
  assert.throws(() => tokenAmount('1e9', 9));
});

test('SOL send signs a transaction for the pinned Devnet cluster', async () => {
  const originalFetch = globalThis.fetch;
  const methods = [];
  globalThis.fetch = async (_url, request) => {
    const { method, params } = JSON.parse(request.body);
    methods.push(method);
    const result = method === 'getGenesisHash' ? 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG'
      : method === 'getLatestBlockhash' ? { value: { blockhash: '11111111111111111111111111111111', lastValidBlockHeight: 100 }, context: { slot: 1 } }
        : method === 'sendTransaction' ? 'test-signature' : undefined;
    if (method === 'sendTransaction') assert.ok(Buffer.from(params[0], 'base64').length > 100);
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result }), { headers: { 'content-type': 'application/json' } });
  };
  try {
    const recipient = await solanaAddress('02'.repeat(32));
    assert.equal(await sendSolana('01'.repeat(32), 'devnet', 'SOL', recipient, '0.001'), 'test-signature');
    assert.deepEqual(methods, ['getGenesisHash', 'getLatestBlockhash', 'sendTransaction']);
  } finally { globalThis.fetch = originalFetch; }
});

test('Catecoin send targets the pinned Token-2022 mint', async () => {
  const originalFetch = globalThis.fetch;
  const methods = [];
  globalThis.fetch = async (_url, request) => {
    const { method, params } = JSON.parse(request.body);
    methods.push(method);
    if (method === 'getAccountInfo') assert.equal(params[0], '2HRmb6QN45SNNG3uxfqSSZS9cHQNu9iLyUUvTMpazm3t');
    const result = method === 'getGenesisHash' ? 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG'
      : method === 'getAccountInfo' ? { value: { owner: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb', data: { parsed: { type: 'mint', info: { decimals: 6 } } } } }
        : method === 'getLatestBlockhash' ? { value: { blockhash: '11111111111111111111111111111111', lastValidBlockHeight: 100 }, context: { slot: 1 } }
          : method === 'sendTransaction' ? 'token-signature' : undefined;
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result }), { headers: { 'content-type': 'application/json' } });
  };
  try {
    const recipient = await solanaAddress('02'.repeat(32));
    assert.equal(await sendSolana('01'.repeat(32), 'devnet', 'Catecoin', recipient, '1.25'), 'token-signature');
    assert.deepEqual(methods, ['getGenesisHash', 'getAccountInfo', 'getLatestBlockhash', 'sendTransaction']);
  } finally { globalThis.fetch = originalFetch; }
});
