import { createAccounts, accountAddresses, cateWif, withShieldAccount } from './accounts.js';
import { encryptVault, decryptVault } from './vault.js';
import { CATE_NETWORKS, cateBalance, formatUnits } from './networks.js';
import { loadSigner } from './cate-signer.js';
import { spendableUtxos, broadcastCate, cateTransaction, shieldSetup, shieldBlock, shieldCheckpoint, gatewayStatus } from './cate-gateway.js';
import { runIronwood, stopIronwoodWork } from './ironwood-client.js';
import { loadScanState, saveScanState } from './ironwood-state.js';
import { createIdleLock, lockMinutes } from './idle-lock.js';
import { qrcode } from './qrcode.mjs';
import { publicKeyFromSecret } from './cate-keylib.mjs';
import { verifyOpenMainnetOrder, verifyMatchedMainnetOrder, readMainnetOrder } from './solana-order.js';
import { createSolanaSeed, solanaAddress, solanaBalances, sendSolana, SOLANA_CLUSTERS } from './solana-wallet.js';
import { postMainnetSwap, acceptMainnetSwap, claimMainnetSwap, recoverMainnetSwap, mainnetOrderAddress } from './solana-swap.js';
import { findRevealedSwapSecret } from './swap-claim.js';

const $ = id => document.getElementById(id);
const screens = ['home', 'asset', 'send', 'review', 'receive', 'shield', 'trade', 'solana', 'settings'];
const titles = { home: 'Catecash', asset: 'Catecash', send: 'Send', review: 'Review send', receive: 'Receive', shield: 'Shield', trade: 'Trade', solana: 'Solana', settings: 'Settings' };
let vault = null, secrets = null, network = 'mainnet', addresses = null;
let solanaEnabled = false, solanaBackupReady = false;
let currentScreen = 'home', reviewResolver = null;
let shieldAddress = null, shieldBackupReady = false, scanPromise = null, scanState = null;
let shieldRewardAvailable = false;
let tradeOffer = null;
const idleLock = createIdleLock(() => lockWallet('Wallet locked after inactivity.'));

function notice(message, error = false) { $('notice').textContent = message; $('notice').classList.toggle('error', error); }
function view(name) {
  for (const id of ['setup', 'locked', 'wallet']) $(id).hidden = id !== name;
  $('refresh').hidden = name !== 'wallet'; $('lock').hidden = name !== 'wallet'; $('back').hidden = name !== 'wallet' || currentScreen === 'home';
  if (name !== 'wallet') { $('header-title').textContent = 'Catecash'; $('header-subtitle').textContent = 'Wallet 1'; $('unlock-password').type = 'password'; $('toggle-unlock-password').textContent = 'Show'; $('toggle-unlock-password').setAttribute('aria-label', 'Show password'); }
}
function navigate(screen) {
  if (!screens.includes(screen) || !secrets) return;
  if (['solana', 'trade'].includes(screen) && (!solanaEnabled || !secrets.solanaSeed)) return;
  if (screen === 'trade' && network !== 'mainnet') return;
  if (currentScreen === 'review' && screen !== 'review' && reviewResolver) { const resolve = reviewResolver; reviewResolver = null; resolve(false); }
  currentScreen = screen;
  for (const name of screens) $('screen-' + name).hidden = name !== screen;
  $('header-title').textContent = titles[screen];
  $('header-subtitle').textContent = screen === 'asset' ? CATE_NETWORKS[network].label : 'Wallet 1';
  $('back').hidden = screen === 'home';
  document.querySelectorAll('.bottom-nav [data-screen]').forEach(button => button.classList.toggle('selected', button.dataset.screen === screen));
  notice('');
  $('wallet').scrollIntoView({ block: 'start' });
  if (screen === 'shield') loadShieldCandidate().catch(error => notice(error.message, true));
  if (screen === 'trade') { clearTradeResult(); renderSwapRecords(); }
  if (screen === 'solana') refreshSolana().catch(error => notice(error.message, true));
}
function updateSolanaVisibility() {
  $('solana-home').hidden = !solanaEnabled || !secrets?.solanaSeed;
  document.querySelectorAll('[data-screen="trade"]').forEach(button => { button.hidden = network !== 'mainnet' || !solanaEnabled || !secrets?.solanaSeed; });
  $('solana-enabled').checked = solanaEnabled;
  $('solana-backup-note').hidden = !solanaEnabled || solanaBackupReady;
  $('solana-copy').disabled = !solanaBackupReady;
  $('solana-send-form').querySelector('button[type="submit"]').disabled = !solanaBackupReady;
}
async function refreshSolana() {
  if (!solanaEnabled || !secrets?.solanaSeed) return;
  const activeSecrets = secrets, cluster = $('solana-network').value;
  const owner = await solanaAddress(activeSecrets.solanaSeed);
  $('solana-address').textContent = owner;
  $('solana-sol').textContent = 'Loading…'; $('solana-catecoin').textContent = 'Loading…'; $('solana-catecash').textContent = 'Loading…';
  const balance = await solanaBalances(activeSecrets.solanaSeed, cluster);
  if (secrets !== activeSecrets || $('solana-network').value !== cluster) return;
  $('solana-sol').textContent = formatUnits(balance.sol.toString(), 9) + ' SOL';
  $('solana-catecoin').textContent = formatUnits(balance.catecoin.toString(), 6) + ' ' + SOLANA_CLUSTERS[cluster].token;
  $('solana-catecash').textContent = cluster === 'mainnet' ? formatUnits(balance.catecash.toString(), 6) + ' CATECASH' : 'CATECASH · Mainnet only';
}
async function run(button, action) { button.disabled = true; try { await action(); } catch (error) { notice(error?.message || 'Something went wrong.', true); } finally { button.disabled = false; } }
function updateDetail() {
  if (!addresses) return;
  $('detail-network').textContent = ('Catecash ' + CATE_NETWORKS[network].label).toUpperCase();
  $('detail-balance').textContent = $('cate-balance').textContent + ' CATE';
  $('detail-address').textContent = addresses.cateAddress;
  $('cate-row-network').textContent = CATE_NETWORKS[network].label;
  $('total-network').textContent = 'Catecash ' + CATE_NETWORKS[network].label + ' · transparent account';
}
function updateBalance(balance) {
  $('cate-balance').textContent = balance;
  $('total-balance').textContent = balance + ' CATE';
  updateDetail();
}
function showShieldedBalance(state, complete) {
  $('shielded-balance').textContent = state ? formatUnits(state.balance, 8) + ' CATE' : '— CATE';
  $('shielded-sync').textContent = state ? (complete ? `Synced through block ${state.height}.` : `Scanning from block ${state.height}…`) : 'Shielded balance unavailable.';
}
async function initialScanState(activeSecrets, selectedNetwork) {
  const saved = await loadScanState(activeSecrets.shieldSeed, selectedNetwork);
  if (saved) return saved;
  const birth = activeSecrets.shieldBirth?.[selectedNetwork];
  if (birth) return { ...birth, notes: [], balance: '0' };
  const first = await shieldBlock(selectedNetwork, 1);
  return { height: 1, hash: first.hash, tree_hex: first.tree_state_hex, notes: [], balance: '0' };
}
async function syncShielded() {
  if (scanPromise) return scanPromise;
  if (!secrets?.shieldSeed) throw new Error('This wallet has no Ironwood account.');
  const activeSecrets = secrets, selectedNetwork = network;
  const task = (async () => {
    let state = await initialScanState(activeSecrets, selectedNetwork);
    const tip = (await gatewayStatus(selectedNetwork)).height;
    if (state.height > tip) throw new Error('Saved Ironwood scan is ahead of the network.');
    while (state.height < tip) {
      if (secrets !== activeSecrets || network !== selectedNetwork) return null;
      state = await runIronwood('scan', { network: selectedNetwork,
        shield_seed_hex: activeSecrets.shieldSeed, state, targetHeight: tip, maxBlocks: 25 },
      ({ height, targetHeight }) => {
        if (secrets === activeSecrets && network === selectedNetwork) $('shielded-sync').textContent = `Scanning block ${height} of ${targetHeight}…`;
      });
      if (secrets !== activeSecrets || network !== selectedNetwork) return null;
      await saveScanState(activeSecrets.shieldSeed, selectedNetwork, state);
      scanState = state; showShieldedBalance(state, false);
    }
    if (secrets === activeSecrets && network === selectedNetwork) {
      scanState = state; showShieldedBalance(state, true);
    }
    return state;
  })();
  scanPromise = task;
  try { return await task; } finally { if (scanPromise === task) scanPromise = null; }
}
async function prepareShieldSecrets(opened, password, creating = false) {
  const upgraded = withShieldAccount(opened);
  if (!creating && !upgraded.upgraded) return { prepared: upgraded.secrets, changed: false };
  const prepared = { ...upgraded.secrets };
  try {
    const birth = await shieldCheckpoint(network);
    prepared.shieldBirth = { ...(prepared.shieldBirth ?? {}), [network]: birth };
  } catch { /* Recovery can scan from block 1 if the gateway is offline. */ }
  const encrypted = await encryptVault(prepared, password);
  await chrome.storage.local.set({ vault: encrypted, cateNetwork: network, shieldBackupReady: false });
  vault = encrypted; shieldBackupReady = false;
  return { prepared, changed: true };
}
function updateSendForm() {
  $('send-network-note').textContent = 'Catecash ' + CATE_NETWORKS[network].label;
}
function clearTradeResult() { $('trade-result').hidden = true; }
function showTradeOrder(order) {
  $('trade-result').querySelector('.trade-result-head strong').textContent = order.status === 0 ? 'Available and funded' : 'Accepted and funded';
  $('trade-cate').textContent = formatUnits(order.cateAtoms, 8);
  $('trade-token').textContent = formatUnits(order.tokenAtoms, 6);
  $('trade-id').textContent = order.id;
  $('trade-recipient').textContent = order.status === 0 ? 'Your Solana account after acceptance' : order.takerTokenAccount;
  $('trade-claim-key').textContent = order.makerCateClaimKey;
  $('trade-hash').textContent = order.secretHash;
  const refundHeight = order.cateRefundHeight || order.plannedRefundHeight;
  $('trade-refund-height').textContent = refundHeight ? `${refundHeight} · ${refundHeight - order.cateTipHeight} blocks left` : 'Set on acceptance';
  $('trade-expiry').textContent = new Date(order.expiry * 1000).toLocaleString();
  $('trade-refund-time').textContent = new Date(order.tokenRefundTime * 1000).toLocaleString();
  $('trade-slot').textContent = `Confirmed at Solana slot ${order.slot}`;
  $('trade-token-label').textContent = order.tokenLabel;
  $('trade-result').hidden = false;
}
const randomHex = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
const hexFrom = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
async function sha256Hex(hex) {
  return hexFrom(new Uint8Array(await crypto.subtle.digest('SHA-256',
    Uint8Array.from(hex.match(/../g), pair => parseInt(pair, 16)))));
}
function catePublicKey(secretHex) {
  const bytes = Uint8Array.from(secretHex.match(/../g), pair => parseInt(pair, 16));
  try { return hexFrom(publicKeyFromSecret(bytes)); }
  finally { bytes.fill(0); }
}
function swapRecords() { return Array.isArray(secrets?.swaps) ? secrets.swaps : []; }
function downloadSwapBackup(encrypted, orderId) {
  const blob = new Blob([JSON.stringify(encrypted, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = `catecash-swap-backup-${orderId.slice(0, 8)}.json`;
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function saveSwapRecord(record) {
  if (swapRecords().some(item => item.orderAddress === record.orderAddress)) {
    throw new Error('This order already has a saved recovery record.');
  }
  const password = prompt('Enter the wallet password to encrypt and back up this swap recovery record:');
  if (password === null) return false;
  const opened = await decryptVault(vault, password);
  if (opened.cateKey !== secrets?.cateKey || opened.solanaSeed !== secrets?.solanaSeed) {
    throw new Error('Unlocked wallet changed. Lock and reopen it before swapping.');
  }
  const next = { ...secrets, swaps: [...swapRecords(), record] };
  const encrypted = await encryptVault(next, password);
  await chrome.storage.local.set({ vault: encrypted });
  vault = encrypted; secrets = next;
  downloadSwapBackup(encrypted, record.orderId);
  renderSwapRecords();
  return true;
}
function renderSwapRecords() {
  const root = $('trade-records');
  root.replaceChildren();
  const records = swapRecords();
  if (!records.length) { const empty = document.createElement('p'); empty.className = 'muted';
    empty.textContent = 'No swaps saved in this wallet.'; root.append(empty); return; }
  for (const record of records) {
    const card = document.createElement('div'); card.className = 'trade-saved-item';
    const label = document.createElement('strong');
    label.textContent = record.role === 'maker' ? 'Offer 100 Catecoin → 1 CATE' : 'Pay 1 CATE → 100 Catecoin';
    const code = document.createElement('code'); code.textContent = record.orderAddress;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'secondary wide';
    button.textContent = 'Check and continue'; button.addEventListener('click', () => run(button, () => continueSwap(record)));
    card.append(label, code, button); root.append(card);
  }
}
async function acceptAndFundSwap(record) {
  const activeSecrets = secrets;
  const status = await gatewayStatus('mainnet');
  if (status.height >= record.refundHeight - 60) throw new Error('CATE refund height is too close. Prepare a fresh offer.');
  const open = await verifyOpenMainnetOrder(record.orderAddress);
  if (open.id !== record.orderId || open.secretHash !== record.secretHash ||
      open.makerCateClaimKey !== record.makerCateClaimKey) throw new Error('Offer changed after refund preparation.');
  if (!confirm('Accept this Mainnet order and lock 1 CATE? Your encrypted backup must contain the saved refund transaction.')) return;
  if (secrets !== activeSecrets) return;
  const accepted = await acceptMainnetSwap(activeSecrets.solanaSeed, record.orderAddress,
    record.cateRefundKey, record.refundHeight);
  if (accepted.order.cateRefundHeight !== record.refundHeight) throw new Error('Accepted CATE refund terms changed.');
  const txid = await broadcastCate('mainnet', record.fundingHex);
  if (txid.toLowerCase() !== record.fundingTxid) throw new Error('CATE gateway returned a different lock transaction.');
  notice(`CATE lock submitted: ${txid}. Check this swap again after the maker claims CATE.`);
}
async function continueTakerSwap(record, order) {
  const activeSecrets = secrets;
  const owner = await solanaAddress(activeSecrets.solanaSeed);
  if (order.status === 0) { await acceptAndFundSwap(record); return; }
  if (![1, 2, 4].includes(order.status) || order.taker !== owner ||
      order.cateRefundKey !== record.cateRefundKey || order.cateRefundHeight !== record.refundHeight ||
      order.secretHash !== record.secretHash) throw new Error('Onchain swap does not match this recovery record.');
  if (order.status === 2) { notice('This swap has settled. Your Catecoin was released.'); await refreshSolana(); return; }
  let funding;
  try { funding = await cateTransaction('mainnet', record.fundingTxid); }
  catch {
    const tip = await gatewayStatus('mainnet');
    if (tip.height >= record.refundHeight - 60 || Date.now() / 1000 >= order.expiry - 15 * 60) {
      throw new Error('The CATE lock was not found and its safe funding window has closed. Do not broadcast it.');
    }
    if (!confirm('Solana acceptance is finalized, but the CATE lock is not visible. Broadcast the saved CATE funding transaction now?')) return;
    const txid = await broadcastCate('mainnet', record.fundingHex);
    if (txid.toLowerCase() !== record.fundingTxid) throw new Error('CATE gateway returned a different lock transaction.');
    notice(`CATE lock submitted: ${txid}`); return;
  }
  if (funding.vout?.[0]?.value !== '100000000' ||
      funding.vout[0].script_hex?.toLowerCase() !== record.lockScriptHex) {
    throw new Error('CATE lock on chain does not match the saved HTLC.');
  }
  const revealed = await findRevealedSwapSecret({
    fundingTxid: record.fundingTxid, lockAddress: record.lockAddress,
    lockScriptHex: record.lockScriptHex, redeemScriptHex: record.redeemScriptHex,
    cateAtoms: 100_000_000, secretHash: record.secretHash
  });
  if (revealed && order.status === 1) {
    if (!confirm('The maker claimed CATE and revealed the secret. Claim your 100 Catecoin now?')) return;
    if (secrets !== activeSecrets) return;
    const result = await claimMainnetSwap(activeSecrets.solanaSeed, record.orderAddress,
      record.cateRefundKey, revealed.secret);
    notice(`100 Catecoin claim finalized: ${result.signature}`);
    await refreshSolana(); return;
  }
  const tip = await gatewayStatus('mainnet');
  if (tip.height >= record.refundHeight && order.status !== 2) {
    if (!confirm('The CATE refund height has arrived. Broadcast your saved CATE refund?')) return;
    const txid = await broadcastCate('mainnet', record.refundHex);
    if (txid.toLowerCase() !== record.refundTxid) throw new Error('CATE refund transaction ID changed.');
    notice(`CATE refund submitted: ${txid}`); return;
  }
  notice(`CATE lock has ${funding.confirmations} confirmations. Waiting for the maker's CATE claim.`);
}
async function continueMakerSwap(record, order) {
  const activeSecrets = secrets;
  const owner = await solanaAddress(activeSecrets.solanaSeed);
  if (order.maker !== owner || order.id !== record.orderId ||
      order.secretHash !== record.secretHash || order.makerCateClaimKey !== record.makerCateClaimKey) {
    throw new Error('Onchain offer does not match this wallet.');
  }
  if (order.status === 0) {
    if (!confirm('Offer is open. Press OK to keep it posted, or Cancel to recover the 100 Catecoin.')) {
      const recovered = await recoverMainnetSwap(activeSecrets.solanaSeed, record.orderAddress, record.orderId, 'cancel');
      notice(`Open offer canceled and Catecoin recovered: ${recovered.signature}`); return;
    }
    notice(`Offer is open. Share this Solana order address: ${record.orderAddress}`); return;
  }
  if (order.status === 2) { notice('This offer settled. The taker claimed the 100 Catecoin.'); return; }
  if (order.status === 3 || order.status === 4) { notice('This offer was recovered on Solana.'); return; }
  if (Date.now() / 1000 >= order.tokenRefundTime) {
    const recovered = await recoverMainnetSwap(activeSecrets.solanaSeed, record.orderAddress, record.orderId, 'refund');
    notice(`Catecoin refunded after the swap deadline: ${recovered.signature}`); return;
  }
  const matched = await verifyMatchedMainnetOrder(record.orderAddress);
  const sign = await loadSigner();
  const lock = sign.swapLock({ network: 'mainnet', maker_claim_key_hex: record.makerCateClaimKey,
    taker_refund_key_hex: matched.cateRefundKey, secret_hash_hex: record.secretHash,
    refund_height: matched.cateRefundHeight });
  const utxos = await spendableUtxos('mainnet', lock.lock_address);
  const coin = utxos.utxos.find(item => item.value === '100000000' && item.script_hex.toLowerCase() === lock.lock_script_hex);
  if (!coin) { notice('The CATE lock is not ten blocks deep yet. Check this offer again shortly.'); return; }
  if (utxos.height >= matched.cateRefundHeight - 20) throw new Error('Too close to the CATE refund height to claim safely.');
  const funding = await cateTransaction('mainnet', coin.txid);
  if (funding.confirmations < 10 || funding.vout?.[0]?.script_hex?.toLowerCase() !== lock.lock_script_hex) {
    throw new Error('CATE lock has not passed the confirmation check.');
  }
  const claim = sign.claimSwap({ network: 'mainnet', maker_secret_hex: activeSecrets.cateKey,
    taker_refund_key_hex: matched.cateRefundKey, swap_secret_hex: record.swapSecretHex,
    funding_hex: funding.raw_hex, cate_atoms: 100_000_000, refund_height: matched.cateRefundHeight,
    tx_expiry_height: utxos.height + 5000 });
  if (claim.funding_txid.toLowerCase() !== coin.txid.toLowerCase() || claim.lock_address !== lock.lock_address) {
    throw new Error('Prepared CATE claim does not match the lock.');
  }
  if (!confirm('Claim 1 CATE? This reveals the secret, allowing the taker to collect 100 Catecoin.')) return;
  if (secrets !== activeSecrets) return;
  const txid = await broadcastCate('mainnet', claim.claim_hex);
  if (txid.toLowerCase() !== claim.claim_txid) throw new Error('CATE claim transaction ID changed.');
  notice(`CATE claim submitted: ${txid}`);
}
async function continueSwap(record) {
  if (!secrets || network !== 'mainnet' || !solanaEnabled || !secrets.solanaSeed) {
    throw new Error('Unlock the Mainnet wallet and enable Solana first.');
  }
  const order = await readMainnetOrder(record.orderAddress);
  if (!order && record.role === 'maker' && Number.isSafeInteger(record.expiry) &&
      record.expiry > Date.now() / 1000 + 2 * 60 * 60) {
    if (!confirm('This saved offer is not on Solana yet. Post its 100 Catecoin now?')) return;
    const posted = await postMainnetSwap(secrets.solanaSeed, record.makerCateClaimKey,
      record.secretHash, record.orderId, record.expiry, record.tokenRefundTime);
    notice(`Offer finalized. Share this address: ${posted.orderAddress}`); return;
  }
  if (!order) throw new Error('Saved swap order is missing on Solana or its posting window passed.');
  if (record.role === 'taker') return continueTakerSwap(record, order);
  if (record.role === 'maker') return continueMakerSwap(record, order);
  throw new Error('Unknown saved swap role.');
}
function updateReceive() {
  if (!addresses) return;
  $('receive-network').textContent = 'Catecash ' + CATE_NETWORKS[network].label;
  $('receive-address').textContent = addresses.cateAddress;
  const qr = qrcode(0, 'M');
  qr.addData(addresses.cateAddress);
  qr.make();
  const count = qr.getModuleCount();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${count + 8} ${count + 8}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const plate = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  plate.setAttribute('width', String(count + 8));
  plate.setAttribute('height', String(count + 8));
  plate.setAttribute('fill', '#fff');
  svg.append(plate);
  const marks = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  let path = '';
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) path += `M${col + 4} ${row + 4}h1v1h-1z`;
    }
  }
  marks.setAttribute('d', path);
  marks.setAttribute('fill', '#000');
  svg.append(marks);
  $('receive-qr').replaceChildren(svg);
}
function reviewTransfer({ amount, to, networkName, fee, inputs, source = 'Transparent' }) {
  if (!secrets || currentScreen !== 'send') return Promise.resolve(false);
  $('review-amount').textContent = amount + ' CATE';
  $('review-network').textContent = networkName;
  $('review-source').textContent = source;
  $('review-to').textContent = to;
  $('review-fee').textContent = fee;
  $('review-inputs-row').hidden = inputs == null;
  $('review-inputs').textContent = inputs ?? '—';
  return new Promise(resolve => { reviewResolver = resolve; navigate('review'); });
}
async function loadShieldCandidate() {
  if (!secrets || !addresses || currentScreen !== 'shield') return;
  shieldRewardAvailable = false; updateShieldControls();
  $('shield-reward').textContent = 'Checking mature mining rewards…';
  const activeSecrets = secrets, selectedNetwork = network;
  const setup = await shieldSetup(selectedNetwork, addresses.cateAddress);
  if (secrets !== activeSecrets || network !== selectedNetwork || currentScreen !== 'shield') return;
  shieldRewardAvailable = setup.rewards.length > 0;
  $('shield-reward').textContent = setup.rewards.length ? formatUnits(setup.rewards[0].value, 8) + ' CATE' : 'No mature reward available';
  updateShieldControls();
}
function updateShieldControls() {
  $('shield-backup-warning').hidden = shieldBackupReady;
  $('shield-confirm').disabled = !shieldAddress || !shieldRewardAvailable || !shieldBackupReady;
}
async function copyAddress() { if (!secrets || !addresses) return; await navigator.clipboard.writeText(addresses.cateAddress); notice('Address copied.'); }

async function enterWallet(nextSecrets) {
  secrets = nextSecrets; $('keys').hidden = true; $('keys').textContent = '';
  if (secrets.solanaSeed) await solanaAddress(secrets.solanaSeed);
  updateSolanaVisibility();
  $('cate-network').value = network;
  addresses = await accountAddresses(secrets, network);
  try { shieldAddress = await runIronwood('address', { network, shield_seed_hex: secrets.shieldSeed }); }
  catch { shieldAddress = null; }
  $('shield-address').textContent = shieldAddress ?? 'Ironwood engine unavailable';
  $('shield-copy').disabled = !shieldBackupReady || !shieldAddress;
  updateShieldControls();
  updateSendForm(); updateReceive(); updateDetail();
  clearTradeResult();
  renderSwapRecords();
  idleLock.start();
  view('wallet'); navigate('home');
  if (!shieldAddress) notice('Ironwood engine is unavailable. Transparent funds remain accessible.', true);
  else if (!shieldBackupReady) notice('Download a fresh encrypted backup before shielding.');
  await refresh();
}
async function refresh() {
  if (!secrets || !addresses) return;
  const selectedNetwork = network, selectedAddress = addresses;
  updateBalance('Loading…');
  try {
    const balance = formatUnits(await cateBalance(selectedNetwork, selectedAddress.cateAddress), 8);
    if (secrets && network === selectedNetwork && addresses === selectedAddress) updateBalance(balance);
  } catch {
    if (secrets && network === selectedNetwork && addresses === selectedAddress) {
      updateBalance('Unavailable'); notice('Catecash balance service is unavailable. Address is still shown.', true);
    }
  }
  showShieldedBalance(scanState, false);
  syncShielded().catch(error => { if (secrets && network === selectedNetwork) { showShieldedBalance(null, false); notice(error.message, true); } });
}

$('create-form').addEventListener('submit', event => { event.preventDefault(); run(event.submitter, async () => {
  const password = $('create-password').value;
  if (password !== $('confirm-password').value) throw new Error('Passwords do not match.');
  if (vault) throw new Error('A wallet already exists.');
  const created = await createAccounts();
  const { prepared } = await prepareShieldSecrets(created, password, true);
  $('create-password').value = ''; $('confirm-password').value = ''; await enterWallet(prepared);
}); });
$('unlock-form').addEventListener('submit', event => { event.preventDefault(); run(event.submitter, async () => {
  const password = $('unlock-password').value;
  const opened = await decryptVault(vault, password); await accountAddresses(opened, network);
  const { prepared } = await prepareShieldSecrets(opened, password);
  $('unlock-password').value = ''; await enterWallet(prepared);
}); });
$('toggle-unlock-password').addEventListener('click', () => {
  const input = $('unlock-password'), button = $('toggle-unlock-password');
  const show = input.type === 'password'; input.type = show ? 'text' : 'password';
  button.textContent = show ? 'Hide' : 'Show'; button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
});
$('restore-locked').addEventListener('click', () => $('restore-file').click());
$('restore-file').addEventListener('change', event => { run($('restore-locked'), async () => {
  const file = event.target.files?.[0]; if (!file || file.size > 100_000) throw new Error('Choose a small encrypted wallet backup.');
  const candidate = JSON.parse(await file.text()); const password = prompt('Enter the password for this encrypted backup:');
  if (password === null) return;
  const opened = await decryptVault(candidate, password); await accountAddresses(opened, network);
  if (opened.solanaSeed) await solanaAddress(opened.solanaSeed);
  if (vault && !confirm('Replace this browser’s existing wallet with the imported backup? Save its backup first.')) return;
  await chrome.storage.local.set({ vault: candidate, cateNetwork: network, shieldBackupReady: Boolean(opened.shieldSeed), solanaEnabled: false, solanaBackupReady: Boolean(opened.solanaSeed) });
  vault = candidate; shieldBackupReady = Boolean(opened.shieldSeed);
  solanaEnabled = false; solanaBackupReady = Boolean(opened.solanaSeed);
  await chrome.storage.local.remove(['ironwoodScan_mainnet', 'ironwoodScan_testnet', 'ironwoodScan_devnet']);
  await chrome.storage.local.remove(['ironwoodPending_mainnet', 'ironwoodPending_testnet', 'ironwoodPending_devnet']);
  const { prepared } = await prepareShieldSecrets(opened, password);
  await enterWallet(prepared);
}); event.target.value = ''; });
function lockWallet(message = 'Wallet locked.') {
  idleLock.stop();
  stopIronwoodWork(); scanState = null; scanPromise = null; shieldAddress = null; shieldRewardAvailable = false;
  if (reviewResolver) { const resolve = reviewResolver; reviewResolver = null; resolve(false); }
  secrets = null; addresses = null; $('keys').textContent = ''; $('keys').hidden = true;
  $('solana-address').textContent = '—'; $('solana-send-form').reset();
  $('receive-qr').replaceChildren();
  updateBalance('—');
  $('cate-send-form').reset();
  clearTradeResult(); tradeOffer = null;
  $('trade-taker-actions').hidden = true;
  currentScreen = 'home'; view('locked'); notice(message);
}
$('lock').addEventListener('click', () => lockWallet());
for (const name of ['pointerdown', 'keydown']) document.addEventListener(name, () => idleLock.activity());
document.addEventListener('visibilitychange', () => { if (!document.hidden) idleLock.check(); });
$('refresh').addEventListener('click', event => run(event.currentTarget, refresh));
$('solana-enabled').addEventListener('change', event => run(event.currentTarget, async () => {
  const enabled = event.currentTarget.checked;
  if (enabled && !secrets.solanaSeed) {
    const password = prompt('Enter the wallet password to add a Solana account to your encrypted backup:');
    if (password === null) { event.currentTarget.checked = false; return; }
    await decryptVault(vault, password);
    const next = { ...secrets, solanaSeed: createSolanaSeed() };
    const encrypted = await encryptVault(next, password);
    await chrome.storage.local.set({ vault: encrypted, solanaEnabled: true, solanaBackupReady: false });
    vault = encrypted; secrets = next; solanaBackupReady = false;
  } else await chrome.storage.local.set({ solanaEnabled: enabled });
  solanaEnabled = enabled; updateSolanaVisibility();
  notice(enabled && !solanaBackupReady ? 'Download a new encrypted backup before receiving Solana assets.' : enabled ? 'Solana wallet enabled.' : 'Solana wallet hidden. Its key remains in the encrypted backup.');
}).finally(() => { event.currentTarget.checked = solanaEnabled; }));
$('solana-network').addEventListener('change', event => {
  const catecashOption = $('solana-asset').querySelector('option[value="CATECASH"]');
  catecashOption.disabled = event.currentTarget.value !== 'mainnet';
  if (catecashOption.disabled && $('solana-asset').value === 'CATECASH') $('solana-asset').value = 'SOL';
  run(event.currentTarget, refreshSolana);
});
$('solana-copy').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!solanaBackupReady) throw new Error('Download the encrypted backup first.');
  await navigator.clipboard.writeText($('solana-address').textContent);
  notice('Solana address copied.');
}));
$('solana-send-form').addEventListener('submit', event => { event.preventDefault(); run(event.submitter, async () => {
  if (!solanaBackupReady || !secrets?.solanaSeed || !solanaEnabled) throw new Error('Back up and enable the Solana account first.');
  const cluster = $('solana-network').value, asset = $('solana-asset').value;
  const recipient = $('solana-to').value.trim(), amount = $('solana-amount').value.trim();
  if (!confirm(`Send ${amount} ${asset} on Solana ${cluster} to ${recipient}? A network fee is paid in SOL. This cannot be reversed.`)) return;
  const activeSecrets = secrets;
  const signature = await sendSolana(activeSecrets.solanaSeed, cluster, asset, recipient, amount);
  if (secrets !== activeSecrets) return;
  $('solana-send-form').reset();
  notice(`Solana transaction submitted: ${signature}`);
  await refreshSolana();
}); });
$('back').addEventListener('click', () => navigate(currentScreen === 'review' ? 'send' : currentScreen === 'asset' ? 'home' : 'home'));
document.querySelectorAll('[data-screen]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.screen)));
document.querySelectorAll('[data-asset]').forEach(button => button.addEventListener('click', () => { updateDetail(); navigate('asset'); }));
$('asset-send').addEventListener('click', () => { updateSendForm(); navigate('send'); });
$('asset-receive').addEventListener('click', () => { updateReceive(); navigate('receive'); });
$('shield-copy').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!shieldBackupReady) throw new Error('Download the encrypted backup before sharing this address.');
  if (!shieldAddress) throw new Error('Ironwood address is unavailable.');
  await navigator.clipboard.writeText(shieldAddress); notice('Ironwood address copied.');
}));
$('shield-confirm').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!shieldBackupReady) throw new Error('Download the updated encrypted backup before shielding.');
  if (!secrets || !addresses || !shieldAddress) throw new Error('Unlock the wallet first.');
  const activeSecrets = secrets, selectedNetwork = network, expectedAddress = shieldAddress;
  const setup = await shieldSetup(selectedNetwork, addresses.cateAddress);
  const utxo = setup.rewards[0];
  if (!utxo) throw new Error('No mature mining reward is available to shield.');
  notice('Generating Ironwood proof. This can take a minute.');
  const transaction = await runIronwood('shield', {
    network: selectedNetwork, secret_hex: activeSecrets.cateKey,
    shield_seed_hex: activeSecrets.shieldSeed, tip_height: setup.height,
    tree_height: setup.height, tree_state_hex: setup.tree_state_hex, utxo,
    destination: null
  });
  if (secrets !== activeSecrets || network !== selectedNetwork || shieldAddress !== expectedAddress) return;
  if (transaction.shielded_address !== expectedAddress || transaction.source_address !== addresses.cateAddress) {
    throw new Error('Shield transaction account does not match the wallet.');
  }
  const approved = confirm(`Shield ${formatUnits(transaction.amount, 8)} CATE from your mining reward?\n\nFee: ${formatUnits(transaction.fee, 8)} CATE\nDestination: ${transaction.shielded_address}`);
  if (!approved) { notice('Shielding canceled.'); return; }
  const txid = await broadcastCate(selectedNetwork, transaction.raw_hex);
  if (secrets !== activeSecrets) return;
  navigate('home'); await refresh(); notice(`Shield transaction submitted: ${txid}. Balance appears after confirmation and scan.`);
}));
$('detail-copy').addEventListener('click', () => run($('detail-copy'), copyAddress));
$('receive-copy').addEventListener('click', () => run($('receive-copy'), copyAddress));
$('trade-order-form').addEventListener('submit', event => { event.preventDefault(); run(event.submitter, async () => {
  if (!secrets || network !== 'mainnet' || !solanaEnabled || !secrets.solanaSeed) throw new Error('Enable Solana in the Mainnet wallet first.');
  clearTradeResult();
  const orderAddress = $('trade-order').value.trim();
  const order = await verifyOpenMainnetOrder(orderAddress);
  if (order.maker === await solanaAddress(secrets.solanaSeed)) throw new Error('You cannot accept your own offer. Use the saved maker record to track it.');
  const cateStatus = await gatewayStatus('mainnet');
  tradeOffer = { ...order, cateTipHeight: cateStatus.height };
  await chrome.storage.local.set({ localTradeConfig: { orderAddress } });
  showTradeOrder(tradeOffer);
  $('trade-taker-actions').hidden = false;
  $('trade-prepare').hidden = swapRecords().some(item => item.orderAddress === orderAddress);
  notice('Funded Mainnet offer verified. Prepare and save the CATE refund before accepting.');
}); });
function updateTradeNetwork() {
  $('trade-local-fields').hidden = true;
  $('trade-mode').textContent = 'MAINNET';
  $('trade-check-label').textContent = 'Verify funded offer';
  $('trade-pair-token').textContent = 'Catecoin';
  $('trade-info-text').textContent = 'Each swap has a funded maker and one taker. The fixed rate is 100 Catecoin for 1 CATE.';
  clearTradeResult(); tradeOffer = null;
  $('trade-taker-actions').hidden = true;
}
$('trade-solana-network').addEventListener('change', updateTradeNetwork);
$('trade-direction').addEventListener('change', () => {
  const maker = $('trade-direction').value === 'make';
  $('trade-maker-actions').hidden = !maker;
  $('trade-order-form').hidden = maker;
  $('trade-result').hidden = true;
  $('trade-taker-actions').hidden = true;
  $('trade-pair-token').textContent = maker ? 'CATE' : 'Catecoin';
  tradeOffer = null;
});
$('trade-prepare').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!tradeOffer || network !== 'mainnet' || !solanaBackupReady) throw new Error('Verify an open offer and back up the Solana wallet first.');
  const activeSecrets = secrets;
  const order = await verifyOpenMainnetOrder(tradeOffer.orderAddress);
  if (order.id !== tradeOffer.id || order.secretHash !== tradeOffer.secretHash) throw new Error('Offer changed. Verify it again.');
  const coins = await spendableUtxos('mainnet', addresses.cateAddress);
  const coin = coins.utxos.filter(item => BigInt(item.value) >= 100_010_000n)
    .sort((a, b) => BigInt(a.value) < BigInt(b.value) ? -1 : 1)[0];
  if (!coin) throw new Error('A confirmed transparent CATE output of at least 1.0001 CATE is needed.');
  const refundHeight = coins.height + 864;
  const sign = await loadSigner();
  const prepared = sign.prepareSwap({ network: 'mainnet', secret_hex: activeSecrets.cateKey,
    maker_claim_key_hex: order.makerCateClaimKey, secret_hash_hex: order.secretHash,
    cate_atoms: 100_000_000, tip_height: coins.height, refund_height: refundHeight,
    tx_expiry_height: refundHeight + 5000, utxo: coin });
  if (secrets !== activeSecrets || network !== 'mainnet') return;
  const record = { role: 'taker', orderId: order.id, orderAddress: order.orderAddress,
    secretHash: order.secretHash, makerCateClaimKey: order.makerCateClaimKey,
    cateRefundKey: prepared.taker_refund_key_hex, refundHeight,
    fundingHex: prepared.funding_hex, fundingTxid: prepared.funding_txid,
    refundHex: prepared.refund_hex, refundTxid: prepared.refund_txid,
    lockAddress: prepared.lock_address, lockScriptHex: prepared.lock_script_hex,
    redeemScriptHex: prepared.redeem_script_hex, fundingHeight: coins.height };
  if (!await saveSwapRecord(record)) return;
  $('trade-prepare').hidden = true;
  $('trade-accept').hidden = false;
  notice('Encrypted lock and refund backup saved. Check its downloaded file, then accept and fund.');
}));
$('trade-accept').addEventListener('click', event => run(event.currentTarget, async () => {
  const record = swapRecords().find(item => item.role === 'taker' && item.orderAddress === tradeOffer?.orderAddress);
  if (!record) throw new Error('No saved refund record for this offer.');
  await acceptAndFundSwap(record);
}));
$('trade-post').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!secrets || network !== 'mainnet' || !solanaEnabled || !solanaBackupReady) throw new Error('Back up and enable the Mainnet Solana wallet first.');
  const activeSecrets = secrets;
  const orderId = randomHex(), swapSecretHex = randomHex();
  const orderAddress = await mainnetOrderAddress(activeSecrets.solanaSeed, orderId);
  const now = Math.floor(Date.now() / 1000);
  const record = { role: 'maker', orderId, orderAddress, swapSecretHex,
    expiry: now + 2 * 60 * 60 + 60, tokenRefundTime: now + 8 * 60 * 60 + 16 * 60,
    secretHash: await sha256Hex(swapSecretHex), makerCateClaimKey: catePublicKey(activeSecrets.cateKey) };
  if (!confirm('Offer 100 Catecoin for 1 CATE on Mainnet? The tokens will be held by the swap program until settlement or recovery.')) return;
  if (secrets !== activeSecrets || !await saveSwapRecord(record)) return;
  const posted = await postMainnetSwap(secrets.solanaSeed, record.makerCateClaimKey,
    record.secretHash, orderId, record.expiry, record.tokenRefundTime);
  $('trade-order').value = posted.orderAddress;
  notice(`Offer finalized. Share this order address with a counterparty: ${posted.orderAddress}`);
}));
$('cate-network').addEventListener('change', event => run(event.currentTarget, async () => {
  const selectedNetwork = $('cate-network').value;
  if (!CATE_NETWORKS[selectedNetwork]) throw new Error('Unknown network.');
  const selectedAddresses = await accountAddresses(secrets, selectedNetwork);
  stopIronwoodWork(); scanState = null; scanPromise = null; shieldRewardAvailable = false;
  await chrome.storage.local.set({ cateNetwork: selectedNetwork });
  if (!secrets) return;
  network = selectedNetwork; addresses = selectedAddresses;
  clearTradeResult();
  updateSolanaVisibility();
  try { shieldAddress = await runIronwood('address', { network, shield_seed_hex: secrets.shieldSeed }); }
  catch { shieldAddress = null; }
  $('shield-address').textContent = shieldAddress ?? 'Ironwood engine unavailable';
  $('shield-copy').disabled = !shieldBackupReady || !shieldAddress;
  updateSendForm(); updateReceive(); updateDetail();
  notice(`Viewing ${CATE_NETWORKS[network].label}.`);
  await refresh();
}));
$('lock-minutes').addEventListener('change', event => run(event.currentTarget, async () => {
  const minutes = lockMinutes($('lock-minutes').value);
  await chrome.storage.local.set({ lockMinutes: minutes });
  $('lock-minutes').value = String(minutes);
  idleLock.configure(minutes);
  notice(`Auto-lock set to ${$('lock-minutes').selectedOptions[0].textContent.toLowerCase()}.`);
}));
$('open-mode')?.addEventListener('change', event => run(event.currentTarget, async () => {
  const mode = $('open-mode').value;
  if (mode !== 'sidepanel' && mode !== 'popup') throw new Error('Unknown opening mode.');
  await chrome.storage.local.set({ openMode: mode });
  notice(`Wallet will open in the ${mode === 'popup' ? 'popup' : 'side panel'} next time.`);
}));
$('review-confirm').addEventListener('click', () => { if (reviewResolver) { const resolve = reviewResolver; reviewResolver = null; navigate('send'); resolve(true); } });
$('review-cancel').addEventListener('click', () => navigate('send'));
function cateAtoms(text) {
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,8})?$/.test(text)) throw new Error('Enter a CATE amount with at most 8 decimals.');
  const [whole, fraction = ''] = text.split('.');
  const atoms = BigInt(whole) * 100_000_000n + BigInt(fraction.padEnd(8, '0'));
  if (atoms <= 0n) throw new Error('Amount must be greater than zero.');
  return atoms.toString();
}
$('cate-send-form').addEventListener('submit', event => { event.preventDefault(); run(event.submitter, async () => {
  if (!secrets) throw new Error('Unlock the wallet before sending.');
  const sendNetwork = network, sourceAddress = addresses.cateAddress, secretHex = secrets.cateKey, activeSecrets = secrets;
  const to = $('cate-send-to').value.trim(); const amount = cateAtoms($('cate-send-amount').value.trim());
  if ($('send-source').value === 'shielded') {
    notice('Scanning and generating the Ironwood spend proof. This can take a minute.');
    const state = await syncShielded();
    if (!state || secrets !== activeSecrets || network !== sendNetwork) return;
    const tip = (await gatewayStatus(sendNetwork)).height;
    if (tip - state.height > 2) throw new Error('Ironwood scan is behind the chain. Refresh and try again.');
    const pendingKey = `ironwoodPending_${sendNetwork}`;
    const pending = (await chrome.storage.local.get(pendingKey))[pendingKey];
    if (pending && (tip > pending.expiry_height || !state.notes.some(note => note.nullifier_hex === pending.nullifier_hex))) {
      await chrome.storage.local.remove(pendingKey);
    }
    const pendingNullifier = pending && tip <= pending.expiry_height ? pending.nullifier_hex : null;
    const candidate = state.notes.filter(note => note.nullifier_hex !== pendingNullifier &&
      tip - note.received_height + 1 >= 10 &&
      BigInt(note.value) >= BigInt(amount) + 11_000n).sort((a, b) => BigInt(a.value) < BigInt(b.value) ? -1 : 1)[0];
    if (!candidate) throw new Error('No confirmed Ironwood note covers this amount plus the fee.');
    const transaction = await runIronwood('send', { network: sendNetwork,
      shield_seed_hex: activeSecrets.shieldSeed, destination: to, amount,
      tip_height: tip, tree_state_hex: state.tree_hex, note: candidate });
    if (secrets !== activeSecrets || network !== sendNetwork) return;
    const approved = await reviewTransfer({ amount: formatUnits(amount, 8), to,
      networkName: 'Catecash ' + CATE_NETWORKS[sendNetwork].label,
      fee: formatUnits(transaction.fee, 8) + ' CATE', source: 'Ironwood shielded account', inputs: 1 });
    if (!approved) { if (secrets === activeSecrets) notice('Catecash transaction canceled.'); return; }
    if (secrets !== activeSecrets || network !== sendNetwork) return;
    const txid = await broadcastCate(sendNetwork, transaction.raw_hex);
    if (secrets !== activeSecrets) return;
    await chrome.storage.local.set({ [pendingKey]: { txid, nullifier_hex: candidate.nullifier_hex,
      expiry_height: transaction.expiry_height } });
    $('cate-send-form').reset(); navigate('home'); await refresh(); notice(`Ironwood send submitted: ${txid}`);
    return;
  }
  if (/^(?:cate[a-z]*|CATE[A-Z]*)1/.test(to)) throw new Error('Transparent funds can only be sent to a transparent address. Choose Ironwood to send to a shielded recipient.');
  const data = await spendableUtxos(sendNetwork, sourceAddress);
  if (secrets !== activeSecrets || network !== sendNetwork) return;
  const sign = await loadSigner();
  if (secrets !== activeSecrets || network !== sendNetwork) return;
  const transaction = sign({ network: sendNetwork, secret_hex: secretHex, destination: to, amount, tip_height: data.height, utxos: data.utxos });
  const approved = await reviewTransfer({ amount: formatUnits(amount, 8), to, networkName: 'Catecash ' + CATE_NETWORKS[sendNetwork].label,
    fee: formatUnits(transaction.fee, 8) + ' CATE', inputs: transaction.input_count, source: 'Ordinary transparent balance' });
  if (!approved) { if (secrets === activeSecrets) notice('Catecash transaction canceled.'); return; }
  if (secrets !== activeSecrets || network !== sendNetwork) return;
  const txid = await broadcastCate(sendNetwork, transaction.raw_hex);
  if (secrets !== activeSecrets) return;
  $('cate-send-form').reset(); navigate('home'); await refresh(); notice(`Catecash ${sendNetwork} transaction submitted: ${txid}`);
}); });
$('download-backup').addEventListener('click', () => {
  if (!vault) return; const blob = new Blob([JSON.stringify(vault, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'catecash-wallet-backup.json'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  shieldBackupReady = true; chrome.storage.local.set({ shieldBackupReady: true });
  if (secrets?.solanaSeed) { solanaBackupReady = true; chrome.storage.local.set({ solanaBackupReady: true }); updateSolanaVisibility(); }
  $('shield-copy').disabled = false; updateShieldControls();
  notice('Encrypted backup downloaded. Keep its password separately.');
});
$('show-keys').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!secrets || !confirm('Reveal private keys on screen? Anyone who sees these can spend your funds.')) return;
  const activeSecrets = secrets, selectedNetwork = network;
  const wif = await cateWif(activeSecrets, selectedNetwork);
  if (secrets !== activeSecrets || network !== selectedNetwork) return;
  $('keys').textContent = `Catecash ${CATE_NETWORKS[network].label} compressed WIF:\n${wif}`;
  $('keys').hidden = false;
}));
(async () => { try {
  const saved = await chrome.storage.local.get(['vault', 'cateNetwork', 'lockMinutes', 'openMode', 'shieldBackupReady', 'solanaEnabled', 'solanaBackupReady', 'localTradeConfig']); vault = saved.vault ?? null;
  shieldBackupReady = saved.shieldBackupReady === true;
  solanaEnabled = saved.solanaEnabled === true; solanaBackupReady = saved.solanaBackupReady === true;
  network = CATE_NETWORKS[saved.cateNetwork] ? saved.cateNetwork : 'mainnet';
  const minutes = lockMinutes(saved.lockMinutes);
  $('lock-minutes').value = String(minutes);
  if ($('open-mode')) $('open-mode').value = saved.openMode === 'popup' ? 'popup' : 'sidepanel';
  for (const [id, field] of [['trade-order', 'orderAddress'], ['trade-program', 'programId'], ['trade-mint', 'mint']]) {
    if (typeof saved.localTradeConfig?.[field] === 'string') $(id).value = saved.localTradeConfig[field];
  }
  $('trade-solana-network').value = 'mainnet';
  updateTradeNetwork();
  idleLock.configure(minutes);
  view(vault ? 'locked' : 'setup');
} catch { notice('Browser storage is unavailable.', true); view('setup'); } })();
