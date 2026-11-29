import { cateTransaction, cateAddressTxids, gatewayStatus } from './cate-gateway.js';

const fromHex = value => Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16));
const toHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');

function pushAt(bytes, start) {
  let length = bytes[start], offset = start + 1;
  if (length === 0x4c) { length = bytes[offset]; offset++; }
  if (!Number.isSafeInteger(length) || length < 1 || offset + length > bytes.length) {
    throw new Error('CATE claim script has an invalid push.');
  }
  return { data: bytes.slice(offset, offset + length), next: offset + length };
}

export async function revealedSwapSecret({ fundingTxid, claimTxid, lockScriptHex, redeemScriptHex,
  cateAtoms, secretHash }, getTransaction = cateTransaction) {
  for (const value of [fundingTxid, claimTxid, secretHash]) {
    if (!/^[0-9a-f]{64}$/i.test(value)) throw new Error('Invalid swap transaction or hash.');
  }
  if (!/^(?:[0-9a-f]{2})+$/i.test(lockScriptHex) || !/^(?:[0-9a-f]{2})+$/i.test(redeemScriptHex) ||
      !Number.isSafeInteger(cateAtoms) || cateAtoms < 1_000_000) {
    throw new Error('Invalid saved swap lock.');
  }
  const [funding, claim] = await Promise.all([
    getTransaction('mainnet', fundingTxid), getTransaction('mainnet', claimTxid)
  ]);
  if (funding.confirmations < 10 || claim.confirmations < 3 ||
      funding.vout?.[0]?.index !== 0 || funding.vout[0].value !== String(cateAtoms) ||
      funding.vout[0].script_hex?.toLowerCase() !== lockScriptHex.toLowerCase()) {
    throw new Error('CATE funding lock is not confirmed or does not match the saved swap.');
  }
  const input = claim.vin?.find(item => item.txid?.toLowerCase() === fundingTxid.toLowerCase() && item.vout === 0);
  if (!input || !/^(?:[0-9a-f]{2})+$/i.test(input.script_sig_hex ?? '')) {
    throw new Error('CATE claim does not spend this swap lock.');
  }
  const bytes = fromHex(input.script_sig_hex);
  const signature = pushAt(bytes, 0);
  if (signature.data.length < 9 || signature.data.at(-1) !== 1) throw new Error('Invalid CATE claim signature encoding.');
  const secret = pushAt(bytes, signature.next);
  if (secret.data.length !== 32 || bytes[secret.next] !== 0x51) throw new Error('CATE claim did not use the secret branch.');
  const redeem = pushAt(bytes, secret.next + 1);
  if (redeem.next !== bytes.length || toHex(redeem.data) !== redeemScriptHex.toLowerCase()) {
    throw new Error('CATE claim used a different redeem script.');
  }
  const digest = toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', secret.data)));
  if (digest !== secretHash.toLowerCase()) throw new Error('Revealed secret does not match the Solana order.');
  return toHex(secret.data);
}

export async function findRevealedSwapSecret({ fundingTxid, lockAddress, ...terms },
  getTransaction = cateTransaction, getAddressTxids = cateAddressTxids, getStatus = gatewayStatus) {
  if (!/^[1-9A-HJ-NP-Za-km-z]{20,100}$/.test(lockAddress)) throw new Error('Invalid swap lock address.');
  const funding = await getTransaction('mainnet', fundingTxid);
  if (funding.confirmations < 10) return null;
  const tip = await getStatus('mainnet');
  const index = await getAddressTxids('mainnet', lockAddress, funding.height, tip.height);
  for (const claimTxid of index.txids) {
    if (claimTxid.toLowerCase() === fundingTxid.toLowerCase()) continue;
    try {
      const secret = await revealedSwapSecret({ fundingTxid, claimTxid, ...terms }, getTransaction);
      return { claimTxid, secret };
    } catch { /* Other address transactions are unrelated to this swap. */ }
  }
  return null;
}
