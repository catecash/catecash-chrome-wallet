import { CATE_NETWORKS } from './networks.js';

const EXPLORER = CATE_NETWORKS.devnet.explorer;
const MAX_AMOUNT = (1n << 128n) - 1n;
const MAX_NONCE = (1n << 64n) - 1n;
const TICKER = /^[a-z0-9]{1,8}$/;

function uint(text, max) {
  return typeof text === 'string' && /^(0|[1-9]\d{0,38})$/.test(text) && BigInt(text) <= max;
}

export async function tokenAccount(address, fetchImpl = fetch) {
  const response = await fetchImpl(EXPLORER + '/api/tokens/' + encodeURIComponent(address), { cache: 'no-store' });
  if (!response.ok) throw new Error('The DevNet token indexer is unavailable.');
  const account = await response.json();
  if (account?.network !== 'devnet' || account.address !== address ||
      !Number.isSafeInteger(account.scannedHeight) || account.scannedHeight < 1 ||
      !Number.isSafeInteger(account.tip) || account.tip < account.scannedHeight ||
      !uint(account.nextNonce, MAX_NONCE) || !Array.isArray(account.tokens)) {
    throw new Error('The indexer returned invalid DevNet token data.');
  }
  const tickers = new Set();
  for (const token of account.tokens) {
    if (typeof token?.ticker !== 'string' || !TICKER.test(token.ticker) || tickers.has(token.ticker) ||
        !uint(token.amount, MAX_AMOUNT) || token.amount === '0' ||
        !Number.isInteger(token.decimals) || token.decimals < 0 || token.decimals > 18) {
      throw new Error('The indexer returned invalid token balances.');
    }
    tickers.add(token.ticker);
  }
  return account;
}

export function tokenAmount(text, decimals) {
  if (!/^(0|[1-9]\d{0,38})(\.\d{1,18})?$/.test(text)) throw new Error('Enter a valid token amount.');
  const [whole, fraction = ''] = text.split('.');
  if (fraction.length > decimals) throw new Error(`This token supports up to ${decimals} decimal places.`);
  const units = BigInt(whole) * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, '0') || '0');
  if (units <= 0n || units > MAX_AMOUNT) throw new Error('Enter a positive amount within the token range.');
  return units.toString();
}

export function assertFreshTokenAccount(account, chainHeight) {
  if (account.scannedHeight < account.tip || Math.abs(account.scannedHeight - chainHeight) > 2) {
    throw new Error('The DevNet token indexer is catching up. Refresh before sending.');
  }
}

export async function tokenTransactionMined(txid, fetchImpl = fetch) {
  const response = await fetchImpl(EXPLORER + '/api/tx/' + encodeURIComponent(txid), { cache: 'no-store' });
  if (response.status === 404) return false;
  if (!response.ok) throw new Error('The DevNet transaction status is unavailable.');
  const transaction = await response.json();
  if (transaction?.txid !== txid || !Number.isSafeInteger(transaction.confirmations)) {
    throw new Error('The explorer returned invalid transaction status.');
  }
  return transaction.confirmations > 0;
}
