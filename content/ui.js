/**
 * UI Controller - Floating in-page control panel for the extension
 */

class UIController {
    constructor() {
        this.container = null;
        this.isMinimized = false;
        this.settings = {
            enabled: true,
            speedMultiplier: 1.0,
            humanizationLevel: 0.5,
            autoDrawOnWord: true
        };
        this.callbacks = {
            onSettingsChange: null,
            onManualDraw: null,
            onAbort: null
        };
    }

    /**
     * Set callback handlers
     * @param {object} callbacks
     */
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    /**
     * Update settings from storage
     * @param {object} settings
     */
    updateSettings(settings) {
        this.settings = { ...this.settings, ...settings };
        this.updateUI();
    }

    /**
     * Initialize and create the UI
     */
    init() {
        this.createUI();
        this.attachEventListeners();
        console.log('[Skribbl Auto-Draw] UI initialized');
    }

    /**
     * Create the floating UI panel
     */
    createUI() {
        // Remove existing if any
        const existing = document.getElementById('skribbl-autodraw-ui');
        if (existing) existing.remove();

        this.container = document.createElement('div');
        this.container.id = 'skribbl-autodraw-ui';
        this.container.innerHTML = `
      <div class="sad-header">
        <span class="sad-title">✏️ Auto-Draw</span>
        <button class="sad-minimize" title="Minimize">−</button>
      </div>
      <div class="sad-content">
        <div class="sad-status">
          <span class="sad-status-label">Status:</span>
          <span class="sad-status-value" id="sad-status">Ready</span>
        </div>
        <div class="sad-word">
          <span class="sad-word-label">Word:</span>
          <span class="sad-word-value" id="sad-word">-</span>
        </div>
        <div class="sad-manual-input">
          <input type="text" id="sad-word-input" placeholder="Type word manually..." />
        </div>
        <div class="sad-controls">
          <div class="sad-control-row">
            <label>
              <input type="checkbox" id="sad-enabled" checked>
              Enabled
            </label>
          </div>
          <div class="sad-control-row">
            <label>
              <input type="checkbox" id="sad-auto" checked>
              Auto-draw on word
            </label>
          </div>
          <div class="sad-control-row">
            <label>Speed: <span id="sad-speed-value">1.0x</span></label>
            <input type="range" id="sad-speed" min="0.2" max="3" step="0.1" value="1">
          </div>
          <div class="sad-control-row">
            <label>Human-ness: <span id="sad-human-value">50%</span></label>
            <input type="range" id="sad-human" min="0" max="1" step="0.1" value="0.5">
          </div>
        </div>
        <div class="sad-buttons">
          <button class="sad-btn sad-btn-draw" id="sad-draw">Draw Now</button>
          <button class="sad-btn sad-btn-stop" id="sad-stop">Stop</button>
        </div>
        <div class="sad-buttons">
          <button class="sad-btn sad-btn-test" id="sad-test">Test Canvas</button>
        </div>
        <div class="sad-image-section">
          <div class="sad-section-label">📷 Draw from Image:</div>
          <div class="sad-buttons">
            <button class="sad-btn sad-btn-paste" id="sad-paste-img">Paste Image</button>
            <label class="sad-btn sad-btn-upload">
              Upload
              <input type="file" id="sad-upload-img" accept="image/*" hidden>
            </label>
          </div>
          <div class="sad-image-preview" id="sad-preview" style="display:none;">
            <img id="sad-preview-img" src="" alt="Preview">
            <button class="sad-btn sad-btn-trace" id="sad-trace">Draw This!</button>
          </div>
        </div>
        <div class="sad-footer">
          <span class="sad-drawing-count" id="sad-count">70+ words ready</span>
        </div>
      </div>
    `;

        document.body.appendChild(this.container);
    }

    /**
     * Attach event listeners to UI elements
     */
    attachEventListeners() {
        // Minimize button
        const minimizeBtn = this.container.querySelector('.sad-minimize');
        minimizeBtn.addEventListener('click', () => this.toggleMinimize());

        // Enable toggle
        const enabledCb = this.container.querySelector('#sad-enabled');
        enabledCb.addEventListener('change', (e) => {
            this.settings.enabled = e.target.checked;
            this.notifySettingsChange();
        });

        // Auto-draw toggle
        const autoCb = this.container.querySelector('#sad-auto');
        autoCb.addEventListener('change', (e) => {
            this.settings.autoDrawOnWord = e.target.checked;
            this.notifySettingsChange();
        });

        // Speed slider
        const speedSlider = this.container.querySelector('#sad-speed');
        speedSlider.addEventListener('input', (e) => {
            this.settings.speedMultiplier = parseFloat(e.target.value);
            this.container.querySelector('#sad-speed-value').textContent =
                this.settings.speedMultiplier.toFixed(1) + 'x';
            this.notifySettingsChange();
        });

        // Humanization slider
        const humanSlider = this.container.querySelector('#sad-human');
        humanSlider.addEventListener('input', (e) => {
            this.settings.humanizationLevel = parseFloat(e.target.value);
            this.container.querySelector('#sad-human-value').textContent =
                Math.round(this.settings.humanizationLevel * 100) + '%';
            this.notifySettingsChange();
        });

        // Manual word input
        const wordInput = this.container.querySelector('#sad-word-input');
        wordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const word = wordInput.value.trim();
                if (word) {
                    this.setWord(word);
                    if (this.callbacks.onManualWordDraw) {
                        this.callbacks.onManualWordDraw(word);
                    } else if (window.skribblDraw) {
                        window.skribblDraw(word);
                    }
                    wordInput.value = '';
                }
            }
        });

        // Draw button
        const drawBtn = this.container.querySelector('#sad-draw');
        drawBtn.addEventListener('click', () => {
            // First check if there's a manual word input
            const wordInput = this.container.querySelector('#sad-word-input');
            const manualWord = wordInput?.value?.trim();

            if (manualWord) {
                this.setWord(manualWord);
                if (this.callbacks.onManualWordDraw) {
                    this.callbacks.onManualWordDraw(manualWord);
                } else if (window.skribblDraw) {
                    window.skribblDraw(manualWord);
                }
                wordInput.value = '';
            } else if (this.callbacks.onManualDraw) {
                this.callbacks.onManualDraw();
            }
        });

        // Stop button
        const stopBtn = this.container.querySelector('#sad-stop');
        stopBtn.addEventListener('click', () => {
            if (this.callbacks.onAbort) {
                this.callbacks.onAbort();
            }
        });

        // Test canvas button
        const testBtn = this.container.querySelector('#sad-test');
        if (testBtn) {
            testBtn.addEventListener('click', async () => {
                this.setStatus('Testing...', 'drawing');
                if (window.skribblTest) {
                    const result = await window.skribblTest();
                    this.setStatus(result.includes('complete') ? 'Test done!' : 'Test failed',
                        result.includes('complete') ? 'success' : 'error');
                } else {
                    this.setStatus('Test not available', 'error');
                }
            });
        }

        // Image paste button
        const pasteBtn = this.container.querySelector('#sad-paste-img');
        if (pasteBtn) {
            pasteBtn.addEventListener('click', async () => {
                try {
                    this.setStatus('Reading clipboard...', 'drawing');
                    const tracer = new window.ImageTracer();
                    const dataUrl = await tracer.loadFromClipboard();
                    this.showImagePreview(dataUrl);
                    this.setStatus('Image loaded!', 'success');
                } catch (error) {
                    console.error('Paste error:', error);
                    this.setStatus('Paste failed - copy image first', 'error');
                }
            });
        }

        // Image upload
        const uploadInput = this.container.querySelector('#sad-upload-img');
        if (uploadInput) {
            uploadInput.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (file) {
                    try {
                        this.setStatus('Loading image...', 'drawing');
                        const tracer = new window.ImageTracer();
                        const dataUrl = await tracer.loadFromFile(file);
                        this.showImagePreview(dataUrl);
                        this.setStatus('Image loaded!', 'success');
                    } catch (error) {
                        console.error('Upload error:', error);
                        this.setStatus('Upload failed', 'error');
                    }
                }
            });
        }

        // Trace/Draw image button
        const traceBtn = this.container.querySelector('#sad-trace');
        if (traceBtn) {
            traceBtn.addEventListener('click', async () => {
                const previewImg = this.container.querySelector('#sad-preview-img');
                if (previewImg && previewImg.src) {
                    try {
                        this.setStatus('Tracing image...', 'drawing');
                        const tracer = new window.ImageTracer();
                        const drawing = await tracer.imageToStrokes(previewImg.src, {
                            targetWidth: 150,
                            targetHeight: 150,
                            threshold: 80,
                            minStrokeLength: 3
                        });

                        // Draw the traced image
                        if (window.SkribblAutoDraw && window.SkribblAutoDraw.app) {
                            const engine = window.SkribblAutoDraw.app.drawingEngine;
                            await engine.executeDrawing(drawing);
                            this.setStatus('Drawing complete!', 'success');
                        } else {
                            this.setStatus('Engine not ready', 'error');
                        }

                        // Hide preview
                        this.hideImagePreview();
                    } catch (error) {
                        console.error('Trace error:', error);
                        this.setStatus('Trace failed: ' + error.message, 'error');
                    }
                }
            });
        }

        // Make draggable
        this.makeDraggable();
    }

    /**
     * Show image preview
     * @param {string} dataUrl
     */
    showImagePreview(dataUrl) {
        const preview = this.container.querySelector('#sad-preview');
        const img = this.container.querySelector('#sad-preview-img');
        if (preview && img) {
            img.src = dataUrl;
            preview.style.display = 'block';
        }
    }

    /**
     * Hide image preview
     */
    hideImagePreview() {
        const preview = this.container.querySelector('#sad-preview');
        if (preview) {
            preview.style.display = 'none';
        }
    }

    /**
     * Make the UI panel draggable
     */
    makeDraggable() {
        const header = this.container.querySelector('.sad-header');
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        header.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('sad-minimize')) return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            const rect = this.container.getBoundingClientRect();
            startLeft = rect.left;
            startTop = rect.top;
            header.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            this.container.style.left = (startLeft + deltaX) + 'px';
            this.container.style.top = (startTop + deltaY) + 'px';
            this.container.style.right = 'auto';
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            header.style.cursor = 'grab';
        });
    }

    /**
     * Toggle minimize state
     */
    toggleMinimize() {
        this.isMinimized = !this.isMinimized;
        const content = this.container.querySelector('.sad-content');
        const btn = this.container.querySelector('.sad-minimize');

        if (this.isMinimized) {
            content.style.display = 'none';
            btn.textContent = '+';
        } else {
            content.style.display = 'block';
            btn.textContent = '−';
        }
    }

    /**
     * Update UI to reflect current settings
     */
    updateUI() {
        if (!this.container) return;

        const enabledCb = this.container.querySelector('#sad-enabled');
        const autoCb = this.container.querySelector('#sad-auto');
        const speedSlider = this.container.querySelector('#sad-speed');
        const humanSlider = this.container.querySelector('#sad-human');

        if (enabledCb) enabledCb.checked = this.settings.enabled;
        if (autoCb) autoCb.checked = this.settings.autoDrawOnWord;
        if (speedSlider) {
            speedSlider.value = this.settings.speedMultiplier;
            this.container.querySelector('#sad-speed-value').textContent =
                this.settings.speedMultiplier.toFixed(1) + 'x';
        }
        if (humanSlider) {
            humanSlider.value = this.settings.humanizationLevel;
            this.container.querySelector('#sad-human-value').textContent =
                Math.round(this.settings.humanizationLevel * 100) + '%';
        }
    }

    /**
     * Update status display
     * @param {string} status
     * @param {string} type - 'idle', 'drawing', 'success', 'error'
     */
    setStatus(status, type = 'idle') {
        const statusEl = this.container?.querySelector('#sad-status');
        if (statusEl) {
            statusEl.textContent = status;
            statusEl.className = 'sad-status-value sad-status-' + type;
        }
    }

    /**
     * Update word display
     * @param {string} word
     */
    setWord(word) {
        const wordEl = this.container?.querySelector('#sad-word');
        if (wordEl) {
            wordEl.textContent = word || '-';
        }
    }

    /**
     * Update drawing count
     * @param {number} count
     */
    setDrawingCount(count) {
        const countEl = this.container?.querySelector('#sad-count');
        if (countEl) {
            countEl.textContent = `${count} words ready`;
        }
    }

    /**
     * Show drawing progress
     * @param {boolean} isDrawing
     */
    setDrawing(isDrawing) {
        if (!this.container) return;

        const drawBtn = this.container.querySelector('#sad-draw');
        const stopBtn = this.container.querySelector('#sad-stop');

        if (isDrawing) {
            drawBtn.disabled = true;
            stopBtn.disabled = false;
            this.setStatus('Drawing...', 'drawing');
        } else {
            drawBtn.disabled = false;
            stopBtn.disabled = true;
        }
    }

    /**
     * Notify about settings changes
     */
    notifySettingsChange() {
        if (this.callbacks.onSettingsChange) {
            this.callbacks.onSettingsChange(this.settings);
        }
    }

    /**
     * Remove the UI
     */
    destroy() {
        if (this.container) {
            this.container.remove();
            this.container = null;
        }
    }
}

// Export for use in other modules
window.UIController = UIController;
