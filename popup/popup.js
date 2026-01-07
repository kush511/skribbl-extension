/**
 * Popup Script - Handles popup UI interactions and settings sync
 */

document.addEventListener('DOMContentLoaded', () => {
    const elements = {
        enabled: document.getElementById('enabled'),
        autoDrawOnWord: document.getElementById('autoDrawOnWord'),
        speedMultiplier: document.getElementById('speedMultiplier'),
        humanizationLevel: document.getElementById('humanizationLevel'),
        speedValue: document.getElementById('speedValue'),
        humanValue: document.getElementById('humanValue'),
        triggerDraw: document.getElementById('triggerDraw'),
        status: document.getElementById('status'),
        wordCount: document.getElementById('wordCount')
    };

    // Load and display current settings
    loadSettings();

    // Bind event listeners
    elements.enabled.addEventListener('change', saveSettings);
    elements.autoDrawOnWord.addEventListener('change', saveSettings);

    elements.speedMultiplier.addEventListener('input', (e) => {
        elements.speedValue.textContent = parseFloat(e.target.value).toFixed(1) + 'x';
        saveSettings();
    });

    elements.humanizationLevel.addEventListener('input', (e) => {
        elements.humanValue.textContent = Math.round(parseFloat(e.target.value) * 100) + '%';
        saveSettings();
    });

    elements.triggerDraw.addEventListener('click', () => {
        triggerDraw();
    });

    /**
     * Load settings from storage
     */
    function loadSettings() {
        chrome.storage.sync.get({
            enabled: true,
            autoDrawOnWord: true,
            speedMultiplier: 1.0,
            humanizationLevel: 0.5
        }, (settings) => {
            elements.enabled.checked = settings.enabled;
            elements.autoDrawOnWord.checked = settings.autoDrawOnWord;
            elements.speedMultiplier.value = settings.speedMultiplier;
            elements.humanizationLevel.value = settings.humanizationLevel;
            elements.speedValue.textContent = settings.speedMultiplier.toFixed(1) + 'x';
            elements.humanValue.textContent = Math.round(settings.humanizationLevel * 100) + '%';
        });

        // Get status from active tab
        checkStatus();
    }

    /**
     * Save settings to storage
     */
    function saveSettings() {
        const settings = {
            enabled: elements.enabled.checked,
            autoDrawOnWord: elements.autoDrawOnWord.checked,
            speedMultiplier: parseFloat(elements.speedMultiplier.value),
            humanizationLevel: parseFloat(elements.humanizationLevel.value)
        };

        chrome.storage.sync.set(settings, () => {
            // Notify content script about changes
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0] && tabs[0].url.includes('skribbl.io')) {
                    chrome.tabs.sendMessage(tabs[0].id, {
                        type: 'settingsUpdated',
                        settings
                    });
                }
            });
        });
    }

    /**
     * Trigger drawing in active tab
     */
    function triggerDraw() {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].url.includes('skribbl.io')) {
                chrome.tabs.sendMessage(tabs[0].id, { type: 'triggerDraw' }, (response) => {
                    if (chrome.runtime.lastError) {
                        elements.status.textContent = 'Extension not active on page';
                        elements.status.className = 'status error';
                    }
                });
                elements.status.textContent = 'Drawing triggered!';
                elements.status.className = 'status success';
            } else {
                elements.status.textContent = 'Not on skribbl.io';
                elements.status.className = 'status error';
            }
        });
    }

    /**
     * Check status from content script
     */
    function checkStatus() {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].url && tabs[0].url.includes('skribbl.io')) {
                chrome.tabs.sendMessage(tabs[0].id, { type: 'getStatus' }, (response) => {
                    if (chrome.runtime.lastError) {
                        elements.status.textContent = 'Refresh the page';
                        elements.status.className = 'status error';
                        return;
                    }

                    if (response) {
                        if (response.isDrawing) {
                            elements.status.textContent = 'Drawing: ' + response.currentWord;
                            elements.status.className = 'status drawing';
                        } else if (response.isDrawer) {
                            elements.status.textContent = 'Ready to draw';
                            elements.status.className = 'status ready';
                        } else {
                            elements.status.textContent = 'Waiting for turn...';
                            elements.status.className = 'status';
                        }
                    }
                });
            } else {
                elements.status.textContent = 'Open skribbl.io to use';
                elements.status.className = 'status';
                elements.triggerDraw.disabled = true;
            }
        });
    }
});
