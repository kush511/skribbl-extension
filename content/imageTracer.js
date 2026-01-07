/**
 * Image Tracer - Converts images to drawable line strokes
 * Uses improved edge detection with noise reduction for cleaner output
 */

class ImageTracer {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
    }

    /**
     * Convert an image URL to drawable strokes
     * @param {string} imageUrl - URL or data URL of the image
     * @param {object} options - Processing options
     * @returns {Promise<object>} Drawing definition with strokes
     */
    async imageToStrokes(imageUrl, options = {}) {
        const {
            targetWidth = 100,        // Smaller = less detail, cleaner lines
            targetHeight = 100,
            edgeThreshold = 50,       // Higher = fewer edges detected
            minStrokeLength = 8,      // Minimum points per stroke
            maxStrokes = 30,          // Limit total strokes for cleaner drawing
            blurRadius = 1            // Blur to reduce noise
        } = options;

        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';

            img.onload = () => {
                try {
                    // Resize canvas
                    this.canvas.width = targetWidth;
                    this.canvas.height = targetHeight;

                    // Draw image scaled to fit
                    const scale = Math.min(targetWidth / img.width, targetHeight / img.height);
                    const scaledWidth = img.width * scale;
                    const scaledHeight = img.height * scale;
                    const offsetX = (targetWidth - scaledWidth) / 2;
                    const offsetY = (targetHeight - scaledHeight) / 2;

                    // Clear with white
                    this.ctx.fillStyle = 'white';
                    this.ctx.fillRect(0, 0, targetWidth, targetHeight);

                    // Apply blur filter for noise reduction
                    if (blurRadius > 0) {
                        this.ctx.filter = `blur(${blurRadius}px)`;
                    }

                    this.ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);
                    this.ctx.filter = 'none';

                    // Get image data
                    const imageData = this.ctx.getImageData(0, 0, targetWidth, targetHeight);

                    // Simple threshold-based edge detection (more reliable than Sobel for simple images)
                    const edges = this.simpleEdgeDetect(imageData, edgeThreshold);

                    // Trace edges to strokes
                    let strokes = this.traceContours(edges, targetWidth, targetHeight, minStrokeLength);

                    // Sort by length and keep only the longest strokes
                    strokes.sort((a, b) => b.length - a.length);
                    strokes = strokes.slice(0, maxStrokes);

                    // Simplify each stroke
                    strokes = strokes.map(s => this.douglasPeucker(s, 1.5));

                    // Normalize coordinates to 0-1
                    const normalizedStrokes = strokes.map(stroke => ({
                        points: stroke.map(p => ({
                            x: p.x / targetWidth,
                            y: p.y / targetHeight
                        }))
                    }));

                    resolve({
                        color: '#000000',
                        brushSize: 3,
                        strokes: normalizedStrokes
                    });
                } catch (error) {
                    reject(error);
                }
            };

            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = imageUrl;
        });
    }

    /**
     * Simple edge detection using brightness threshold
     * Works better for simple icons and line art
     */
    simpleEdgeDetect(imageData, threshold) {
        const { data, width, height } = imageData;
        const edges = new Uint8Array(width * height);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];

                // Convert to brightness
                const brightness = (r + g + b) / 3;

                // Dark pixels become edges
                edges[y * width + x] = brightness < (255 - threshold) ? 255 : 0;
            }
        }

        return edges;
    }

    /**
     * Trace contours in the edge map
     */
    traceContours(edges, width, height, minLength) {
        const visited = new Uint8Array(width * height);
        const strokes = [];

        // 8-direction offsets
        const dx = [1, 1, 0, -1, -1, -1, 0, 1];
        const dy = [0, 1, 1, 1, 0, -1, -1, -1];

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = y * width + x;

                if (edges[idx] && !visited[idx]) {
                    const stroke = [];
                    let cx = x, cy = y;
                    let lastDir = -1;

                    // Trace connected pixels
                    while (true) {
                        const cidx = cy * width + cx;
                        if (visited[cidx]) break;

                        visited[cidx] = 1;
                        stroke.push({ x: cx, y: cy });

                        // Find next unvisited edge pixel, preferring same direction
                        let found = false;
                        let startDir = lastDir >= 0 ? lastDir : 0;

                        for (let i = 0; i < 8; i++) {
                            const d = (startDir + i) % 8;
                            const nx = cx + dx[d];
                            const ny = cy + dy[d];

                            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                                const nidx = ny * width + nx;
                                if (edges[nidx] && !visited[nidx]) {
                                    cx = nx;
                                    cy = ny;
                                    lastDir = d;
                                    found = true;
                                    break;
                                }
                            }
                        }

                        if (!found) break;
                    }

                    if (stroke.length >= minLength) {
                        strokes.push(stroke);
                    }
                }
            }
        }

        return strokes;
    }

    /**
     * Douglas-Peucker line simplification algorithm
     * Reduces points while preserving shape
     */
    douglasPeucker(points, epsilon) {
        if (points.length <= 2) return points;

        // Find the point with maximum distance from the line
        let maxDist = 0;
        let maxIndex = 0;
        const first = points[0];
        const last = points[points.length - 1];

        for (let i = 1; i < points.length - 1; i++) {
            const dist = this.perpendicularDistance(points[i], first, last);
            if (dist > maxDist) {
                maxDist = dist;
                maxIndex = i;
            }
        }

        // If max distance > epsilon, recursively simplify
        if (maxDist > epsilon) {
            const left = this.douglasPeucker(points.slice(0, maxIndex + 1), epsilon);
            const right = this.douglasPeucker(points.slice(maxIndex), epsilon);
            return left.slice(0, -1).concat(right);
        } else {
            return [first, last];
        }
    }

    /**
     * Calculate perpendicular distance from point to line
     */
    perpendicularDistance(point, lineStart, lineEnd) {
        const dx = lineEnd.x - lineStart.x;
        const dy = lineEnd.y - lineStart.y;

        if (dx === 0 && dy === 0) {
            return Math.sqrt(
                Math.pow(point.x - lineStart.x, 2) +
                Math.pow(point.y - lineStart.y, 2)
            );
        }

        const t = ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) /
            (dx * dx + dy * dy);

        const nearestX = lineStart.x + t * dx;
        const nearestY = lineStart.y + t * dy;

        return Math.sqrt(
            Math.pow(point.x - nearestX, 2) +
            Math.pow(point.y - nearestY, 2)
        );
    }

    /**
     * Load image from clipboard
     */
    async loadFromClipboard() {
        try {
            const clipboardItems = await navigator.clipboard.read();

            for (const item of clipboardItems) {
                for (const type of item.types) {
                    if (type.startsWith('image/')) {
                        const blob = await item.getType(type);
                        return await this.blobToDataUrl(blob);
                    }
                }
            }

            throw new Error('No image found in clipboard');
        } catch (error) {
            console.error('Clipboard read error:', error);
            throw error;
        }
    }

    /**
     * Load image from file
     */
    async loadFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    }

    /**
     * Convert blob to data URL
     */
    blobToDataUrl(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Failed to convert blob'));
            reader.readAsDataURL(blob);
        });
    }
}

// Export
window.ImageTracer = ImageTracer;

window.traceImage = async function (imageUrl) {
    const tracer = new ImageTracer();
    return await tracer.imageToStrokes(imageUrl);
};

window.traceClipboard = async function () {
    const tracer = new ImageTracer();
    const dataUrl = await tracer.loadFromClipboard();
    return await tracer.imageToStrokes(dataUrl);
};
