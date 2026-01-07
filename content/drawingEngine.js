/**
 * Drawing Engine - Humanized drawing with jitter, variable speed, and natural motion
 * Converts stroke data into realistic mouse movements
 */

class DrawingEngine {
    constructor(canvasController) {
        this.canvas = canvasController;
        this.isActive = false;
        this.aborted = false;

        // Configurable settings
        this.settings = {
            speedMultiplier: 1.0,      // 0.5 = slower, 2.0 = faster
            humanizationLevel: 0.5,    // 0 = perfect, 1 = very human (sloppy)
            basePointDelay: 8,         // Base delay between points (ms)
            strokePauseMin: 50,        // Min pause between strokes (ms)
            strokePauseMax: 200,       // Max pause between strokes (ms)
            jitterAmount: 3,           // Max pixel jitter
            curveSmoothing: 0.3,       // Bezier curve smoothing factor
        };
    }

    /**
     * Update engine settings
     * @param {object} newSettings
     */
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
    }

    /**
     * Abort current drawing operation
     */
    abort() {
        this.aborted = true;
    }

    /**
     * Draw a word using its stroke definition
     * @param {string} word - The word to draw
     * @returns {Promise<boolean>} Whether drawing completed
     */
    async drawWord(word) {
        const wordLower = word.toLowerCase().trim();

        // First, check if we have a predefined drawing
        let drawing = window.WordDrawings?.get(wordLower);

        if (!drawing) {
            console.log(`[Skribbl Auto-Draw] No predefined drawing for: ${word}, using dynamic generator`);

            // Use the dynamic generator to create a drawing
            if (window.DynamicDrawingGenerator) {
                const generator = new window.DynamicDrawingGenerator();
                drawing = generator.generateDrawing(word);
            } else {
                // Fallback if dynamic generator not loaded
                console.warn(`[Skribbl Auto-Draw] Dynamic generator not available, using basic text`);
                return await this.drawFallbackText(word);
            }
        }

        return await this.executeDrawing(drawing);
    }

    /**
     * Execute a complete drawing (array of strokes)
     * @param {object} drawing - Drawing definition with strokes array
     * @returns {Promise<boolean>}
     */
    async executeDrawing(drawing) {
        this.isActive = true;
        this.aborted = false;

        const { strokes, color = '#000000', brushSize = 2 } = drawing;

        // Select color and brush
        this.canvas.selectColor(color);
        this.canvas.selectBrushSize(brushSize);

        // Randomize stroke order slightly for humanization
        const orderedStrokes = this.maybeShuffleStrokes(strokes);

        // Draw each stroke
        for (let i = 0; i < orderedStrokes.length; i++) {
            if (this.aborted) {
                this.isActive = false;
                return false;
            }

            const stroke = orderedStrokes[i];

            // Handle color changes within drawing
            if (stroke.color) {
                this.canvas.selectColor(stroke.color);
            }
            if (stroke.brushSize) {
                this.canvas.selectBrushSize(stroke.brushSize);
            }

            // Convert and humanize stroke points
            const humanizedPoints = this.humanizeStroke(stroke.points);

            // Draw the stroke with variable timing
            await this.drawHumanizedStroke(humanizedPoints);

            // Pause between strokes
            const pauseTime = this.getRandomPause();
            await this.sleep(pauseTime);
        }

        // Occasional correction strokes for realism
        if (this.settings.humanizationLevel > 0.3 && Math.random() < 0.2) {
            await this.addCorrectionStrokes(orderedStrokes);
        }

        this.isActive = false;
        return true;
    }

    /**
     * Convert normalized stroke points to canvas coordinates with humanization
     * @param {Array<{x: number, y: number}>} points - Normalized points (0-1)
     * @returns {Array<{x: number, y: number}>} Canvas coordinates with jitter
     */
    humanizeStroke(points) {
        if (!points || points.length === 0) return [];

        const humanized = [];
        const dims = this.canvas.getDimensions();
        const jitter = this.settings.jitterAmount * this.settings.humanizationLevel;

        for (let i = 0; i < points.length; i++) {
            const point = points[i];

            // Convert to canvas coordinates
            let x = point.x * dims.width;
            let y = point.y * dims.height;

            // Add jitter (more at middle of stroke, less at endpoints)
            const edgeFactor = Math.min(i, points.length - 1 - i) / (points.length / 2);
            const jitterScale = Math.min(1, edgeFactor * 2);

            x += (Math.random() - 0.5) * jitter * jitterScale * 2;
            y += (Math.random() - 0.5) * jitter * jitterScale * 2;

            humanized.push({ x, y });
        }

        // Smooth with bezier interpolation if enough points
        if (humanized.length > 2 && this.settings.curveSmoothing > 0) {
            return this.smoothPath(humanized);
        }

        return humanized;
    }

    /**
     * Smooth a path using bezier curve interpolation
     * @param {Array<{x: number, y: number}>} points
     * @returns {Array<{x: number, y: number}>}
     */
    smoothPath(points) {
        if (points.length < 3) return points;

        const smoothed = [points[0]];
        const tension = this.settings.curveSmoothing;

        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[Math.max(0, i - 1)];
            const p1 = points[i];
            const p2 = points[Math.min(points.length - 1, i + 1)];
            const p3 = points[Math.min(points.length - 1, i + 2)];

            // Generate intermediate points using Catmull-Rom spline
            const steps = 3;
            for (let t = 1; t <= steps; t++) {
                const s = t / steps;
                const point = this.catmullRom(p0, p1, p2, p3, s, tension);
                smoothed.push(point);
            }
        }

        smoothed.push(points[points.length - 1]);
        return smoothed;
    }

    /**
     * Catmull-Rom spline interpolation
     */
    catmullRom(p0, p1, p2, p3, t, tension = 0.5) {
        const t2 = t * t;
        const t3 = t2 * t;

        const v0 = (p2.x - p0.x) * tension;
        const v1 = (p3.x - p1.x) * tension;
        const x = (2 * p1.x - 2 * p2.x + v0 + v1) * t3 +
            (-3 * p1.x + 3 * p2.x - 2 * v0 - v1) * t2 +
            v0 * t + p1.x;

        const w0 = (p2.y - p0.y) * tension;
        const w1 = (p3.y - p1.y) * tension;
        const y = (2 * p1.y - 2 * p2.y + w0 + w1) * t3 +
            (-3 * p1.y + 3 * p2.y - 2 * w0 - w1) * t2 +
            w0 * t + p1.y;

        return { x, y };
    }

    /**
     * Draw a humanized stroke with variable timing
     * @param {Array<{x: number, y: number}>} points
     */
    async drawHumanizedStroke(points) {
        if (points.length === 0) return;

        // Variable speed profile: slow start, fast middle, slow end
        const getDelay = (index, total) => {
            const progress = index / total;
            const baseDelay = this.settings.basePointDelay / this.settings.speedMultiplier;

            // Ease in-out timing
            let speedFactor;
            if (progress < 0.2) {
                speedFactor = 1.5 - progress * 2; // Slow start
            } else if (progress > 0.8) {
                speedFactor = 0.5 + (progress - 0.8) * 5; // Slow end
            } else {
                speedFactor = 0.5 + Math.random() * 0.3; // Fast middle with variation
            }

            // Add random variation
            const humanVariation = 1 + (Math.random() - 0.5) * this.settings.humanizationLevel;

            return Math.max(1, baseDelay * speedFactor * humanVariation);
        };

        // Mouse down at start
        this.canvas.mouseDown(points[0].x, points[0].y);

        // Move through points
        for (let i = 1; i < points.length; i++) {
            if (this.aborted) return;

            const delay = getDelay(i, points.length);
            await this.sleep(delay);
            this.canvas.mouseMove(points[i].x, points[i].y);
        }

        // Mouse up at end
        const last = points[points.length - 1];
        await this.sleep(this.settings.basePointDelay / this.settings.speedMultiplier);
        this.canvas.mouseUp(last.x, last.y);
    }

    /**
     * Slightly shuffle stroke order for natural drawing appearance
     * @param {Array} strokes
     * @returns {Array}
     */
    maybeShuffleStrokes(strokes) {
        if (this.settings.humanizationLevel < 0.3 || strokes.length < 3) {
            return strokes;
        }

        // Only shuffle non-critical strokes (keep first and last)
        const copy = [...strokes];
        const middle = copy.slice(1, -1);

        // Light shuffle - only swap adjacent sometimes
        for (let i = 0; i < middle.length - 1; i++) {
            if (Math.random() < this.settings.humanizationLevel * 0.3) {
                [middle[i], middle[i + 1]] = [middle[i + 1], middle[i]];
            }
        }

        return [copy[0], ...middle, copy[copy.length - 1]];
    }

    /**
     * Add occasional correction strokes for realism
     * @param {Array} strokes
     */
    async addCorrectionStrokes(strokes) {
        if (strokes.length === 0) return;

        // Pick a random stroke to "correct"
        const randomStroke = strokes[Math.floor(Math.random() * strokes.length)];
        if (!randomStroke.points || randomStroke.points.length < 2) return;

        // Draw a small correction at a random part of the stroke
        const startIdx = Math.floor(Math.random() * (randomStroke.points.length - 1));
        const correctionPoints = randomStroke.points.slice(startIdx, startIdx + 3);

        if (correctionPoints.length > 0) {
            const humanized = this.humanizeStroke(correctionPoints);
            await this.drawHumanizedStroke(humanized);
        }
    }

    /**
     * Get random pause time between strokes
     * @returns {number}
     */
    getRandomPause() {
        const { strokePauseMin, strokePauseMax, speedMultiplier, humanizationLevel } = this.settings;
        const range = strokePauseMax - strokePauseMin;
        const pause = strokePauseMin + Math.random() * range * humanizationLevel;
        return pause / speedMultiplier;
    }

    /**
     * Fallback: Draw the word as text when no drawing defined
     * @param {string} word
     * @returns {Promise<boolean>}
     */
    async drawFallbackText(word) {
        console.log(`[Skribbl Auto-Draw] Drawing fallback text for: ${word}`);

        // Generate simple text strokes
        const textStrokes = this.generateTextStrokes(word);
        if (textStrokes.length === 0) return false;

        return await this.executeDrawing({
            strokes: textStrokes,
            color: '#000000',
            brushSize: 2
        });
    }

    /**
     * Generate strokes for text (simple letter representation)
     * @param {string} text
     * @returns {Array} Stroke definitions
     */
    generateTextStrokes(text) {
        const strokes = [];
        const letters = text.toUpperCase().split('');
        const letterWidth = 0.08;
        const startX = 0.1;
        const centerY = 0.5;
        const letterHeight = 0.2;

        letters.forEach((letter, i) => {
            const baseX = startX + i * letterWidth;
            const letterStrokes = this.getLetterStrokes(letter, baseX, centerY, letterWidth * 0.7, letterHeight);
            strokes.push(...letterStrokes);
        });

        return strokes;
    }

    /**
     * Get strokes for a single letter
     * @param {string} letter
     * @param {number} x - Base X position
     * @param {number} y - Center Y position  
     * @param {number} w - Width
     * @param {number} h - Height
     * @returns {Array}
     */
    getLetterStrokes(letter, x, y, w, h) {
        const top = y - h / 2;
        const bottom = y + h / 2;
        const mid = y;
        const left = x;
        const right = x + w;
        const center = x + w / 2;

        // Simple letter representations
        const letterMap = {
            'A': [
                { points: [{ x: left, y: bottom }, { x: center, y: top }, { x: right, y: bottom }] },
                { points: [{ x: left + w * 0.25, y: mid }, { x: right - w * 0.25, y: mid }] }
            ],
            'B': [
                { points: [{ x: left, y: top }, { x: left, y: bottom }] },
                { points: [{ x: left, y: top }, { x: right - w * 0.2, y: top }, { x: right, y: top + h * 0.2 }, { x: right - w * 0.2, y: mid }] },
                { points: [{ x: left, y: mid }, { x: right - w * 0.2, y: mid }, { x: right, y: bottom - h * 0.2 }, { x: right - w * 0.2, y: bottom }, { x: left, y: bottom }] }
            ],
            'C': [
                { points: [{ x: right, y: top + h * 0.2 }, { x: center, y: top }, { x: left, y: mid }, { x: center, y: bottom }, { x: right, y: bottom - h * 0.2 }] }
            ],
            'D': [
                { points: [{ x: left, y: top }, { x: left, y: bottom }] },
                { points: [{ x: left, y: top }, { x: center, y: top }, { x: right, y: mid }, { x: center, y: bottom }, { x: left, y: bottom }] }
            ],
            'E': [
                { points: [{ x: right, y: top }, { x: left, y: top }, { x: left, y: bottom }, { x: right, y: bottom }] },
                { points: [{ x: left, y: mid }, { x: right - w * 0.2, y: mid }] }
            ],
            'O': [
                { points: [{ x: center, y: top }, { x: left, y: mid }, { x: center, y: bottom }, { x: right, y: mid }, { x: center, y: top }] }
            ],
            // Add more letters as needed - fallback to rectangle
            'DEFAULT': [
                { points: [{ x: left, y: top }, { x: right, y: top }, { x: right, y: bottom }, { x: left, y: bottom }, { x: left, y: top }] }
            ]
        };

        return letterMap[letter] || letterMap['DEFAULT'];
    }

    /**
     * Utility sleep function
     * @param {number} ms
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, Math.max(1, ms)));
    }
}

// Export for use in other modules
window.DrawingEngine = DrawingEngine;
