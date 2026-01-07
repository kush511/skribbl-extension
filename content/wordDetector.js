/**
 * Word Detector - Monitors skribbl.io DOM for current word when player is drawing
 * Uses MutationObserver and DOM inspection to detect game state
 */

class WordDetector {
    constructor() {
        this.currentWord = null;
        this.isDrawer = false;
        this.observer = null;
        this.callbacks = {
            onWordDetected: null,
            onDrawerStatusChanged: null,
            onRoundEnd: null
        };

        // Possible selectors for the word element (skribbl.io structure)
        this.wordSelectors = [
            '.word',
            '#currentWord',
            '.currentWord',
            '[data-word]',
            '.game-word',
            '.drawing-word',
            '.word-display'
        ];

        // Possible selectors for hints (underscores when guessing)
        this.hintSelectors = [
            '.hints',
            '.word-hint',
            '#wordHint'
        ];
    }

    /**
     * Initialize the detector and start observing
     */
    init() {
        console.log('[Skribbl Auto-Draw] Word detector initializing...');
        this.startObserver();
        this.checkInitialState();
        this.hookGameVariables();
    }

    /**
     * Set callback handlers
     * @param {object} callbacks
     */
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    /**
     * Start MutationObserver to watch for DOM changes
     */
    startObserver() {
        // Watch the entire document for changes
        this.observer = new MutationObserver((mutations) => {
            this.handleMutations(mutations);
        });

        this.observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['class', 'style', 'data-word']
        });

        console.log('[Skribbl Auto-Draw] Observer started');
    }

    /**
     * Handle DOM mutations
     * @param {MutationRecord[]} mutations
     */
    handleMutations(mutations) {
        for (const mutation of mutations) {
            // Check if word element was added or changed
            if (mutation.type === 'childList' || mutation.type === 'characterData') {
                this.checkForWord();
            }

            // Check for class changes that might indicate drawer status
            if (mutation.type === 'attributes') {
                this.checkDrawerStatus();
            }
        }
    }

    /**
     * Check for word in DOM
     */
    checkForWord() {
        const word = this.findWord();

        if (word && word !== this.currentWord && this.isDrawer) {
            this.currentWord = word;
            console.log('[Skribbl Auto-Draw] Word detected:', word);

            if (this.callbacks.onWordDetected) {
                this.callbacks.onWordDetected(word);
            }
        }
    }

    /**
     * Find the current word from DOM
     * @returns {string|null}
     */
    findWord() {
        // Try each selector
        for (const selector of this.wordSelectors) {
            const element = document.querySelector(selector);
            if (element) {
                const text = element.textContent.trim();
                // Word should be actual text, not underscores (hints)
                if (text && !text.match(/^[_\s]+$/) && text.length > 0) {
                    return text;
                }
            }
        }

        // Try data attribute
        const dataWordEl = document.querySelector('[data-word]');
        if (dataWordEl) {
            const word = dataWordEl.dataset.word;
            if (word && word.length > 0) {
                return word;
            }
        }

        // Look for word choice buttons (when choosing which word to draw)
        const wordButtons = document.querySelectorAll('.word-choice, .wordChoice, [data-word-choice]');
        if (wordButtons.length > 0) {
            // Return the first visible word option
            for (const btn of wordButtons) {
                const text = btn.textContent.trim();
                if (text && text.length > 0) {
                    return text;
                }
            }
        }

        return null;
    }

    /**
     * Check if current player is the drawer
     */
    checkDrawerStatus() {
        const wasDrawer = this.isDrawer;
        this.isDrawer = this.detectIfDrawer();

        if (wasDrawer !== this.isDrawer) {
            console.log('[Skribbl Auto-Draw] Drawer status changed:', this.isDrawer);

            if (this.callbacks.onDrawerStatusChanged) {
                this.callbacks.onDrawerStatusChanged(this.isDrawer);
            }

            // If we just became the drawer, check for word
            if (this.isDrawer) {
                this.checkForWord();
            } else {
                this.currentWord = null;
            }
        }
    }

    /**
     * Detect if current player is the drawer
     * @returns {boolean}
     */
    detectIfDrawer() {
        // Method 1: Check for visible drawing tools
        const drawingTools = document.querySelector('.tools, .toolbar, .draw-tools, #drawingTools');
        if (drawingTools) {
            const style = window.getComputedStyle(drawingTools);
            if (style.display !== 'none' && style.visibility !== 'hidden') {
                return true;
            }
        }

        // Method 2: Check for word display (drawer sees actual word)
        for (const selector of this.wordSelectors) {
            const wordEl = document.querySelector(selector);
            if (wordEl) {
                const text = wordEl.textContent.trim();
                // If we see actual letters (not just underscores), we're the drawer
                if (text && !text.match(/^[_\s]+$/) && text.match(/[a-zA-Z]/)) {
                    return true;
                }
            }
        }

        // Method 3: Check for drawing class on player element
        const selfPlayer = document.querySelector('.player.drawing, .player.me.drawing, [data-self].drawing');
        if (selfPlayer) {
            return true;
        }

        // Method 4: Check for canvas interactivity
        const canvas = document.querySelector('canvas');
        if (canvas) {
            const style = window.getComputedStyle(canvas);
            if (style.pointerEvents !== 'none' && style.cursor !== 'not-allowed') {
                // Additional check: look for color palette visibility
                const colors = document.querySelector('.colors, .color-picker, .colorPalette');
                if (colors && window.getComputedStyle(colors).display !== 'none') {
                    return true;
                }
            }
        }

        // Method 5: Check for word choice overlay (choosing word to draw)
        const wordChoice = document.querySelector('.word-choices, .wordChoices, [data-word-choices]');
        if (wordChoice && window.getComputedStyle(wordChoice).display !== 'none') {
            return true;
        }

        return false;
    }

    /**
     * Check initial state when script loads
     */
    checkInitialState() {
        // Delay to let page fully render
        setTimeout(() => {
            this.checkDrawerStatus();
            if (this.isDrawer) {
                this.checkForWord();
            }
        }, 1000);
    }

    /**
     * Try to hook into game's JavaScript variables
     */
    hookGameVariables() {
        // Attempt to access window-level game state
        const checkGlobals = () => {
            // Common game variable names
            const possibleVars = ['Game', 'game', 'gameState', 'currentGame', 'skribbl'];

            for (const varName of possibleVars) {
                if (window[varName]) {
                    console.log(`[Skribbl Auto-Draw] Found game variable: ${varName}`);
                    this.watchGameVariable(window[varName]);
                    return true;
                }
            }
            return false;
        };

        // Try immediately and after delay
        if (!checkGlobals()) {
            setTimeout(checkGlobals, 2000);
            setTimeout(checkGlobals, 5000);
        }
    }

    /**
     * Watch a game variable for changes
     * @param {object} gameObj
     */
    watchGameVariable(gameObj) {
        // Try to find word property
        const wordProps = ['word', 'currentWord', 'secretWord', 'answer'];

        for (const prop of wordProps) {
            if (gameObj[prop] !== undefined) {
                // Set up a polling mechanism to check for changes
                setInterval(() => {
                    const word = gameObj[prop];
                    if (word && word !== this.currentWord && this.isDrawer) {
                        this.currentWord = word;
                        console.log('[Skribbl Auto-Draw] Word from game variable:', word);
                        if (this.callbacks.onWordDetected) {
                            this.callbacks.onWordDetected(word);
                        }
                    }
                }, 500);
                break;
            }
        }
    }

    /**
     * Get the current word
     * @returns {string|null}
     */
    getWord() {
        return this.currentWord;
    }

    /**
     * Check if we're currently the drawer
     * @returns {boolean}
     */
    isCurrentlyDrawer() {
        return this.isDrawer;
    }

    /**
     * Force refresh the state
     */
    refresh() {
        this.checkDrawerStatus();
        if (this.isDrawer) {
            this.checkForWord();
        }
    }

    /**
     * Stop observing
     */
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
        }
    }
}

// Export for use in other modules
window.WordDetector = WordDetector;
