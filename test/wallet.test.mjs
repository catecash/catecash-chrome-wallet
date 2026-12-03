import test from 'node:test';
import assert from 'node:assert/strict';
import { encryptVault, decryptVault } from '../src/vault.js';
import { createAccounts, accountAddresses, cateWif } from '../src/accounts.js';
import { cateBalance, formatUnits, CATE_NETWORKS } from '../src/networks.js';
import { broadcastCate, spendableUtxos } from '../src/cate-gateway.js';
import { assertFreshTokenAccount, tokenAccount, tokenAmount } from '../src/cate20.js';
const secrets = { cateKey: '00'.repeat(31) + '01' };

test('new wallets contain only a Catecash key and legacy backups remain readable', async () => {
  const created = await createAccounts();
  assert.deepEqual(Object.keys(created), ['cateKey']);
  assert.match(created.cateKey, /^[0-9a-f]{64}$/);
  const legacy = { ...secrets, ethKey: '0x' + '00'.repeat(31) + '01' };
  assert.deepEqual(await accountAddresses(legacy, 'testnet'), await accountAddresses(secrets, 'testnet'));
});

test('encrypted backup round trips and rejects a wrong password or modified ciphertext', async () => {
  const backup = await encryptVault(secrets, 'correct horse battery staple');
  assert.deepEqual(await decryptVault(backup, 'correct horse battery staple'), secrets);
  await assert.rejects(decryptVault(backup, 'wrong password'));
  const altered = { ...backup, ciphertext: backup.ciphertext.slice(0, -4) + 'AAAA' };
  await assert.rejects(decryptVault(altered, 'correct horse battery staple'));
  assert.equal(JSON.stringify(backup).includes(secrets.cateKey), false);
});

test('the same Catecash key derives distinct network addresses and matching WIFs', async () => {
  const main = await accountAddresses(secrets, 'mainnet');
  const testnet = await accountAddresses(secrets, 'testnet');
  assert.notEqual(main.cateAddress, testnet.cateAddress);
  assert.notEqual(await cateWif(secrets, 'mainnet'), await cateWif(secrets, 'testnet'));
  await assert.rejects(accountAddresses(secrets, 'invalid'));
});

test('Catecash balance lookup checks chain identity and preserves atomic precision', async () => {
  const address = (await accountAddresses(secrets, 'testnet')).cateAddress;
  const network = CATE_NETWORKS.testnet;
  const fetchOk = async url => ({ ok: true, json: async () => url.endsWith('/api/status')
    ? { chain: network.chain, genesisHash: network.genesis }
    : { address, unit: 'catemoto', balance: '9007199254740993' } });
  assert.equal(formatUnits(await cateBalance('testnet', address, fetchOk), 8), '90071992.54740993');
  const wrongChain = async () => ({ ok: true, json: async () => ({ chain: 'catecash-mainnet', genesisHash: network.genesis }) });
  await assert.rejects(cateBalance('testnet', address, wrongChain), /identity/);
});

test('Mainnet sends use the hosted gateway and validate its chain identity', async ({ mock }) => {
  const address = (await accountAddresses(secrets, 'mainnet')).cateAddress;
  const { chain, genesis } = CATE_NETWORKS.mainnet;
  const identity = { chain, genesis, height: 26964 };
  const txid = '02'.repeat(32);
  const raw = '00'.repeat(10);
  let responseChain = chain;

  mock.method(globalThis, 'fetch', async (url, options) => {
    const endpoint = new URL(url);
    assert.equal(endpoint.origin, 'https://wallet.catecash.com');
    let data = { ...identity, chain: responseChain };
    if (endpoint.pathname === '/utxos/' + address) data = { ...data, address, utxos: [] };
    else if (endpoint.pathname === '/broadcast') {
      assert.equal(options.method, 'POST');
      assert.deepEqual(JSON.parse(options.body), { raw_hex: raw, chain, genesis });
      data = { ...data, txid };
    } else assert.equal(endpoint.pathname, '/status');
    return new Response(JSON.stringify(data));
  });

  assert.deepEqual((await spendableUtxos('mainnet', address)).utxos, []);
  assert.equal(await broadcastCate('mainnet', raw), txid);
  responseChain = 'catecash-testnet';
  await assert.rejects(spendableUtxos('mainnet', address), /wrong Catecash chain/);
});

test('DevNet token holdings retain exact amounts and reject stale indexes or invalid precision', async () => {
  const address = (await accountAddresses(secrets, 'devnet')).cateAddress;
  const holdings = { network: 'devnet', address, scannedHeight: 30900, tip: 30900, nextNonce: '7',
    tokens: [{ ticker: 'ctest', amount: '900719925474099312', decimals: 2 }] };
  const fetchAccount = async url => {
    assert.equal(url, 'https://scan-devnet.catecash.com/api/tokens/' + address);
    return new Response(JSON.stringify(holdings));
  };
  const account = await tokenAccount(address, fetchAccount);
  assert.equal(tokenAmount('9007199254740993.12', 2), account.tokens[0].amount);
  assert.equal(tokenAmount('2.5', 2), '250');
  assert.throws(() => tokenAmount('0.001', 2), /decimal places/);
  assert.throws(() => tokenAmount('340282366920938463463374607431768211456', 0), /positive amount/);
  assert.doesNotThrow(() => assertFreshTokenAccount(account, 30902));
  assert.throws(() => assertFreshTokenAccount(account, 30903), /catching up/);
  holdings.network = 'mainnet';
  await assert.rejects(tokenAccount(address, fetchAccount), /invalid DevNet token data/);
});
