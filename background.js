/**
 * Skribbl Auto-Draw - Background Service Worker
 * Handles extension lifecycle and message passing
 */

// Extension installed/updated
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Skribbl Auto-Draw] Extension installed:', details.reason);
  
  // Set default settings
  chrome.storage.sync.set({
    enabled: true,
    speedMultiplier: 1.0,
    humanizationLevel: 0.5,
    autoDrawOnWord: true
  });
});

// Handle messages from content script or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'getSettings') {
    chrome.storage.sync.get(null, (settings) => {
      sendResponse(settings);
    });
    return true; // Keep channel open for async response
  }
  
  if (message.type === 'updateSettings') {
    chrome.storage.sync.set(message.settings, () => {
      // Notify all tabs about settings change
      chrome.tabs.query({ url: 'https://skribbl.io/*' }, (tabs) => {
        tabs.forEach(tab => {
          chrome.tabs.sendMessage(tab.id, { 
            type: 'settingsUpdated', 
            settings: message.settings 
          });
        });
      });
      sendResponse({ success: true });
    });
    return true;
  }
});
