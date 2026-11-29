import { CATE_NETWORKS } from './networks.js';
import { address, getProgramDerivedAddress } from '@solana/kit';

export const LOCAL_SOLANA_RPC = 'http://127.0.0.1:8899';
export const DEVNET_SOLANA_RPC = 'https://api.devnet.solana.com';
export const DEVNET_SOLANA_GENESIS = 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG';
export const DEVNET_SWAP_PROGRAM = 'Ezb8BCcJm2daque4ZvJbfqzKeFT8V4br7YYSRooToG4k';
export const DEVNET_CATECOIN_MINT = '2HRmb6QN45SNNG3uxfqSSZS9cHQNu9iLyUUvTMpazm3t';
export const MAINNET_SOLANA_RPC = 'https://api.mainnet-beta.solana.com';
export const MAINNET_SOLANA_GENESIS = '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d';
export const MAINNET_SWAP_PROGRAM = '6AgT9VcmLgLESMxqAGXyt82U8FMf68YmgBLSf5azsbZH';
export const MAINNET_CATECOIN_MINT = '4kShvfhLCUbNHbiG1PoYyi5e318jrUBtj3HSxqtRpump';
const TOKEN_2022_PROGRAM = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const UPGRADEABLE_LOADER = 'BPFLoaderUpgradeab1e11111111111111111111111';
const MAINNET_PROGRAM_HASH = '15c7744ca6cdd2ebb88148109d98aa7d7af4ec327f911a4b216fcd1e2b9e8479';
const MAINNET_UPGRADE_AUTHORITY = '2UxeCco8B2DxhQDYEG3EG3b38MVZ4RYZNv4HMSjr2oEA';
const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const ORDER_BYTES = 360;

function base58(bytes) {
  let value = 0n;
  for (const byte of bytes) value = (value << 8n) | BigInt(byte);
  let result = '';
  while (value) { result = ALPHABET[Number(value % 58n)] + result; value /= 58n; }
  for (const byte of bytes) { if (byte !== 0) break; result = '1' + result; }
  return result;
}

export function decodeBase58(value) {
  if (typeof value !== 'string' || !value || value.length > 64) throw new Error('Invalid Solana address.');
  let number = 0n;
  for (const character of value) {
    const digit = ALPHABET.indexOf(character);
    if (digit < 0) throw new Error('Invalid Solana address.');
    number = number * 58n + BigInt(digit);
  }
  const bytes = [];
  while (number) { bytes.unshift(Number(number & 255n)); number >>= 8n; }
  for (const character of value) { if (character !== '1') break; bytes.unshift(0); }
  if (bytes.length !== 32 || base58(bytes) !== value) throw new Error('Solana address must be 32 bytes.');
  return Uint8Array.from(bytes);
}

const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const equal = (a, b) => a.length === b.length && a.every((byte, index) => byte === b[index]);
const empty = bytes => bytes.every(byte => byte === 0);

function accountBytes(account, owner, length, exact = true) {
  if (!account || account.owner !== owner || account.data?.[1] !== 'base64') throw new Error('Solana account owner or encoding does not match.');
  const binary = atob(account.data[0]);
  if (exact ? binary.length !== length : binary.length < length) throw new Error('Solana account has the wrong data size.');
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

export function decodeOrder(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length !== ORDER_BYTES) throw new Error('Invalid order account size.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  const take = length => { const part = bytes.slice(offset, offset + length); offset += length; return part; };
  const version = bytes[offset++], status = bytes[offset++];
  const id = take(32), maker = take(32), mint = take(32), vault = take(32), cateGenesis = take(32);
  const cateAtoms = view.getBigUint64(offset, true); offset += 8;
  const tokenAtoms = view.getBigUint64(offset, true); offset += 8;
  const makerCateClaimKey = take(33), secretHash = take(32);
  const expiry = Number(view.getBigInt64(offset, true)); offset += 8;
  const tokenRefundTime = Number(view.getBigInt64(offset, true)); offset += 8;
  const taker = take(32), takerTokenAccount = take(32), cateRefundKey = take(33);
  const cateRefundHeight = view.getUint32(offset, true);
  if (version !== 1 || status > 4 || cateAtoms === 0n || tokenAtoms === 0n || empty(id) || empty(secretHash) ||
      ![2, 3].includes(makerCateClaimKey[0]) || (status !== 0 && ![2, 3].includes(cateRefundKey[0]))) throw new Error('Order fields are invalid.');
  return { status, id: hex(id), maker: base58(maker), mint: base58(mint), vault: base58(vault),
    cateGenesis: hex(cateGenesis), cateAtoms: cateAtoms.toString(), tokenAtoms: tokenAtoms.toString(),
    makerCateClaimKey: hex(makerCateClaimKey), secretHash: hex(secretHash), expiry, tokenRefundTime,
    taker: base58(taker), takerTokenAccount: base58(takerTokenAccount), cateRefundKey: hex(cateRefundKey), cateRefundHeight };
}

async function rpc(method, params, fetchImpl, endpoint) {
  let response;
  try { response = await fetchImpl(endpoint, { method: 'POST', cache: 'no-store',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); }
  catch { throw new Error('Solana RPC is unavailable.'); }
  if (!response.ok) throw new Error(`Local Solana RPC returned HTTP ${response.status}.`);
  const body = await response.json();
  if (body.error || body.result == null) throw new Error(`Solana RPC rejected ${method}.`);
  return body.result;
}

function tokenAccount(account, mint, holder = null) {
  const bytes = accountBytes(account, TOKEN_2022_PROGRAM, 165, false);
  if (!equal(bytes.slice(0, 32), decodeBase58(mint)) || (holder && !equal(bytes.slice(32, 64), decodeBase58(holder))) || bytes[108] !== 1) {
    throw new Error('Escrow or recipient token account does not match the order.');
  }
  return new DataView(bytes.buffer).getBigUint64(64, true);
}

async function mainnetAddresses(order, orderAddress) {
  const programAddress = address(MAINNET_SWAP_PROGRAM);
  const [derivedOrder] = await getProgramDerivedAddress({
    programAddress, seeds: ['order', decodeBase58(order.maker), Uint8Array.from(order.id.match(/../g), pair => parseInt(pair, 16))]
  });
  const [vault] = await getProgramDerivedAddress({ programAddress, seeds: ['vault', decodeBase58(orderAddress)] });
  const [authority] = await getProgramDerivedAddress({ programAddress, seeds: ['authority', decodeBase58(orderAddress)] });
  const [asset] = await getProgramDerivedAddress({ programAddress, seeds: ['asset', decodeBase58(MAINNET_CATECOIN_MINT)] });
  if (derivedOrder !== orderAddress || vault !== order.vault) throw new Error('Order or vault address does not match the Mainnet program.');
  return { vault, authority, asset };
}

export async function verifyMainnetProgram(fetchImpl = fetch) {
  const programInfo = await rpc('getAccountInfo', [MAINNET_SWAP_PROGRAM, { encoding: 'base64', commitment: 'finalized' }],
    fetchImpl, MAINNET_SOLANA_RPC);
  const program = accountBytes(programInfo.value, UPGRADEABLE_LOADER, 36);
  if (new DataView(program.buffer).getUint32(0, true) !== 2) throw new Error('Mainnet program loader changed.');
  const dataAddress = base58(program.slice(4, 36));
  const dataInfo = await rpc('getAccountInfo', [dataAddress, { encoding: 'base64', commitment: 'finalized', minContextSlot: programInfo.context.slot }],
    fetchImpl, MAINNET_SOLANA_RPC);
  const data = accountBytes(dataInfo.value, UPGRADEABLE_LOADER, 45, false);
  const view = new DataView(data.buffer);
  if (view.getUint32(0, true) !== 3 || data[12] !== 1 || base58(data.slice(13, 45)) !== MAINNET_UPGRADE_AUTHORITY) {
    throw new Error('Mainnet program authority changed.');
  }
  const digest = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', data.slice(45))));
  if (digest !== MAINNET_PROGRAM_HASH) throw new Error('Mainnet swap program bytes changed.');
}

export async function verifyOpenMainnetOrder(orderAddress, fetchImpl = fetch) {
  decodeBase58(orderAddress);
  if (await rpc('getGenesisHash', [], fetchImpl, MAINNET_SOLANA_RPC) !== MAINNET_SOLANA_GENESIS) {
    throw new Error('Solana RPC is not on the pinned Mainnet cluster.');
  }
  await verifyMainnetProgram(fetchImpl);
  const first = await rpc('getAccountInfo', [orderAddress, { encoding: 'base64', commitment: 'finalized' }],
    fetchImpl, MAINNET_SOLANA_RPC);
  const order = decodeOrder(accountBytes(first.value, MAINNET_SWAP_PROGRAM, ORDER_BYTES));
  if (order.status !== 0 || order.mint !== MAINNET_CATECOIN_MINT ||
      order.cateGenesis !== CATE_NETWORKS.mainnet.genesis ||
      order.cateAtoms !== '100000000' || order.tokenAtoms !== '100000000' ||
      order.expiry < Date.now() / 1000 + 65 * 60 ||
      order.tokenRefundTime < order.expiry + 6 * 60 * 60 + 15 * 60) {
    throw new Error('Mainnet order is unavailable or outside the 1 CATE test terms.');
  }
  const addresses = await mainnetAddresses(order, orderAddress);
  const accounts = await rpc('getMultipleAccounts', [[order.vault, addresses.asset],
    { encoding: 'base64', commitment: 'finalized', minContextSlot: first.context.slot }], fetchImpl, MAINNET_SOLANA_RPC);
  if (tokenAccount(accounts.value[0], MAINNET_CATECOIN_MINT, addresses.authority) !== 100_000_000n) {
    throw new Error('Mainnet token escrow does not hold exactly 100 Catecoin.');
  }
  const asset = accountBytes(accounts.value[1], MAINNET_SWAP_PROGRAM, 67);
  if (asset[0] !== 1 || !equal(asset.slice(1, 33), decodeBase58(MAINNET_CATECOIN_MINT)) ||
      !equal(asset.slice(33, 65), decodeBase58(TOKEN_2022_PROGRAM)) || asset[65] !== 0 || asset[66] !== 1) {
    throw new Error('The Catecoin asset is not enabled for new swaps.');
  }
  return { ...order, orderAddress, programId: MAINNET_SWAP_PROGRAM, assetAddress: addresses.asset,
    slot: accounts.context.slot, tokenLabel: 'Catecoin', solanaNetwork: 'mainnet' };
}

export async function verifyMatchedMainnetOrder(orderAddress, fetchImpl = fetch) {
  decodeBase58(orderAddress);
  if (await rpc('getGenesisHash', [], fetchImpl, MAINNET_SOLANA_RPC) !== MAINNET_SOLANA_GENESIS) {
    throw new Error('Solana RPC is not on the pinned Mainnet cluster.');
  }
  await verifyMainnetProgram(fetchImpl);
  const first = await rpc('getAccountInfo', [orderAddress, { encoding: 'base64', commitment: 'finalized' }],
    fetchImpl, MAINNET_SOLANA_RPC);
  const initial = decodeOrder(accountBytes(first.value, MAINNET_SWAP_PROGRAM, ORDER_BYTES));
  const canonical = await mainnetAddresses(initial, orderAddress);
  const matched = await verifyAcceptedOrder({ orderAddress, programId: MAINNET_SWAP_PROGRAM,
    mint: MAINNET_CATECOIN_MINT, cateNetwork: 'mainnet', cateRefundKey: initial.cateRefundKey,
    solanaNetwork: 'mainnet', claimWindow: true }, fetchImpl);
  if (matched.status !== 1 || matched.vault !== canonical.vault ||
      matched.cateAtoms !== '100000000' || matched.tokenAtoms !== '100000000' ||
      matched.tokenRefundTime <= Date.now() / 1000 + 15 * 60) {
    throw new Error('Matched Mainnet order terms are invalid.');
  }
  return { ...matched, assetAddress: canonical.asset };
}

export async function readMainnetOrder(orderAddress, fetchImpl = fetch) {
  decodeBase58(orderAddress);
  if (await rpc('getGenesisHash', [], fetchImpl, MAINNET_SOLANA_RPC) !== MAINNET_SOLANA_GENESIS) {
    throw new Error('Solana RPC is not on the pinned Mainnet cluster.');
  }
  await verifyMainnetProgram(fetchImpl);
  const info = await rpc('getAccountInfo', [orderAddress, { encoding: 'base64', commitment: 'finalized' }],
    fetchImpl, MAINNET_SOLANA_RPC);
  if (info.value === null) return null;
  const order = decodeOrder(accountBytes(info.value, MAINNET_SWAP_PROGRAM, ORDER_BYTES));
  await mainnetAddresses(order, orderAddress);
  if (order.mint !== MAINNET_CATECOIN_MINT || order.cateGenesis !== CATE_NETWORKS.mainnet.genesis ||
      order.cateAtoms !== '100000000' || order.tokenAtoms !== '100000000') {
    throw new Error('Mainnet order is not the fixed 1 CATE test offer.');
  }
  return { ...order, orderAddress, slot: info.context.slot };
}

export async function verifyAcceptedOrder({ orderAddress, programId, mint, cateNetwork, cateRefundKey, solanaNetwork = 'devnet', claimWindow = false }, fetchImpl = fetch) {
  if (!['devnet', 'local', 'mainnet'].includes(solanaNetwork)) throw new Error('Unknown Solana network.');
  if (cateNetwork !== (solanaNetwork === 'mainnet' ? 'mainnet' : 'devnet')) throw new Error('Catecash and Solana networks must match.');
  const isDevnet = solanaNetwork === 'devnet';
  const isMainnet = solanaNetwork === 'mainnet';
  const endpoint = isDevnet ? DEVNET_SOLANA_RPC : isMainnet ? MAINNET_SOLANA_RPC : LOCAL_SOLANA_RPC;
  if (isDevnet && (programId !== DEVNET_SWAP_PROGRAM || mint !== DEVNET_CATECOIN_MINT)) {
    throw new Error('Solana Devnet program or mock Catecoin mint does not match the pinned deployment.');
  }
  if (isMainnet && (programId !== MAINNET_SWAP_PROGRAM || mint !== MAINNET_CATECOIN_MINT)) {
    throw new Error('Solana Mainnet program or Catecoin mint does not match the pinned deployment.');
  }
  for (const address of [orderAddress, programId, mint]) decodeBase58(address);
  if (!/^(02|03)[0-9a-f]{64}$/i.test(cateRefundKey)) throw new Error('Invalid CATE refund key.');
  const genesis = await rpc('getGenesisHash', [], fetchImpl, endpoint);
  decodeBase58(genesis);
  if (isDevnet && genesis !== DEVNET_SOLANA_GENESIS) throw new Error('Solana RPC is not on the pinned Devnet cluster.');
  if (isMainnet && genesis !== MAINNET_SOLANA_GENESIS) throw new Error('Solana RPC is not on the pinned Mainnet cluster.');
  const first = await rpc('getAccountInfo', [orderAddress, { encoding: 'base64', commitment: 'finalized' }], fetchImpl, endpoint);
  const order = decodeOrder(accountBytes(first.value, programId, ORDER_BYTES));
  if (order.status !== 1) throw new Error('Order is not accepted on Solana.');
  // Eight-decimal Catecash and six-decimal Catecoin have equal base units
  // precisely when the visible amount is 100 Catecoin per Catecash.
  if (order.cateAtoms !== order.tokenAtoms) throw new Error('Swap is not at the fixed 100 Catecoin per 1 Catecash rate.');
  if (order.mint !== mint || order.cateGenesis !== CATE_NETWORKS[cateNetwork].genesis) throw new Error('Order mint or Catecash network does not match.');
  if (order.cateRefundKey !== cateRefundKey.toLowerCase()) throw new Error('Order refund key does not belong to this CATE wallet.');
  if (order.cateRefundHeight === 0 || order.tokenRefundTime <= order.expiry ||
      (claimWindow ? order.tokenRefundTime : order.expiry) <= Date.now() / 1000) {
    throw new Error('Order deadline is invalid or expired.');
  }
  const accounts = await rpc('getMultipleAccounts', [[orderAddress, order.vault, order.takerTokenAccount, mint],
    { encoding: 'base64', commitment: 'finalized', minContextSlot: first.context.slot }], fetchImpl, endpoint);
  if (!equal(accountBytes(accounts.value[0], programId, ORDER_BYTES), accountBytes(first.value, programId, ORDER_BYTES))) {
    throw new Error('Order changed while it was being verified.');
  }
  if (tokenAccount(accounts.value[1], mint) < BigInt(order.tokenAtoms)) {
    throw new Error('Token escrow is underfunded.');
  }
  tokenAccount(accounts.value[2], mint, order.taker);
  const mintBytes = accountBytes(accounts.value[3], TOKEN_2022_PROGRAM, 166, false);
  if (mintBytes[165] !== 1 || mintBytes.slice(82, 165).some(byte => byte !== 0)) throw new Error('Unsupported Token-2022 mint layout.');
  let extensionOffset = 166;
  while (extensionOffset < mintBytes.length) {
    if (extensionOffset + 4 > mintBytes.length) throw new Error('Malformed Token-2022 mint extension.');
    const kind = mintBytes[extensionOffset] | mintBytes[extensionOffset + 1] << 8;
    const size = mintBytes[extensionOffset + 2] | mintBytes[extensionOffset + 3] << 8;
    extensionOffset += 4;
    if (kind === 0 && size === 0 && mintBytes.slice(extensionOffset).every(byte => byte === 0)) break;
    if (![18, 19].includes(kind) || extensionOffset + size > mintBytes.length) throw new Error('Unsupported Token-2022 mint extension.');
    extensionOffset += size;
  }
  if (mintBytes[44] !== 6 || mintBytes[45] !== 1) throw new Error('Token mint must be initialized with 6 decimals.');
  return { ...order, orderAddress, programId, slot: accounts.context.slot,
    tokenLabel: isMainnet ? 'Catecoin' : isDevnet ? 'DEVNET MOCK Catecoin' : 'mock token', solanaNetwork };
}

export async function verifyLocalAcceptedOrder(args, fetchImpl = fetch) {
  return verifyAcceptedOrder({ ...args, solanaNetwork: 'local' }, fetchImpl);
}
