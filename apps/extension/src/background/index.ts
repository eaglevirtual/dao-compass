export type {};

chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});
