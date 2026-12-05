import { decryptVault } from './vault.js';
import { accountAddresses } from './accounts.js';
import { signSolanaMessage, solanaAddress } from './solana-wallet.js';
import { validateHolderChallenge } from './holder-challenge.js';

const id = location.hash.slice(1);
const $ = selector => document.querySelector(selector);
let request;
$('#approve').disabled = true;
chrome.runtime.sendMessage({ type: 'holder:get', id }).then(value => {
  request = value;
  if (!['connect', 'sign'].includes(request?.mode)) throw new Error('Request expired.');
  $('#title').textContent = request.mode === 'connect' ? 'Share wallet addresses?' : 'Sign holder proof?';
  $('#explanation').textContent = request.mode === 'connect'
    ? 'Share your public Solana and Catecash mainnet addresses with catecash.com.'
    : 'Sign the exact challenge below to prove control of the Solana account and bind the payout address.';
  $('#origin').textContent = request.siteOrigin;
  if (request.mode === 'sign') { $('#message').hidden = false; $('#message').textContent = request.challenge?.message || ''; }
  $('#approve').disabled = false;
}).catch(error => { $('#status').textContent = error.message; });

async function finish(result) {
  await chrome.runtime.sendMessage({ type: 'holder:done', id, result });
  window.close();
}

$('#cancel').addEventListener('click', () => finish({ error: 'Wallet request canceled' }));
$('#approval').addEventListener('submit', async event => {
  event.preventDefault();
  $('#approve').disabled = true;
  $('#status').textContent = '';
  try {
    const { vault, solanaEnabled, solanaBackupReady } = await chrome.storage.local.get(['vault', 'solanaEnabled', 'solanaBackupReady']);
    const secrets = await decryptVault(vault, $('#password').value);
    $('#password').value = '';
    if (!secrets.solanaSeed || !solanaEnabled || !solanaBackupReady) throw new Error('Enable and back up the Solana account in wallet settings first.');
    const owner = await solanaAddress(secrets.solanaSeed);
    const { cateAddress } = await accountAddresses(secrets, 'mainnet');
    if (request.mode === 'connect') await finish({ owner, cateAddress });
    else {
      const message = validateHolderChallenge(request.challenge, owner, cateAddress);
      const signed = await signSolanaMessage(secrets.solanaSeed, message);
      await finish({ owner, cateAddress, signature: signed.signature, nonce: request.challenge.nonce });
    }
  } catch (error) { $('#status').textContent = error.message; $('#approve').disabled = false; }
});
