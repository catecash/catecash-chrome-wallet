const preferenceKey = 'openMode';

async function applyOpenMode(mode) {
  if (mode === 'popup') {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
    await chrome.action.setPopup({ popup: 'popup.html' });
  } else {
    await chrome.action.setPopup({ popup: '' });
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  }
}

let update = Promise.resolve();
function queueOpenMode(mode) {
  update = update.catch(() => {}).then(() => applyOpenMode(mode));
  return update;
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[preferenceKey]) queueOpenMode(changes[preferenceKey].newValue);
});
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(preferenceKey).then(saved => queueOpenMode(saved[preferenceKey]));
});
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.get(preferenceKey).then(saved => queueOpenMode(saved[preferenceKey]));
});
chrome.storage.local.get(preferenceKey).then(saved => queueOpenMode(saved[preferenceKey]));

function holderSite(url) {
  try {
    const parsed = new URL(url);
    return (parsed.origin === 'https://catecash.com' || parsed.origin === 'http://127.0.0.1:8081') && parsed.pathname.startsWith('/earn/');
  } catch { return false; }
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (!message?.type?.startsWith('holder:')) return;
  (async () => {
    if (message.type === 'holder:request') {
      if (!holderSite(sender.url) || sender.frameId !== 0 || !Number.isInteger(sender.tab?.id) ||
          !['connect', 'sign'].includes(message.mode) ||
          typeof message.requestId !== 'string' || !/^[a-f0-9-]{36}$/.test(message.requestId) ||
          (message.mode === 'sign' && (typeof message.challenge?.message !== 'string' || message.challenge.message.length > 4096 ||
            message.challenge.origin !== new URL(sender.url).origin))) {
        return { accepted: false };
      }
      const all = await chrome.storage.session.get(null);
      if (Object.keys(all).filter(key => key.startsWith('holder:') && all[key].expiresAt > Date.now()).length >= 3) return { accepted: false };
      const id = crypto.randomUUID();
      const pending = {
        tabId: sender.tab.id, requestId: message.requestId, mode: message.mode, siteOrigin: new URL(sender.url).origin,
        challenge: message.mode === 'sign' ? message.challenge : null,
        expiresAt: Date.now() + 5 * 60_000
      };
      await chrome.storage.session.set({ [`holder:${id}`]: pending });
      try {
        const window = await chrome.windows.create({ url: chrome.runtime.getURL(`holder-approve.html#${id}`), type: 'popup', width: 500, height: 650 });
        await chrome.storage.session.set({ [`holder:${id}`]: { ...pending, windowId: window.id } });
      } catch (error) { await chrome.storage.session.remove(`holder:${id}`); throw error; }
      return { accepted: true };
    }
    if (sender.url?.split('#')[0] !== chrome.runtime.getURL('holder-approve.html') ||
        typeof message.id !== 'string' || !/^[a-f0-9-]{36}$/.test(message.id) ||
        new URL(sender.url).hash !== `#${message.id}`) return { error: 'Invalid approval page' };
    const key = `holder:${message.id}`;
    const pending = (await chrome.storage.session.get(key))[key];
    if (!pending || Date.now() >= pending.expiresAt) return { error: 'Wallet request expired' };
    if (message.type === 'holder:get') return { mode: pending.mode, challenge: pending.challenge, siteOrigin: pending.siteOrigin };
    if (message.type === 'holder:done') {
      await chrome.storage.session.remove(key);
      const result = message.result && typeof message.result === 'object' ? message.result : { error: 'Wallet request canceled' };
      await chrome.tabs.sendMessage(pending.tabId, { type: 'holder:result', requestId: pending.requestId, result }).catch(() => {});
      return { delivered: true };
    }
    return { error: 'Unknown wallet request' };
  })().then(reply, () => reply({ error: 'Wallet request failed' }));
  return true;
});

chrome.windows.onRemoved.addListener(async windowId => {
  const all = await chrome.storage.session.get(null);
  for (const [key, pending] of Object.entries(all)) {
    if (!key.startsWith('holder:') || pending.windowId !== windowId) continue;
    await chrome.storage.session.remove(key);
    await chrome.tabs.sendMessage(pending.tabId, { type: 'holder:result', requestId: pending.requestId,
      result: { error: 'Wallet request canceled' } }).catch(() => {});
  }
});
