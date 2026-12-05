if (window === window.top && location.pathname.startsWith('/earn/')) {
  window.addEventListener('catecash-holder-request', async event => {
    const { id, mode, challenge } = event.detail || {};
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id) || !['connect', 'sign'].includes(mode)) return;
    try {
      const result = await chrome.runtime.sendMessage({ type: 'holder:request', requestId: id, mode, challenge });
      if (!result?.accepted) throw new Error('Wallet request unavailable');
    } catch {
      window.dispatchEvent(new CustomEvent('catecash-holder-result', { detail: { id, error: 'Wallet request unavailable' } }));
    }
  });
  chrome.runtime.onMessage.addListener(message => {
    if (message?.type === 'holder:result') {
      window.dispatchEvent(new CustomEvent('catecash-holder-result', { detail: { id: message.requestId, ...message.result } }));
    }
  });
  document.documentElement.dataset.catecashHolderWallet = 'ready';
  window.dispatchEvent(new Event('catecash-holder-ready'));
}
