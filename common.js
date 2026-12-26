// 팝업과 백그라운드가 함께 쓰는 새 탭 화면 판별
const isNewTab = (url = '') => /^chrome:\/\/newtab\/?$/.test(url) || /^chrome-extension:\/\/[a-p]{32}\/newtab\.html$/.test(url);
