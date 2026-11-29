import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { revealedSwapSecret, findRevealedSwapSecret } from '../src/swap-claim.js';

const fundingTxid = 'ab'.repeat(32), claimTxid = 'cd'.repeat(32);
const secret = '42'.repeat(32), redeem = '51'.repeat(80), lock = 'a914' + '33'.repeat(20) + '87';
const secretHash = createHash('sha256').update(Buffer.from(secret, 'hex')).digest('hex');
const script = '09' + '30'.repeat(8) + '01' + '20' + secret + '51' + '4c50' + redeem;
const funding = { confirmations: 10, vout: [{ index: 0, value: '100000000', script_hex: lock }] };
const claim = { confirmations: 3, vin: [{ txid: fundingTxid, vout: 0, script_sig_hex: script }] };
const terms = { fundingTxid, claimTxid, lockScriptHex: lock, redeemScriptHex: redeem,
  cateAtoms: 100000000, secretHash };
const fetchPair = async (_, txid) => txid === fundingTxid ? funding : claim;

test('extracts a confirmed onchain secret only from the saved HTLC claim', async () => {
  assert.equal(await revealedSwapSecret(terms, fetchPair), secret);
  await assert.rejects(revealedSwapSecret(terms, async (_, txid) => txid === fundingTxid
    ? funding : { ...claim, confirmations: 2 }), /not confirmed/);
  await assert.rejects(revealedSwapSecret({ ...terms, lockScriptHex: 'a914' + '44'.repeat(20) + '87' },
    fetchPair), /does not match/);
  await assert.rejects(revealedSwapSecret(terms, async (_, txid) => txid === fundingTxid
    ? funding : { ...claim, vin: [{ ...claim.vin[0], vout: 1 }] }), /does not spend/);
});

test('discovers the claim through the lock address transaction index', async () => {
  const found = await findRevealedSwapSecret({ ...terms, lockAddress: 'CabBKMg1XhmfifCUUaxsSRX62zgbpXwHPaw' },
    async (_, txid) => txid === fundingTxid ? { ...funding, height: 200 } : claim,
    async (_, address, start, end) => {
      assert.equal(address, 'CabBKMg1XhmfifCUUaxsSRX62zgbpXwHPaw');
      assert.equal(start, 200); assert.equal(end, 213);
      return { txids: [fundingTxid, claimTxid] };
    }, async () => ({ height: 213 }));
  assert.deepEqual(found, { claimTxid, secret });
});
