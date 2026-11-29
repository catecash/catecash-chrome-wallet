import test from 'node:test';
import assert from 'node:assert/strict';
import { CATE_NETWORKS } from '../src/networks.js';
import { decodeBase58, decodeOrder, verifyAcceptedOrder, verifyLocalAcceptedOrder, LOCAL_SOLANA_RPC,
  DEVNET_SOLANA_RPC, DEVNET_SOLANA_GENESIS, DEVNET_SWAP_PROGRAM, DEVNET_CATECOIN_MINT,
  MAINNET_SOLANA_RPC, MAINNET_SOLANA_GENESIS, MAINNET_SWAP_PROGRAM, MAINNET_CATECOIN_MINT } from '../src/solana-order.js';

const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function base58(bytes) {
  let n = 0n;
  for (const byte of bytes) n = (n << 8n) | BigInt(byte);
  let value = '';
  while (n) { value = alphabet[Number(n % 58n)] + value; n /= 58n; }
  for (const byte of bytes) { if (byte) break; value = '1' + value; }
  return value;
}
const key = seed => Uint8Array.from({ length: 32 }, () => seed);
const addr = seed => base58(key(seed));
const asAccount = (data, owner) => ({ owner, data: [Buffer.from(data).toString('base64'), 'base64'] });
const programId = addr(8), orderAddress = addr(9), mint = addr(10), vault = addr(11), taker = addr(12), recipient = addr(13);
const refundKey = '02' + 'ab'.repeat(32);
const TOKEN_PROGRAM = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';

function fixture({ status = 1, escrow = 2_500_000n, cateAmount = 2_500_000n, recipientHolder = key(12), orderMint = key(10),
  accountOwner = programId, solanaNetwork = 'local', genesis = addr(2) } = {}) {
  const bytes = Buffer.alloc(360); let offset = 0;
  const put = value => { Buffer.from(value).copy(bytes, offset); offset += value.length; };
  bytes[offset++] = 1; bytes[offset++] = status;
  put(key(1)); put(key(7)); put(solanaNetwork === 'devnet' ? decodeBase58(DEVNET_CATECOIN_MINT) : solanaNetwork === 'mainnet' ? decodeBase58(MAINNET_CATECOIN_MINT) : orderMint); put(key(11));
  put(Buffer.from(CATE_NETWORKS[solanaNetwork === 'mainnet' ? 'mainnet' : 'devnet'].genesis, 'hex'));
  bytes.writeBigUInt64LE(cateAmount, offset); offset += 8;
  bytes.writeBigUInt64LE(2_500_000n, offset); offset += 8;
  put(Buffer.from('03' + 'aa'.repeat(32), 'hex')); put(key(6));
  bytes.writeBigInt64LE(BigInt(Math.floor(Date.now() / 1000) + 3600), offset); offset += 8;
  bytes.writeBigInt64LE(BigInt(Math.floor(Date.now() / 1000) + 7200), offset); offset += 8;
  put(key(12)); put(key(13)); put(Buffer.from(refundKey, 'hex'));
  bytes.writeUInt32LE(500, offset); offset += 4;
  assert.equal(offset, 360);
  const token = (holder, amount) => { const data = Buffer.alloc(165); Buffer.from(solanaNetwork === 'devnet' ? decodeBase58(DEVNET_CATECOIN_MINT) : solanaNetwork === 'mainnet' ? decodeBase58(MAINNET_CATECOIN_MINT) : key(10)).copy(data, 0); Buffer.from(holder).copy(data, 32); data.writeBigUInt64LE(amount, 64); data[108] = 1; return asAccount(data, TOKEN_PROGRAM); };
  const owner = accountOwner === programId && solanaNetwork === 'devnet' ? DEVNET_SWAP_PROGRAM : accountOwner === programId && solanaNetwork === 'mainnet' ? MAINNET_SWAP_PROGRAM : accountOwner;
  const account = asAccount(bytes, owner);
  const mintBytes = Buffer.alloc(166); mintBytes[44] = 6; mintBytes[45] = 1; mintBytes[165] = 1;
  const fetchImpl = async (url, options) => {
    assert.equal(url, solanaNetwork === 'devnet' ? DEVNET_SOLANA_RPC : solanaNetwork === 'mainnet' ? MAINNET_SOLANA_RPC : LOCAL_SOLANA_RPC);
    const { method } = JSON.parse(options.body);
    const result = method === 'getGenesisHash' ? genesis : method === 'getAccountInfo' ?
      { context: { slot: 42 }, value: account } : method === 'getMultipleAccounts' ?
      { context: { slot: 43 }, value: [account, token(key(14), escrow), token(recipientHolder, 0n), asAccount(mintBytes, TOKEN_PROGRAM)] } : null;
    return { ok: true, json: async () => ({ result }) };
  };
  return { fetchImpl, args: { orderAddress, programId: solanaNetwork === 'devnet' ? DEVNET_SWAP_PROGRAM : solanaNetwork === 'mainnet' ? MAINNET_SWAP_PROGRAM : programId,
    mint: solanaNetwork === 'devnet' ? DEVNET_CATECOIN_MINT : solanaNetwork === 'mainnet' ? MAINNET_CATECOIN_MINT : mint,
    cateNetwork: solanaNetwork === 'mainnet' ? 'mainnet' : 'devnet', cateRefundKey: refundKey, solanaNetwork } };
}

test('decodes a Solana accepted order and verifies its funded mock token vault', async () => {
  assert.deepEqual(decodeBase58(programId), key(8));
  const { fetchImpl, args } = fixture();
  const order = await verifyLocalAcceptedOrder(args, fetchImpl);
  assert.equal(order.status, 1);
  assert.equal(order.cateAtoms, '2500000');
  assert.equal(order.tokenAtoms, '2500000');
  assert.equal(order.takerTokenAccount, recipient);
  assert.equal(order.slot, 43);
});

test('rejects diverted recipient, wrong mint, missing escrow, and unaccepted order', async () => {
  for (const [change, error] of [
    [{ recipientHolder: key(20) }, /recipient token account/],
    [{ orderMint: key(21) }, /mint/],
    [{ escrow: 2_499_999n }, /underfunded/],
    [{ cateAmount: 2_500_001n }, /fixed 100 Catecoin/],
    [{ status: 0 }, /not accepted/],
    [{ accountOwner: addr(22) }, /owner/]
  ]) {
    const { fetchImpl, args } = fixture(change);
    await assert.rejects(verifyLocalAcceptedOrder(args, fetchImpl), error);
  }
});

test('requires the unlocked wallet refund key and Catecash devnet', async () => {
  const { fetchImpl, args } = fixture();
  await assert.rejects(verifyLocalAcceptedOrder({ ...args, cateRefundKey: '03' + 'ab'.repeat(32) }, fetchImpl), /refund key/);
  await assert.rejects(verifyLocalAcceptedOrder({ ...args, cateNetwork: 'mainnet' }, fetchImpl), /networks must match/);
  assert.throws(() => decodeOrder(new Uint8Array(359)), /size/);
});

test('pins the Solana Devnet genesis, program and mock Catecoin mint', async () => {
  const { fetchImpl, args } = fixture({ solanaNetwork: 'devnet', genesis: DEVNET_SOLANA_GENESIS });
  const order = await verifyAcceptedOrder(args, fetchImpl);
  assert.equal(order.tokenLabel, 'DEVNET MOCK Catecoin');
  assert.equal(order.solanaNetwork, 'devnet');
  await assert.rejects(verifyAcceptedOrder({ ...args, programId }, fetchImpl), /pinned deployment/);
  await assert.rejects(verifyAcceptedOrder({ ...args, mint }, fetchImpl), /pinned deployment/);
  await assert.rejects(verifyAcceptedOrder({ ...args,
    mint: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU' }, fetchImpl), /pinned deployment/);
  const wrong = fixture({ solanaNetwork: 'devnet', genesis: addr(2) });
  await assert.rejects(verifyAcceptedOrder(wrong.args, wrong.fetchImpl), /pinned Devnet cluster/);
});

test('pins the Solana Mainnet genesis, program, Catecoin mint, and Catecash chain', async () => {
  const { fetchImpl, args } = fixture({ solanaNetwork: 'mainnet', genesis: MAINNET_SOLANA_GENESIS });
  const order = await verifyAcceptedOrder(args, fetchImpl);
  assert.equal(order.tokenLabel, 'Catecoin');
  await assert.rejects(verifyAcceptedOrder({ ...args, programId }, fetchImpl), /pinned deployment/);
  await assert.rejects(verifyAcceptedOrder({ ...args, mint }, fetchImpl), /pinned deployment/);
  await assert.rejects(verifyAcceptedOrder({ ...args, cateNetwork: 'devnet' }, fetchImpl), /networks must match/);
  const wrong = fixture({ solanaNetwork: 'mainnet', genesis: addr(2) });
  await assert.rejects(verifyAcceptedOrder(wrong.args, wrong.fetchImpl), /pinned Mainnet cluster/);
});
