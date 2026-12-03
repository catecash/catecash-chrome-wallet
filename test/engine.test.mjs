import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { addressAndWif } from '../src/cate-address.mjs';
import { publicKeyFromSecret, hash160 } from '../src/cate-keylib.mjs';
import { createSigner } from '../src/cate-signer.js';

const key = new Uint8Array(32); key[31] = 1;
const secret_hex = Buffer.from(key).toString('hex');
const source = (await addressAndWif(key, 'devnet')).address;
const publicKey = publicKeyFromSecret(key);
const script_hex = '76a914' + Buffer.from(hash160(createHash('sha256').update(publicKey).digest())).toString('hex') + '88ac';
const wasm = await readFile(new URL('../engine/pkg/catecash_browser_engine.wasm', import.meta.url));

test('browser WebAssembly signs a Catecash devnet transaction using the existing key format', async () => {
  const sign = await createSigner(wasm);
  const request = { network: 'devnet', secret_hex, destination: source, amount: '500000', tip_height: 300,
    utxos: [{ txid: '02'.repeat(32), index: 0, value: '1000000', script_hex, height: 1, coinbase: true }] };
  const result = sign(request);
  assert.equal(result.source_address, source);
  assert.equal(result.fee, '10000');
  assert.equal(result.change, '490000');
  assert.equal(result.input_count, 1);
  assert.match(result.raw_hex, /^[0-9a-f]+$/);
  assert.ok(result.raw_hex.length > 100);
  assert.throws(() => sign({ ...request, utxos: [{ ...request.utxos[0], script_hex: '00' }] }), /script/);
  assert.throws(() => sign({ ...request, tip_height: 100 }), /confirmations/);
  assert.throws(() => sign({ ...request, amount: '999999' }), /insufficient/);
});

test('browser WebAssembly signs Catecash testnet and rejects cross-network destinations', async () => {
  const sign = await createSigner(wasm);
  const testnetAddress = (await addressAndWif(key, 'testnet')).address;
  const request = { network: 'testnet', secret_hex, destination: testnetAddress, amount: '500000', tip_height: 300,
    utxos: [{ txid: '02'.repeat(32), index: 0, value: '1000000', script_hex, height: 1, coinbase: true }] };
  const result = sign(request);
  assert.equal(result.network, 'testnet');
  assert.equal(result.source_address, testnetAddress);
  assert.throws(() => sign({ ...request, destination: source }), /selected network/);
  assert.throws(() => sign({ ...request, network: 'mainnet' }), /selected network/);
});

test('browser WebAssembly builds a transparent Mainnet transaction', async () => {
  const sign = await createSigner(wasm);
  const mainnetAddress = (await addressAndWif(key, 'mainnet')).address;
  const request = { network: 'mainnet', secret_hex, destination: mainnetAddress, amount: '500000', tip_height: 26964,
    utxos: [{ txid: '02'.repeat(32), index: 0, value: '1000000', script_hex, height: 1, coinbase: false }] };
  const result = sign(request);
  assert.equal(result.network, 'mainnet');
  assert.equal(result.source_address, mainnetAddress);
  assert.match(result.raw_hex, /^[0-9a-f]+$/);
  assert.throws(() => sign({ ...request, destination: source }), /selected network/);
});

test('DevNet CATE-20 sends use an exact zero-value transfer carrier and regular fee inputs', async () => {
  const sign = await createSigner(wasm);
  const recipientKey = new Uint8Array(32);
  recipientKey[31] = 2;
  const destination = (await addressAndWif(recipientKey, 'devnet')).address;
  const utxo = { txid: '02'.repeat(32), index: 0, value: '1000000', script_hex, height: 1, coinbase: false };
  const request = { network: 'devnet', secret_hex, destination, amount: '250', tip_height: 30900,
    utxos: [utxo], token: { ticker: 'ctest', nonce: '7' } };
  // Golden vector from catecash-token's v1 carrier encoder.
  const record = '4341543201036374657374000000000000000000000000000000000000fa000000000000000706afd46bcdfd22ef94ac122aa11f241244a37ecc';
  const built = sign(request);
  assert.ok(built.raw_hex.includes('00'.repeat(8) + '3c6a3a' + record));
  assert.match(built.txid, /^[a-f0-9]{64}$/);
  assert.equal(built.amount, '250');
  assert.equal(BigInt(built.fee) + BigInt(built.change), 1000000n);
  assert.throws(() => sign({ ...request, destination: source }), /differ/);
  assert.throws(() => sign({ ...request, utxos: [{ ...utxo, coinbase: true }] }), /mining rewards/);
  assert.throws(() => sign({ ...request, token: { ticker: 'ctest', nonce: '18446744073709551616' } }), /nonce/);
});


test('CATE-20 signing fails closed on Mainnet and Testnet', async () => {
  const sign = await createSigner(wasm);
  for (const network of ['mainnet', 'testnet']) {
    const recipientKey = new Uint8Array(32);
    recipientKey[31] = 2;
    const destination = (await addressAndWif(recipientKey, network)).address;
    const utxo = { txid: '02'.repeat(32), index: 0, value: '1000000', script_hex, height: 1, coinbase: false };
    const request = { network, secret_hex, destination, amount: '250', tip_height: 30900, utxos: [utxo] };
    assert.equal(sign(request).network, network);
    assert.throws(() => sign({ ...request, token: { ticker: 'ctest', nonce: '7' } }), /DevNet indexer/);
  }
});
