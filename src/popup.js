import { createAccounts, accountAddresses, cateWif } from './accounts.js';
import { encryptVault, decryptVault } from './vault.js';
import { CATE_NETWORKS, cateBalance, formatUnits } from './networks.js';
import { loadSigner } from './cate-signer.js';
import { spendableUtxos, gatewayStatus, broadcastCate } from './cate-gateway.js';
import { assertFreshTokenAccount, tokenAccount, tokenAmount, tokenTransactionMined } from './cate20.js';
import { prepareSolanaSend, SOLANA_NETWORKS, solanaAddress, solanaBalances, submitSolanaSend } from './solana.js';

const $ = id => document.getElementById(id);
const screens = ['home', 'asset', 'send', 'review', 'receive', 'settings'];
const titles = { home: 'Catecash', asset: 'Catecash', send: 'Send', review: 'Review send', receive: 'Receive', settings: 'Settings' };
let vault = null, secrets = null, network = 'testnet', addresses = null;
let currentScreen = 'home', reviewResolver = null;
let solanaCluster = 'mainnet', solanaOwner = null;

function notice(message, error = false) { $('notice').textContent = message; $('notice').classList.toggle('error', error); }
function view(name) {
  for (const id of ['setup', 'locked', 'wallet']) $(id).hidden = id !== name;
  $('refresh').hidden = name !== 'wallet'; $('lock').hidden = name !== 'wallet'; $('back').hidden = name !== 'wallet' || currentScreen === 'home';
  if (name !== 'wallet') { $('header-title').textContent = 'Catecash'; $('header-subtitle').textContent = 'Wallet 1'; $('unlock-password').type = 'password'; $('toggle-unlock-password').textContent = 'Show'; $('toggle-unlock-password').setAttribute('aria-label', 'Show password'); }
}
function navigate(screen) {
  if (!screens.includes(screen) || !secrets) return;
  if (currentScreen === 'review' && screen !== 'review' && reviewResolver) { const resolve = reviewResolver; reviewResolver = null; resolve(false); }
  currentScreen = screen;
  for (const name of screens) $('screen-' + name).hidden = name !== screen;
  $('header-title').textContent = titles[screen];
  $('header-subtitle').textContent = screen === 'asset' ? CATE_NETWORKS[network].label : 'Wallet 1';
  $('back').hidden = screen === 'home';
  const tab = { asset: 'home', review: 'send' }[screen] ?? screen;
  document.querySelectorAll('.bottom-nav [data-screen]').forEach(button => {
    const selected = button.dataset.screen === tab;
    button.classList.toggle('selected', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  notice('');
  const panel = $('screen-' + screen);
  panel.scrollTop = 0;
  const title = panel.querySelector('h1');
  if (title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}
async function run(button, action) { button.disabled = true; try { await action(); } catch (error) { notice(error?.message || 'Something went wrong.', true); } finally { button.disabled = false; } }
function updateDetail() {
  if (!addresses) return;
  $('detail-network').textContent = ('Catecash ' + CATE_NETWORKS[network].label).toUpperCase();
  $('detail-balance').textContent = $('cate-balance').textContent + ' CATE';
  $('detail-address').textContent = addresses.cateAddress;
  $('cate-row-network').textContent = CATE_NETWORKS[network].label;
}
let sendAsset;
let sendSelection = 0;
function chooseSendAsset(asset) {
  if (sendAsset !== asset) sendSelection += 1;
  sendAsset = asset;
  $('send-picker').hidden = Boolean(asset);
  $('change-send-asset').hidden = !asset;
  $('send-cate-network').hidden = asset !== 'cate';
  $('cate-send-form').hidden = asset !== 'cate';
  $('cate20-panel').hidden = asset !== 'tokens' || network !== 'devnet';
  $('solana-send-panel').hidden = asset !== 'SOL' && asset !== 'Catecoin' && asset !== 'CATECASH';
  if (!$('solana-send-panel').hidden) {
    $('solana-asset').value = asset;
    $('solana-send-title').textContent = 'Send ' + asset;
  }
}
function updateSolanaAssetChoice() {
  $('send-holder-choice').hidden = solanaCluster !== 'mainnet';
  if (solanaCluster !== 'mainnet' && sendAsset === 'CATECASH') chooseSendAsset(undefined);
}
function captureSendContext() {
  const wallet = secrets;
  const selection = sendSelection;
  return () => wallet === secrets && selection === sendSelection && currentScreen === 'send';
}
function updateSendForm() {
  $('send-network-note').textContent = 'Catecash ' + CATE_NETWORKS[network].label + ' · transparent';
  $('send-token-choice').hidden = network !== 'devnet';
  chooseSendAsset(sendAsset === 'tokens' && network !== 'devnet' ? undefined : sendAsset);
  if (network === 'devnet' && addresses) void refreshTokens();
}
function pendingTokenKey(address) { return 'cate20Pending:' + address; }
async function tokenSnapshot(address) {
  const key = pendingTokenKey(address);
  const [account, saved] = await Promise.all([tokenAccount(address), chrome.storage.local.get(key)]);
  const pending = saved[key];
  if (!pending) return { account };
  if (account.scannedHeight === account.tip &&
      (BigInt(account.nextNonce) > BigInt(pending.nonce) || account.scannedHeight > pending.expiry)) {
    const mined = await tokenTransactionMined(pending.txid);
    await chrome.storage.local.remove(key);
    const message = mined ? 'The CATE transaction is mined. Token balances are refreshed.'
      : 'The previous token request is no longer pending.';
    return { account, message };
  }
  return { account, pending };
}
async function refreshTokens() {
  if (network !== 'devnet' || !secrets || !addresses) return;
  const address = addresses.cateAddress;
  const form = $('cate20-send-form');
  const select = $('cate20-ticker');
  const status = $('cate20-status');
  const selection = select.value;
  form.hidden = true;
  status.textContent = 'Loading DevNet tokens…';
  try {
    const { account, pending, message } = await navigator.locks.request(
      pendingTokenKey(address), () => tokenSnapshot(address));
    if (network !== 'devnet' || address !== addresses?.cateAddress) return;
    select.replaceChildren(...account.tokens.map(token => new Option(
      token.ticker.toUpperCase() + ' · ' + formatUnits(token.amount, token.decimals), token.ticker)));
    if (account.tokens.some(token => token.ticker === selection)) select.value = selection;
    form.hidden = Boolean(pending) || !account.tokens.length;
    status.textContent = pending ? `Pending transaction ${pending.txid}`
      : message ?? (account.tokens.length ? '' : 'This wallet has no DevNet tokens.');
  } catch (error) {
    if (network === 'devnet' && address === addresses?.cateAddress) status.textContent = error.message;
  }
}
function updateReceive() {
  if (!addresses) return;
  $('receive-network').textContent = 'Catecash ' + CATE_NETWORKS[network].label;
  $('receive-address').textContent = addresses.cateAddress;
}
function reviewTransfer({ amount, ticker = 'CATE', to, networkName, fee, inputs, rent }) {
  if (!secrets || currentScreen !== 'send') return Promise.resolve(false);
  $('review-amount').textContent = amount + ' ' + ticker;
  $('review-network').textContent = networkName;
  $('review-to').textContent = to;
  $('review-fee').textContent = fee;
  $('review-icon').textContent = ticker[0];
  $('review-rent-row').hidden = rent == null;
  $('review-rent').textContent = rent ?? '';
  $('review-inputs-row').hidden = inputs == null;
  $('review-inputs').textContent = inputs ?? '—';
  return new Promise(resolve => { reviewResolver = resolve; navigate('review'); });
}
async function copyAddress() { if (!secrets || !addresses) return; await navigator.clipboard.writeText(addresses.cateAddress); notice('Address copied.'); }

async function enterWallet(nextSecrets) {
  secrets = nextSecrets; $('keys').hidden = true; $('keys').textContent = '';
  $('cate-network').value = network;
  [addresses, solanaOwner] = await Promise.all([accountAddresses(secrets, network), solanaAddress(secrets)]);
  $('solana-network').value = solanaCluster;
  $('solana-receive-address').textContent = solanaOwner;
  updateSendForm(); updateReceive(); updateDetail();
  view('wallet'); navigate('home'); notice('Wallet unlocked. Save an encrypted backup before funding.');
  await refresh();
}
async function refresh() {
  if (!secrets || !addresses) return;
  $('cate-balance').textContent = 'Loading…';
  try { $('cate-balance').textContent = formatUnits(await cateBalance(network, addresses.cateAddress), 8); }
  catch { $('cate-balance').textContent = 'Unavailable'; notice('Catecash balance service is unavailable. Address is still shown.', true); }
  updateDetail();
}

$('create-form').addEventListener('submit', event => { event.preventDefault(); run(event.submitter, async () => {
  const password = $('create-password').value;
  if (password !== $('confirm-password').value) throw new Error('Passwords do not match.');
  if (vault) throw new Error('A wallet already exists.');
  const created = await createAccounts(); const encrypted = await encryptVault(created, password);
  await chrome.storage.local.set({ vault: encrypted, cateNetwork: network }); vault = encrypted;
  $('create-password').value = ''; $('confirm-password').value = ''; await enterWallet(created);
}); });
$('unlock-form').addEventListener('submit', event => { event.preventDefault(); run(event.submitter, async () => {
  const opened = await decryptVault(vault, $('unlock-password').value); await accountAddresses(opened, network);
  $('unlock-password').value = ''; await enterWallet(opened);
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
  if (vault && !confirm('Replace this browser’s existing wallet with the imported backup? Save its backup first.')) return;
  await chrome.storage.local.set({ vault: candidate, cateNetwork: network }); vault = candidate; await enterWallet(opened);
}); event.target.value = ''; });
$('lock').addEventListener('click', () => {
  if (reviewResolver) { const resolve = reviewResolver; reviewResolver = null; resolve(false); }
  secrets = null; addresses = null; solanaOwner = null; $('keys').textContent = ''; $('keys').hidden = true;
  $('cate-balance').textContent = '—';
  chooseSendAsset(undefined);
  currentScreen = 'home'; view('locked'); notice('Wallet locked.');
});
$('refresh').addEventListener('click', event => run(event.currentTarget, refresh));
$('back').addEventListener('click', () => navigate(currentScreen === 'review' ? 'send' : currentScreen === 'asset' ? 'home' : 'home'));
document.querySelectorAll('[data-screen]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.screen === 'send' && currentScreen !== 'send') chooseSendAsset(undefined);
  navigate(button.dataset.screen);
}));
document.querySelectorAll('[data-send-choice]').forEach(button => button.addEventListener('click', () => {
  const asset = button.dataset.sendChoice;
  chooseSendAsset(asset);
  if (asset === 'SOL' || asset === 'Catecoin' || asset === 'CATECASH') void refreshSolanaBalances();
  $('change-send-asset').focus();
}));
$('change-send-asset').addEventListener('click', () => {
  const previous = sendAsset;
  chooseSendAsset(undefined);
  document.querySelector('[data-send-choice="' + previous + '"]')?.focus();
});
document.querySelectorAll('[data-receive-choice]').forEach(button => button.addEventListener('click', () => {
  const solana = button.dataset.receiveChoice === 'solana';
  $('receive-cate-panel').hidden = solana;
  $('receive-solana-panel').hidden = !solana;
  document.querySelectorAll('[data-receive-choice]').forEach(choice => {
    choice.setAttribute('aria-pressed', String(choice === button));
  });
}));
document.querySelectorAll('[data-asset]').forEach(button => button.addEventListener('click', () => { updateDetail(); navigate('asset'); }));
$('asset-send').addEventListener('click', () => { chooseSendAsset('cate'); updateSendForm(); navigate('send'); });
$('asset-receive').addEventListener('click', () => { updateReceive(); navigate('receive'); });
$('detail-copy').addEventListener('click', () => run($('detail-copy'), copyAddress));
$('receive-copy').addEventListener('click', () => run($('receive-copy'), copyAddress));
$('cate-network').addEventListener('change', event => run(event.currentTarget, async () => {
  network = $('cate-network').value; if (!CATE_NETWORKS[network]) throw new Error('Unknown network.');
  await chrome.storage.local.set({ cateNetwork: network }); addresses = await accountAddresses(secrets, network);
  $('cate-balance').textContent = 'Loading…'; updateSendForm(); updateReceive(); updateDetail();
  try { $('cate-balance').textContent = formatUnits(await cateBalance(network, addresses.cateAddress), 8); updateDetail(); notice(`Viewing ${CATE_NETWORKS[network].label}.`); }
  catch { $('cate-balance').textContent = 'Unavailable'; updateDetail(); notice('Catecash balance service is unavailable.', true); }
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
  const active = captureSendContext();
  const sendNetwork = network, sourceAddress = addresses.cateAddress, secretHex = secrets.cateKey;
  const isCurrent = () => active() && network === sendNetwork && addresses?.cateAddress === sourceAddress;
  const to = $('cate-send-to').value.trim(); const amount = cateAtoms($('cate-send-amount').value.trim());
  const data = await spendableUtxos(sendNetwork, sourceAddress);
  const sign = await loadSigner();
  if (!isCurrent()) return;
  const transaction = sign({ network: sendNetwork, secret_hex: secretHex, destination: to, amount, tip_height: data.height, utxos: data.utxos });
  const approved = await reviewTransfer({ amount: formatUnits(amount, 8), to, networkName: 'Catecash ' + CATE_NETWORKS[sendNetwork].label,
    fee: formatUnits(transaction.fee, 8) + ' CATE', inputs: transaction.input_count });
  if (!isCurrent()) return;
  if (!approved) { notice('Catecash transaction canceled.'); return; }
  const txid = await broadcastCate(sendNetwork, transaction.raw_hex);
  $('cate-send-form').reset(); navigate('home'); await refresh(); notice(`Catecash ${sendNetwork} transaction submitted: ${txid}`);
}); });
$('cate20-refresh').addEventListener('click', event => run(event.currentTarget, refreshTokens));
$('cate20-send-form').addEventListener('submit', event => {
  event.preventDefault();
  run(event.submitter, async () => {
    if (!secrets || network !== 'devnet') throw new Error('Unlock the wallet on DevNet to send a token.');
    const active = captureSendContext();
    const address = addresses.cateAddress;
    const isCurrent = () => active() && network === 'devnet' && addresses?.cateAddress === address;
    const secretHex = secrets.cateKey;
    const key = pendingTokenKey(address);
    const ticker = $('cate20-ticker').value;
    const to = $('cate20-recipient').value.trim();
    const text = $('cate20-amount').value.trim();
    await navigator.locks.request(key, async () => {
      if (!isCurrent()) return;
      const [{ account, pending }, spendable] = await Promise.all([
        tokenSnapshot(address), spendableUtxos('devnet', address)
      ]);
      if (pending) throw new Error('Wait for the pending token transaction to settle.');
      assertFreshTokenAccount(account, spendable.height);
      const balance = account.tokens.find(token => token.ticker === ticker);
      if (!balance) throw new Error('The selected token is no longer available.');
      const amount = tokenAmount(text, balance.decimals);
      if (BigInt(amount) > BigInt(balance.amount)) throw new Error('The amount exceeds the token balance.');
      const utxos = spendable.utxos.filter(utxo => utxo.coinbase === false);
      if (!utxos.length) throw new Error('The network fee needs confirmed transparent CATE from a regular transfer.');
      const nonce = account.nextNonce;
      const sign = await loadSigner();
      if (!isCurrent()) return;
      const transaction = sign({ network: 'devnet', secret_hex: secretHex, destination: to,
        amount, tip_height: spendable.height, utxos, token: { ticker, nonce } });
      if (!/^[0-9a-f]{64}$/.test(transaction.txid)) throw new Error('The signer returned an invalid transaction ID.');
      const approved = await reviewTransfer({ amount: formatUnits(amount, balance.decimals), ticker: ticker.toUpperCase(),
        to, networkName: 'Catecash DevNet', fee: formatUnits(transaction.fee, 8) + ' CATE', inputs: transaction.input_count });
      if (!approved || !isCurrent()) return;

      const [latest, tip] = await Promise.all([tokenAccount(address), gatewayStatus('devnet')]);
      if (!isCurrent()) return;
      assertFreshTokenAccount(latest, tip.height);
      const currentBalance = latest.tokens.find(token => token.ticker === ticker);
      if (latest.nextNonce !== nonce || currentBalance?.decimals !== balance.decimals ||
          BigInt(currentBalance.amount) < BigInt(amount) || tip.height >= transaction.expiry_height) {
        throw new Error('The token account or chain tip changed during review. Refresh and try again.');
      }
      await chrome.storage.local.set({ [key]: { txid: transaction.txid, nonce, expiry: transaction.expiry_height } });
      if (!isCurrent()) {
        await chrome.storage.local.remove(key);
        return;
      }
      let txid;
      try {
        txid = await broadcastCate('devnet', transaction.raw_hex);
      } catch (error) {
        if (error.status === 422) await chrome.storage.local.remove(key);
        throw error;
      }
      if (txid !== transaction.txid) throw new Error('The gateway returned an unexpected transaction ID.');
      $('cate20-send-form').reset();
      notice(`Token transaction submitted: ${txid}`);
    }).finally(() => { void refreshTokens(); });
  });
});
async function refreshSolanaBalances() {
  const owner = solanaOwner;
  const cluster = solanaCluster;
  if (!owner) return;
  const status = $('solana-balances');
  status.textContent = 'Loading Solana balances…';
  try {
    const result = await solanaBalances(cluster, owner);
    if (solanaOwner === owner && solanaCluster === cluster) {
      status.textContent = `${formatUnits(result.SOL, 9)} SOL · ${formatUnits(result.Catecoin, 6)} Catecoin · ${formatUnits(result.CATECASH, 6)} CATECASH`;
    }
  } catch {
    if (solanaOwner === owner && solanaCluster === cluster) status.textContent = 'Solana balances unavailable.';
  }
}

$('solana-network').addEventListener('change', event => run(event.currentTarget, async () => {
  solanaCluster = event.currentTarget.value;
  updateSolanaAssetChoice();
  await chrome.storage.local.set({ solanaCluster });
  await refreshSolanaBalances();
}));
$('solana-receive-copy').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!secrets || !solanaOwner) return;
  await navigator.clipboard.writeText(solanaOwner);
  notice('Solana address copied.');
}));
$('solana-send-form').addEventListener('submit', event => {
  event.preventDefault();
  run(event.submitter, async () => {
    if (!secrets || !solanaOwner) throw new Error('Unlock the wallet before sending.');
    const active = secrets;
    const sameSelection = captureSendContext();
    const owner = solanaOwner;
    const cluster = solanaCluster;
    const asset = $('solana-asset').value;
    const recipient = $('solana-recipient').value.trim();
    const amount = $('solana-amount').value.trim();
    const isCurrent = () => sameSelection() && owner === solanaOwner && cluster === solanaCluster;
    const prepared = await prepareSolanaSend({ cluster, asset, owner, recipient, amount });
    if (!isCurrent()) return;
    const approved = await reviewTransfer({ amount, ticker: asset, to: recipient,
      networkName: 'Solana ' + SOLANA_NETWORKS[cluster].label,
      fee: formatUnits(prepared.fee, 9) + ' SOL',
      rent: prepared.rent ? formatUnits(prepared.rent, 9) + ' SOL' : undefined });
    if (!approved || !isCurrent()) return;
    const signature = await submitSolanaSend(prepared, active, fetch, isCurrent);
    $('solana-recipient').value = '';
    $('solana-amount').value = '';
    notice(`${asset} submitted to Solana ${SOLANA_NETWORKS[cluster].label}: ${signature}`);
    if (isCurrent()) void refreshSolanaBalances();
  });
});
$('download-backup').addEventListener('click', () => {
  if (!vault) return; const blob = new Blob([JSON.stringify(vault, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'catecash-wallet-backup.json'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000); notice('Encrypted backup downloaded. Keep its password separately.');
});
$('show-keys').addEventListener('click', event => run(event.currentTarget, async () => {
  if (!secrets || !confirm('Reveal private keys on screen? Anyone who sees these can spend your funds.')) return;
  $('keys').textContent = `Catecash ${CATE_NETWORKS[network].label} compressed WIF:\n${await cateWif(secrets, network)}`;
  $('keys').hidden = false;
}));
(async () => { try {
  const saved = await chrome.storage.local.get(['vault', 'cateNetwork', 'solanaCluster']); vault = saved.vault ?? null;
  if (Object.hasOwn(SOLANA_NETWORKS, saved.solanaCluster)) solanaCluster = saved.solanaCluster;
  updateSolanaAssetChoice();
  network = CATE_NETWORKS[saved.cateNetwork] ? saved.cateNetwork : 'testnet'; view(vault ? 'locked' : 'setup');
} catch { notice('Browser storage is unavailable.', true); view('setup'); } })();
