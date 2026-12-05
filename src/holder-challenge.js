import { CATECASH_SOLANA_MINT, SOLANA_CLUSTERS } from './solana-wallet.js';

export function validateHolderChallenge(challenge, owner, cateAddress, now = Date.now()) {
  if (!challenge || challenge.solanaAddress !== owner || challenge.cateAddress !== cateAddress ||
      !['verify', 'claim'].includes(challenge.purpose) ||
      !['https://catecash.com', 'http://127.0.0.1:8081'].includes(challenge.origin) ||
      typeof challenge.nonce !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(challenge.nonce) ||
      !Number.isSafeInteger(challenge.issuedAt) || !Number.isSafeInteger(challenge.expiresAt) ||
      challenge.issuedAt > now + 30_000 || challenge.expiresAt <= now ||
      challenge.expiresAt - challenge.issuedAt !== 5 * 60_000) throw new Error('Holder challenge does not match this wallet or has expired.');
  const expected = [
    challenge.purpose === 'claim' ? 'Catecash holder claim v1' : 'Catecash holder verification v1',
    challenge.purpose === 'claim' ? 'Authorize one reward claim to the bound Catecash destination.' : 'No reward claim or transfer is authorized by this signature.',
    `Origin: ${challenge.origin}`,
    `Solana genesis: ${SOLANA_CLUSTERS.mainnet.genesis}`,
    `Solana mint: ${CATECASH_SOLANA_MINT}`,
    `Solana account: ${owner}`,
    'Catecash network: catecash-mainnet',
    `Catecash destination: ${cateAddress}`,
    `Nonce: ${challenge.nonce}`,
    `Issued at: ${challenge.issuedAt}`,
    `Expires at: ${challenge.expiresAt}`
  ].join('\n');
  if (challenge.message !== expected) throw new Error('Holder challenge contents changed.');
  return expected;
}
