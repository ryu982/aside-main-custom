importScripts('common.js');

// 새 탭을 열면 바로가기 팝업을 자동으로 띄움
chrome.tabs.onCreated.addListener(async ({ id }) => {
  let error;
  // 탭과 창이 활성화되기까지 잠깐 걸릴 수 있어 1초까지 확인
  for (let i = 0; i < 20; i++) {
    const tab = await chrome.tabs.get(id).catch(() => null);
    const url = tab?.pendingUrl || tab?.url;
    if (!tab || (url && !isNewTab(url))) return; // 이미 닫혔거나 다른 주소로 연 탭
    if (url && tab.active && (await chrome.windows.get(tab.windowId)).focused) {
      try {
        await chrome.action.openPopup({ windowId: tab.windowId });
        return;
      } catch (e) { error = e; }
    }
    await new Promise((r) => setTimeout(r, 50));
  }
  if (error) console.warn('바로가기 팝업을 자동으로 열지 못함:', error.message);
});
