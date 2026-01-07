/**
 * Canvas Controller - Handles interaction with skribbl.io canvas
 * Simulates mouse events to trigger real drawing that syncs via WebSocket
 */

class CanvasController {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.isDrawing = false;
        this.currentColor = '#000000';
        this.brushSize = 8;
        this.lastX = 0;
        this.lastY = 0;
    }

    /**
     * Initialize the canvas controller by finding the canvas element
     * @returns {boolean} Whether initialization succeeded
     */
    init() {
        // Try multiple selectors to find the skribbl.io canvas
        const selectors = [
            '#canvasGame',
            'canvas#canvasGame',
            '.canvasGame',
            'canvas.canvasGame',
            '#game-canvas canvas',
            '.game-canvas canvas',
            '#gameCanvas',
            'canvas[width="800"]',
            'canvas[width="758"]',
            'canvas[style*="cursor"]',
            '.game-content canvas',
            '#game-board canvas',
            '#game canvas:not(.overlay)',
            'canvas:not([style*="display: none"])',
            'canvas'
        ];

        for (const selector of selectors) {
            try {
                const elements = document.querySelectorAll(selector);
                for (const el of elements) {
                    // Check if it's a visible canvas with reasonable dimensions
                    const rect = el.getBoundingClientRect();
                    if (rect.width > 200 && rect.height > 200 &&
                        el.style.display !== 'none' &&
                        el.style.visibility !== 'hidden') {
                        this.canvas = el;
                        console.log('[Skribbl Auto-Draw] Found canvas:', selector, this.canvas);
                        console.log('[Skribbl Auto-Draw] Canvas dimensions:', rect.width, 'x', rect.height);
                        return true;
                    }
                }
            } catch (e) {
                // Continue to next selector
            }
        }

        // Last resort: find the largest visible canvas
        const allCanvases = document.querySelectorAll('canvas');
        let largest = null;
        let maxArea = 0;

        for (const canvas of allCanvases) {
            const rect = canvas.getBoundingClientRect();
            const area = rect.width * rect.height;
            if (area > maxArea && area > 40000) { // At least 200x200
                maxArea = area;
                largest = canvas;
            }
        }

        if (largest) {
            this.canvas = largest;
            console.log('[Skribbl Auto-Draw] Found largest canvas:', largest);
            return true;
        }

        console.warn('[Skribbl Auto-Draw] Canvas not found! Available canvases:', allCanvases.length);
        return false;
    }

    /**
     * Get canvas dimensions
     * @returns {{width: number, height: number}}
     */
    getDimensions() {
        if (!this.canvas) {
            console.warn('[Skribbl Auto-Draw] getDimensions called but no canvas');
            return { width: 800, height: 600 };
        }
        const rect = this.canvas.getBoundingClientRect();
        return {
            width: rect.width || this.canvas.width || 800,
            height: rect.height || this.canvas.height || 600
        };
    }

    /**
     * Convert normalized coordinates (0-1) to canvas coordinates
     * @param {number} nx - Normalized X (0-1)
     * @param {number} ny - Normalized Y (0-1)
     * @returns {{x: number, y: number}}
     */
    normalizedToCanvas(nx, ny) {
        const { width, height } = this.getDimensions();
        return {
            x: nx * width,
            y: ny * height
        };
    }

    /**
     * Get canvas position relative to viewport
     * @returns {{left: number, top: number}}
     */
    getCanvasOffset() {
        if (!this.canvas) return { left: 0, top: 0 };
        const rect = this.canvas.getBoundingClientRect();
        return { left: rect.left + window.scrollX, top: rect.top + window.scrollY };
    }

    /**
     * Create a mouse event with proper coordinates
     * @param {string} type - Event type (mousedown, mousemove, mouseup)
     * @param {number} x - Canvas X coordinate
     * @param {number} y - Canvas Y coordinate  
     * @returns {MouseEvent}
     */
    createMouseEvent(type, x, y) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = rect.left + x;
        const clientY = rect.top + y;

        // Calculate offset relative to canvas
        const offsetX = x;
        const offsetY = y;

        const event = new MouseEvent(type, {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: clientX,
            clientY: clientY,
            screenX: window.screenX + clientX,
            screenY: window.screenY + clientY,
            offsetX: offsetX,
            offsetY: offsetY,
            button: 0,
            buttons: type === 'mouseup' ? 0 : 1,
            relatedTarget: null
        });

        // Add offset properties if they weren't set
        if (event.offsetX === undefined) {
            Object.defineProperty(event, 'offsetX', { value: offsetX });
            Object.defineProperty(event, 'offsetY', { value: offsetY });
        }

        return event;
    }

    /**
     * Create a pointer event (modern browsers prefer these)
     */
    createPointerEvent(type, x, y) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = rect.left + x;
        const clientY = rect.top + y;

        try {
            return new PointerEvent(type.replace('mouse', 'pointer'), {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX: clientX,
                clientY: clientY,
                pointerId: 1,
                pointerType: 'mouse',
                isPrimary: true,
                button: type === 'pointerup' ? 0 : 0,
                buttons: type === 'pointerup' ? 0 : 1,
                pressure: type === 'pointerup' ? 0 : 0.5
            });
        } catch (e) {
            return null;
        }
    }

    /**
     * Dispatch event to canvas (tries multiple event types)
     */
    dispatchToCanvas(type, x, y) {
        if (!this.canvas) {
            console.error('[Skribbl Auto-Draw] No canvas to dispatch event to!');
            return;
        }

        // Create and dispatch mouse event
        const mouseEvent = this.createMouseEvent(type, x, y);
        this.canvas.dispatchEvent(mouseEvent);

        // Also try pointer event
        const pointerEvent = this.createPointerEvent(type, x, y);
        if (pointerEvent) {
            this.canvas.dispatchEvent(pointerEvent);
        }
    }

    /**
     * Simulate mouse down at position
     * @param {number} x - Canvas X
     * @param {number} y - Canvas Y
     */
    mouseDown(x, y) {
        if (!this.canvas) {
            console.error('[Skribbl Auto-Draw] mouseDown: No canvas!');
            this.init(); // Try to reinitialize
            if (!this.canvas) return;
        }

        console.log('[Skribbl Auto-Draw] mouseDown at', x.toFixed(1), y.toFixed(1));
        this.lastX = x;
        this.lastY = y;
        this.isDrawing = true;
        this.dispatchToCanvas('mousedown', x, y);
    }

    /**
     * Simulate mouse move to position
     * @param {number} x - Canvas X
     * @param {number} y - Canvas Y
     */
    mouseMove(x, y) {
        if (!this.canvas || !this.isDrawing) return;

        this.lastX = x;
        this.lastY = y;
        this.dispatchToCanvas('mousemove', x, y);
    }

    /**
     * Simulate mouse up at position
     * @param {number} x - Canvas X
     * @param {number} y - Canvas Y
     */
    mouseUp(x, y) {
        if (!this.canvas) return;

        console.log('[Skribbl Auto-Draw] mouseUp at', x.toFixed(1), y.toFixed(1));
        this.isDrawing = false;
        this.dispatchToCanvas('mouseup', x, y);
    }

    /**
     * Draw a complete stroke (series of points)
     * @param {Array<{x: number, y: number}>} points - Path points in canvas coords
     * @param {number} delay - Delay between points in ms
     * @returns {Promise}
     */
    async drawStroke(points, delay = 10) {
        if (!points || points.length === 0) return;

        console.log('[Skribbl Auto-Draw] Drawing stroke with', points.length, 'points');

        // Start stroke
        this.mouseDown(points[0].x, points[0].y);

        // Draw through all points
        for (let i = 1; i < points.length; i++) {
            await this.sleep(delay);
            this.mouseMove(points[i].x, points[i].y);
        }

        // End stroke
        const lastPoint = points[points.length - 1];
        await this.sleep(delay);
        this.mouseUp(lastPoint.x, lastPoint.y);
    }

    /**
     * Test drawing - draws a simple line to verify canvas works
     */
    async testDraw() {
        console.log('[Skribbl Auto-Draw] Running test draw...');

        if (!this.canvas) {
            console.error('[Skribbl Auto-Draw] Cannot test - no canvas');
            this.init();
            if (!this.canvas) return false;
        }

        const dims = this.getDimensions();
        console.log('[Skribbl Auto-Draw] Test draw on canvas:', dims.width, 'x', dims.height);

        // Draw a simple diagonal line
        const startX = dims.width * 0.2;
        const startY = dims.height * 0.2;
        const endX = dims.width * 0.8;
        const endY = dims.height * 0.8;

        this.mouseDown(startX, startY);

        for (let i = 0; i <= 10; i++) {
            await this.sleep(20);
            const t = i / 10;
            const x = startX + (endX - startX) * t;
            const y = startY + (endY - startY) * t;
            this.mouseMove(x, y);
        }

        await this.sleep(20);
        this.mouseUp(endX, endY);

        console.log('[Skribbl Auto-Draw] Test draw complete');
        return true;
    }

    /**
     * Select a color from the palette
     * @param {string} color - Hex color code
     */
    selectColor(color) {
        this.currentColor = color;

        // Try to find and click the color button in skribbl.io's palette
        const colorSelectors = [
            `.colors [style*="background"][style*="${color}"]`,
            `.colors [style*="background-color"][style*="${color}"]`,
            `.color[style*="${color}"]`,
            `.colorItem[style*="${color}"]`,
            `[data-color="${color}"]`,
            `.colors .color`
        ];

        for (const selector of colorSelectors) {
            const btn = document.querySelector(selector);
            if (btn) {
                btn.click();
                console.log('[Skribbl Auto-Draw] Selected color:', color);
                return true;
            }
        }

        // Fallback: try to find color by index in standard palette
        const colorIndex = this.getColorIndex(color);
        const palette = document.querySelector('.colors');
        if (palette) {
            const buttons = palette.querySelectorAll('.color, [class*="color"]');
            if (buttons[colorIndex]) {
                buttons[colorIndex].click();
                console.log('[Skribbl Auto-Draw] Selected color by index:', colorIndex);
                return true;
            }
        }

        console.warn('[Skribbl Auto-Draw] Could not select color:', color);
        return false;
    }

    /**
     * Get color index in skribbl palette
     * @param {string} hexColor
     * @returns {number}
     */
    getColorIndex(hexColor) {
        const skribblColors = [
            '#FFFFFF', '#C1C1C1', '#EF130B', '#FF7100', '#FFE400', '#00CC00',
            '#00B2FF', '#231FD3', '#A300BA', '#D37CAA', '#A0522D', '#000000',
            '#505050', '#740B07', '#C23800', '#E8A200', '#005510', '#00569E',
            '#0E0865', '#550069', '#A75574', '#63300D'
        ];

        const normalized = hexColor.toUpperCase();
        const index = skribblColors.findIndex(c => c.toUpperCase() === normalized);
        return index >= 0 ? index : 11; // Default to black
    }

    /**
     * Select brush size
     * @param {number} size - Brush size (1-4 typically for skribbl)
     */
    selectBrushSize(size) {
        this.brushSize = size;

        const sizeSelectors = [
            `.brushSize[data-size="${size}"]`,
            `.brush-size[data-size="${size}"]`,
            `.size-${size}`,
            `.brushSize`,
            `.brush-size`
        ];

        for (const selector of sizeSelectors) {
            const btn = document.querySelector(selector);
            if (btn) {
                btn.click();
                console.log('[Skribbl Auto-Draw] Selected brush size:', size);
                return true;
            }
        }

        return false;
    }

    /**
     * Clear the canvas (click trash/clear button)
     */
    clearCanvas() {
        const clearSelectors = [
            '.clear',
            '.trash',
            '[data-action="clear"]',
            '.tool-clear',
            '#clearCanvas',
            '[title*="Clear"]',
            '[title*="clear"]'
        ];

        for (const selector of clearSelectors) {
            const btn = document.querySelector(selector);
            if (btn) {
                btn.click();
                console.log('[Skribbl Auto-Draw] Canvas cleared');
                return true;
            }
        }

        console.warn('[Skribbl Auto-Draw] Could not find clear button');
        return false;
    }

    /**
     * Utility sleep function
     * @param {number} ms
     * @returns {Promise}
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for use in other modules
window.CanvasController = CanvasController;

// Also expose a test function for debugging
window.testSkribblDraw = async function () {
    const controller = new CanvasController();
    if (controller.init()) {
        await controller.testDraw();
        return 'Test draw complete - check canvas for diagonal line';
    }
    return 'Failed to find canvas';
};
