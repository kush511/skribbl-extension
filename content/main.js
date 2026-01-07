/**
 * Main Entry Point - Orchestrates all modules for Skribbl Auto-Draw
 */

(function () {
    'use strict';

    // Main application state
    const app = {
        canvas: null,
        drawingEngine: null,
        wordDetector: null,
        ui: null,
        settings: {
            enabled: true,
            speedMultiplier: 1.0,
            humanizationLevel: 0.5,
            autoDrawOnWord: true
        },
        isDrawing: false,
        currentWord: null
    };

    /**
     * Initialize all modules
     */
    function init() {
        console.log('[Skribbl Auto-Draw] Initializing...');

        // Wait for page to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', onReady);
        } else {
            onReady();
        }
    }

    /**
     * Called when DOM is ready
     */
    function onReady() {
        // Small delay to ensure skribbl.io has initialized
        setTimeout(() => {
            initModules();
            loadSettings();
            bindEvents();
            console.log('[Skribbl Auto-Draw] Ready!');
        }, 1000);
    }

    /**
     * Initialize all modules
     */
    function initModules() {
        // Canvas Controller
        app.canvas = new window.CanvasController();
        const canvasReady = app.canvas.init();

        if (!canvasReady) {
            console.warn('[Skribbl Auto-Draw] Canvas not found, will retry...');
            // Retry finding canvas
            const retryInterval = setInterval(() => {
                if (app.canvas.init()) {
                    clearInterval(retryInterval);
                    console.log('[Skribbl Auto-Draw] Canvas found on retry');
                }
            }, 2000);
        }

        // Drawing Engine
        app.drawingEngine = new window.DrawingEngine(app.canvas);

        // Word Detector
        app.wordDetector = new window.WordDetector();
        app.wordDetector.setCallbacks({
            onWordDetected: onWordDetected,
            onDrawerStatusChanged: onDrawerStatusChanged,
            onRoundEnd: onRoundEnd
        });
        app.wordDetector.init();

        // UI Controller
        app.ui = new window.UIController();
        app.ui.setCallbacks({
            onSettingsChange: onSettingsChange,
            onManualDraw: onManualDraw,
            onAbort: onAbort
        });
        app.ui.init();

        // Ensure settings are applied to UI immediately
        app.ui.updateSettings(app.settings);
        app.ui.setStatus('Ready', 'idle');

        // Update UI with word count
        const wordCount = window.WordDrawings ? window.WordDrawings.size : 0;
        app.ui.setDrawingCount(wordCount);
    }

    /**
     * Load settings from storage
     */
    function loadSettings() {
        if (chrome?.storage?.sync) {
            chrome.storage.sync.get({
                enabled: true,
                speedMultiplier: 1.0,
                humanizationLevel: 0.5,
                autoDrawOnWord: true
            }, (settings) => {
                if (settings) {
                    app.settings = { ...app.settings, ...settings };
                    app.ui.updateSettings(app.settings);
                    app.drawingEngine.updateSettings({
                        speedMultiplier: app.settings.speedMultiplier,
                        humanizationLevel: app.settings.humanizationLevel
                    });
                    console.log('[Skribbl Auto-Draw] Settings loaded:', app.settings);
                }
            });
        } else {
            console.log('[Skribbl Auto-Draw] No chrome storage, using defaults');
        }
    }

    /**
     * Save settings to storage
     */
    function saveSettings() {
        if (chrome?.storage?.sync) {
            chrome.storage.sync.set(app.settings);
        }
    }

    /**
     * Bind message events from background/popup
     */
    function bindEvents() {
        if (chrome?.runtime?.onMessage) {
            chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
                if (message.type === 'settingsUpdated') {
                    app.settings = { ...app.settings, ...message.settings };
                    app.ui.updateSettings(app.settings);
                    app.drawingEngine.updateSettings({
                        speedMultiplier: app.settings.speedMultiplier,
                        humanizationLevel: app.settings.humanizationLevel
                    });
                }

                if (message.type === 'triggerDraw') {
                    onManualDraw();
                }

                if (message.type === 'getStatus') {
                    sendResponse({
                        isDrawing: app.isDrawing,
                        currentWord: app.currentWord,
                        isDrawer: app.wordDetector.isCurrentlyDrawer()
                    });
                    return true;
                }
            });
        }
    }

    /**
     * Called when a word is detected
     * @param {string} word
     */
    function onWordDetected(word) {
        console.log('[Skribbl Auto-Draw] Word detected:', word);
        app.currentWord = word;
        app.ui.setWord(word);

        // Check if we have a drawing for this word
        const hasDrawing = window.WordDrawings?.has(word.toLowerCase());

        if (hasDrawing) {
            app.ui.setStatus('Ready to draw', 'idle');
        } else {
            app.ui.setStatus('No drawing (will fallback)', 'idle');
        }

        // Auto-draw if enabled
        if (app.settings.enabled && app.settings.autoDrawOnWord && !app.isDrawing) {
            // Small delay before auto-drawing
            setTimeout(() => {
                if (app.currentWord === word && !app.isDrawing) {
                    drawWord(word);
                }
            }, 500);
        }
    }

    /**
     * Called when drawer status changes
     * @param {boolean} isDrawer
     */
    function onDrawerStatusChanged(isDrawer) {
        if (isDrawer) {
            app.ui.setStatus('You are drawing!', 'idle');
        } else {
            app.ui.setStatus('Waiting for turn...', 'idle');
            app.ui.setWord('-');
            app.currentWord = null;
        }
    }

    /**
     * Called when round ends
     */
    function onRoundEnd() {
        app.currentWord = null;
        app.ui.setWord('-');
        app.ui.setStatus('Round ended', 'idle');
    }

    /**
     * Called when settings change in UI
     * @param {object} settings
     */
    function onSettingsChange(settings) {
        app.settings = { ...app.settings, ...settings };
        saveSettings();

        app.drawingEngine.updateSettings({
            speedMultiplier: settings.speedMultiplier,
            humanizationLevel: settings.humanizationLevel
        });
    }

    /**
     * Manual draw trigger
     */
    function onManualDraw() {
        if (app.isDrawing) return;

        // Try to get word from detector or use current
        const word = app.wordDetector.getWord() || app.currentWord;

        if (!word) {
            app.ui.setStatus('No word to draw', 'error');
            return;
        }

        drawWord(word);
    }

    /**
     * Abort current drawing
     */
    function onAbort() {
        if (app.isDrawing) {
            app.drawingEngine.abort();
            app.isDrawing = false;
            app.ui.setDrawing(false);
            app.ui.setStatus('Aborted', 'idle');
        }
    }

    /**
     * Draw a word
     * @param {string} word
     */
    async function drawWord(word) {
        if (!app.settings.enabled) {
            app.ui.setStatus('Disabled', 'idle');
            return;
        }

        if (app.isDrawing) {
            console.log('[Skribbl Auto-Draw] Already drawing');
            return;
        }

        if (!app.canvas.canvas) {
            // Try to re-init canvas
            app.canvas.init();
            if (!app.canvas.canvas) {
                app.ui.setStatus('Canvas not found', 'error');
                return;
            }
        }

        app.isDrawing = true;
        app.ui.setDrawing(true);
        app.ui.setStatus('Drawing: ' + word, 'drawing');

        try {
            const success = await app.drawingEngine.drawWord(word);

            if (success) {
                app.ui.setStatus('Done: ' + word, 'success');
            } else {
                app.ui.setStatus('Aborted', 'idle');
            }
        } catch (error) {
            console.error('[Skribbl Auto-Draw] Drawing error:', error);
            app.ui.setStatus('Error: ' + error.message, 'error');
        } finally {
            app.isDrawing = false;
            app.ui.setDrawing(false);
        }
    }

    // Expose for debugging and manual control
    window.SkribblAutoDraw = {
        app,

        // Draw any word manually (bypasses word detection)
        draw: async (word) => {
            if (!word || typeof word !== 'string') {
                console.error('[Skribbl Auto-Draw] Usage: SkribblAutoDraw.draw("wordname")');
                return 'Please provide a word to draw';
            }
            console.log('[Skribbl Auto-Draw] Manual draw requested for:', word);
            app.currentWord = word;
            app.ui.setWord(word);
            await drawWord(word);
            return 'Drawing complete';
        },

        // Get current word
        getWord: () => app.wordDetector.getWord() || app.currentWord,

        // Get full status
        getStatus: () => ({
            isDrawing: app.isDrawing,
            isDrawer: app.wordDetector.isCurrentlyDrawer(),
            word: app.currentWord,
            detectedWord: app.wordDetector.getWord(),
            settings: app.settings,
            canvasFound: !!app.canvas.canvas
        }),

        // Test canvas - draws a diagonal line
        testCanvas: async () => {
            console.log('[Skribbl Auto-Draw] Testing canvas...');
            app.canvas.init();
            if (!app.canvas.canvas) {
                return 'Canvas not found! Make sure you are on skribbl.io and in a game.';
            }
            await app.canvas.testDraw();
            return 'Test draw complete - you should see a diagonal line on the canvas';
        },

        // Reinitialize (useful after page changes)
        reinit: () => {
            app.canvas.init();
            app.wordDetector.refresh();
            return {
                canvasFound: !!app.canvas.canvas,
                isDrawer: app.wordDetector.isCurrentlyDrawer()
            };
        },

        // Debug info
        debug: () => {
            const canvasInfo = app.canvas.canvas ? {
                found: true,
                dimensions: app.canvas.getDimensions(),
                element: app.canvas.canvas.tagName + '#' + (app.canvas.canvas.id || 'no-id')
            } : { found: false };

            console.log('[Skribbl Auto-Draw] Debug Info:');
            console.log('  Canvas:', canvasInfo);
            console.log('  Current word:', app.currentWord);
            console.log('  Word from detector:', app.wordDetector.getWord());
            console.log('  Is drawer:', app.wordDetector.isCurrentlyDrawer());
            console.log('  Settings:', app.settings);
            console.log('  Available drawings:', window.WordDrawings ? window.WordDrawings.size : 0);

            return {
                canvas: canvasInfo,
                word: app.currentWord,
                detectedWord: app.wordDetector.getWord(),
                isDrawer: app.wordDetector.isCurrentlyDrawer(),
                settings: app.settings,
                drawingsCount: window.WordDrawings ? window.WordDrawings.size : 0
            };
        }
    };

    // Also expose quick draw function at window level for easy access
    window.skribblDraw = (word) => window.SkribblAutoDraw.draw(word);
    window.skribblTest = () => window.SkribblAutoDraw.testCanvas();
    window.skribblDebug = () => window.SkribblAutoDraw.debug();

    console.log('[Skribbl Auto-Draw] Extension loaded. Use these commands in console:');
    console.log('  skribblDraw("word") - Draw a specific word');
    console.log('  skribblTest() - Test canvas with a diagonal line');
    console.log('  skribblDebug() - Show debug info');

    // Start initialization
    init();
})();
