// background.js - Listens for download requests and processes them

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'DOWNLOAD_MEDIA') {
    const { url, filename } = request;
    
    chrome.downloads.download({
      url: url,
      filename: filename || undefined,
      saveAs: false
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, downloadId: downloadId });
      }
    });
    
    return true; // Keep message channel open for async response
  }
});
