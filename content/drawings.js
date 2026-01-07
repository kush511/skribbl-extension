/**
 * Word Drawings Database - Stroke definitions for drawable words
 * Each word maps to an array of strokes with normalized coordinates (0-1)
 */

const WordDrawings = new Map();

/**
 * Helper to create a line stroke
 * @param {number} x1 - Start X (0-1)
 * @param {number} y1 - Start Y (0-1)
 * @param {number} x2 - End X (0-1)
 * @param {number} y2 - End Y (0-1)
 * @returns {object} Stroke definition
 */
function line(x1, y1, x2, y2) {
    return { points: [{ x: x1, y: y1 }, { x: x2, y: y2 }] };
}

/**
 * Helper to create a circle/ellipse stroke
 * @param {number} cx - Center X (0-1)
 * @param {number} cy - Center Y (0-1)
 * @param {number} rx - Radius X
 * @param {number} ry - Radius Y
 * @param {number} segments - Number of segments
 * @returns {object} Stroke definition
 */
function ellipse(cx, cy, rx, ry, segments = 16) {
    const points = [];
    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        points.push({
            x: cx + Math.cos(angle) * rx,
            y: cy + Math.sin(angle) * ry
        });
    }
    return { points };
}

/**
 * Helper to create a circle stroke
 */
function circle(cx, cy, r, segments = 16) {
    return ellipse(cx, cy, r, r, segments);
}

/**
 * Helper to create a rectangle stroke
 */
function rect(x, y, w, h) {
    return {
        points: [
            { x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }, { x, y }
        ]
    };
}

/**
 * Helper to create an arc stroke
 * @param {number} cx - Center X
 * @param {number} cy - Center Y
 * @param {number} r - Radius
 * @param {number} startAngle - Start angle in radians
 * @param {number} endAngle - End angle in radians
 * @param {number} segments - Number of segments
 */
function arc(cx, cy, r, startAngle, endAngle, segments = 8) {
    const points = [];
    const angleRange = endAngle - startAngle;
    for (let i = 0; i <= segments; i++) {
        const angle = startAngle + (i / segments) * angleRange;
        points.push({
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r
        });
    }
    return { points };
}

/**
 * Helper to create a polyline from coordinates array
 */
function polyline(...coords) {
    const points = [];
    for (let i = 0; i < coords.length; i += 2) {
        points.push({ x: coords[i], y: coords[i + 1] });
    }
    return { points };
}

// ============== WORD DRAWINGS ==============
// All coordinates are normalized 0-1 (top-left to bottom-right)
// Canvas is typically 800x600 but we use normalized coords for portability

// === ANIMALS ===
WordDrawings.set('cat', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Head (circle)
        circle(0.5, 0.45, 0.15),
        // Left ear
        polyline(0.38, 0.35, 0.32, 0.22, 0.42, 0.28),
        // Right ear
        polyline(0.62, 0.35, 0.68, 0.22, 0.58, 0.28),
        // Left eye
        circle(0.44, 0.42, 0.025),
        // Right eye
        circle(0.56, 0.42, 0.025),
        // Nose
        polyline(0.48, 0.5, 0.5, 0.52, 0.52, 0.5),
        // Mouth
        arc(0.5, 0.52, 0.03, 0, Math.PI),
        // Whiskers left
        line(0.35, 0.48, 0.44, 0.5),
        line(0.35, 0.52, 0.44, 0.52),
        // Whiskers right
        line(0.65, 0.48, 0.56, 0.5),
        line(0.65, 0.52, 0.56, 0.52),
        // Body
        ellipse(0.5, 0.72, 0.12, 0.15),
        // Tail
        polyline(0.62, 0.75, 0.75, 0.7, 0.78, 0.6)
    ]
});

WordDrawings.set('dog', {
    color: '#8B4513',
    brushSize: 2,
    strokes: [
        // Head
        ellipse(0.5, 0.4, 0.12, 0.1),
        // Left ear (floppy)
        polyline(0.38, 0.38, 0.32, 0.35, 0.3, 0.45, 0.35, 0.48),
        // Right ear (floppy)
        polyline(0.62, 0.38, 0.68, 0.35, 0.7, 0.45, 0.65, 0.48),
        // Left eye
        circle(0.45, 0.38, 0.02),
        // Right eye
        circle(0.55, 0.38, 0.02),
        // Nose
        circle(0.5, 0.45, 0.025),
        // Snout
        ellipse(0.5, 0.47, 0.05, 0.03),
        // Body
        ellipse(0.5, 0.65, 0.15, 0.12),
        // Tail
        polyline(0.65, 0.6, 0.72, 0.55, 0.75, 0.5),
        // Front legs
        line(0.42, 0.75, 0.42, 0.88),
        line(0.48, 0.75, 0.48, 0.88),
        // Back legs
        line(0.52, 0.75, 0.55, 0.88),
        line(0.58, 0.75, 0.58, 0.88)
    ]
});

WordDrawings.set('fish', {
    color: '#0066CC',
    brushSize: 2,
    strokes: [
        // Body
        ellipse(0.5, 0.5, 0.2, 0.1),
        // Tail
        polyline(0.28, 0.45, 0.18, 0.35, 0.18, 0.65, 0.28, 0.55),
        // Eye
        circle(0.6, 0.48, 0.02),
        // Fin top
        polyline(0.5, 0.4, 0.52, 0.32, 0.55, 0.4),
        // Fin bottom
        polyline(0.5, 0.6, 0.52, 0.68, 0.55, 0.6),
        // Scales (lines)
        arc(0.45, 0.5, 0.05, -0.5, 0.5, 4),
        arc(0.52, 0.5, 0.05, -0.5, 0.5, 4)
    ]
});

WordDrawings.set('bird', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Body
        ellipse(0.5, 0.5, 0.12, 0.1),
        // Head
        circle(0.65, 0.45, 0.06),
        // Beak
        polyline(0.71, 0.44, 0.78, 0.46, 0.71, 0.48),
        // Eye
        circle(0.66, 0.44, 0.015),
        // Wing
        ellipse(0.48, 0.52, 0.08, 0.05),
        // Tail
        polyline(0.35, 0.48, 0.25, 0.45, 0.28, 0.52, 0.35, 0.52),
        // Legs
        line(0.48, 0.6, 0.46, 0.72),
        line(0.46, 0.72, 0.42, 0.75),
        line(0.46, 0.72, 0.48, 0.75),
        line(0.52, 0.6, 0.54, 0.72),
        line(0.54, 0.72, 0.5, 0.75),
        line(0.54, 0.72, 0.56, 0.75)
    ]
});

WordDrawings.set('owl', {
    color: '#8B4513',
    brushSize: 2,
    strokes: [
        // Body (round)
        ellipse(0.5, 0.55, 0.15, 0.2),
        // Head (big and round)
        circle(0.5, 0.32, 0.14),
        // Big eyes (distinctive owl feature)
        circle(0.43, 0.3, 0.05),
        circle(0.57, 0.3, 0.05),
        // Pupils
        { points: circle(0.43, 0.3, 0.025).points, color: '#000000' },
        { points: circle(0.57, 0.3, 0.025).points, color: '#000000' },
        // Ear tufts
        polyline(0.4, 0.2, 0.35, 0.1, 0.42, 0.18),
        polyline(0.6, 0.2, 0.65, 0.1, 0.58, 0.18),
        // Beak
        polyline(0.48, 0.38, 0.5, 0.42, 0.52, 0.38),
        // Wings
        arc(0.35, 0.55, 0.1, Math.PI * 0.5, Math.PI * 1.5, 8),
        arc(0.65, 0.55, 0.1, -Math.PI * 0.5, Math.PI * 0.5, 8),
        // Feet
        polyline(0.45, 0.73, 0.42, 0.78, 0.4, 0.75),
        polyline(0.42, 0.78, 0.44, 0.8),
        polyline(0.55, 0.73, 0.58, 0.78, 0.6, 0.75),
        polyline(0.58, 0.78, 0.56, 0.8),
        // Branch
        { points: [{ x: 0.25, y: 0.78 }, { x: 0.75, y: 0.78 }], color: '#654321' }
    ]
});

WordDrawings.set('pine cone', {
    color: '#8B4513',
    brushSize: 2,
    strokes: [
        // Main oval body
        ellipse(0.5, 0.5, 0.12, 0.22),
        // Scale pattern (overlapping arcs from bottom to top)
        arc(0.5, 0.7, 0.1, Math.PI * 0.2, Math.PI * 0.8, 5),
        arc(0.5, 0.62, 0.11, Math.PI * 0.15, Math.PI * 0.85, 5),
        arc(0.5, 0.54, 0.12, Math.PI * 0.1, Math.PI * 0.9, 5),
        arc(0.5, 0.46, 0.11, Math.PI * 0.15, Math.PI * 0.85, 5),
        arc(0.5, 0.38, 0.1, Math.PI * 0.2, Math.PI * 0.8, 5),
        arc(0.5, 0.32, 0.08, Math.PI * 0.25, Math.PI * 0.75, 4),
        // Stem at top
        { points: [{ x: 0.5, y: 0.28 }, { x: 0.5, y: 0.22 }], color: '#654321' },
        // Small pine needles near stem
        { points: [{ x: 0.5, y: 0.22 }, { x: 0.42, y: 0.18 }], color: '#228B22' },
        { points: [{ x: 0.5, y: 0.22 }, { x: 0.58, y: 0.18 }], color: '#228B22' },
        { points: [{ x: 0.5, y: 0.22 }, { x: 0.5, y: 0.15 }], color: '#228B22' }
    ]
});

WordDrawings.set('pinecone', {
    color: '#8B4513',
    brushSize: 2,
    strokes: [
        ellipse(0.5, 0.5, 0.12, 0.22),
        arc(0.5, 0.7, 0.1, Math.PI * 0.2, Math.PI * 0.8, 5),
        arc(0.5, 0.62, 0.11, Math.PI * 0.15, Math.PI * 0.85, 5),
        arc(0.5, 0.54, 0.12, Math.PI * 0.1, Math.PI * 0.9, 5),
        arc(0.5, 0.46, 0.11, Math.PI * 0.15, Math.PI * 0.85, 5),
        arc(0.5, 0.38, 0.1, Math.PI * 0.2, Math.PI * 0.8, 5),
        arc(0.5, 0.32, 0.08, Math.PI * 0.25, Math.PI * 0.75, 4),
        { points: [{ x: 0.5, y: 0.28 }, { x: 0.5, y: 0.22 }], color: '#654321' },
        { points: [{ x: 0.5, y: 0.22 }, { x: 0.42, y: 0.18 }], color: '#228B22' },
        { points: [{ x: 0.5, y: 0.22 }, { x: 0.58, y: 0.18 }], color: '#228B22' },
        { points: [{ x: 0.5, y: 0.22 }, { x: 0.5, y: 0.15 }], color: '#228B22' }
    ]
});

WordDrawings.set('snake', {
    color: '#228B22',
    brushSize: 3,
    strokes: [
        // Body (wavy line)
        polyline(0.2, 0.5, 0.3, 0.4, 0.4, 0.55, 0.5, 0.42, 0.6, 0.55, 0.7, 0.45, 0.75, 0.5),
        // Head
        ellipse(0.78, 0.5, 0.04, 0.03),
        // Eye
        circle(0.8, 0.49, 0.01),
        // Tongue
        polyline(0.82, 0.5, 0.86, 0.48, 0.85, 0.52)
    ]
});

// === COMMON WORDS ===
WordDrawings.set('filter', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Funnel shape
        polyline(0.3, 0.25, 0.7, 0.25),  // Top edge
        polyline(0.3, 0.25, 0.45, 0.55),  // Left side
        polyline(0.7, 0.25, 0.55, 0.55),  // Right side
        // Tube at bottom
        rect(0.45, 0.55, 0.1, 0.25),
        // Filter lines inside
        line(0.35, 0.32, 0.65, 0.32),
        line(0.38, 0.38, 0.62, 0.38),
        line(0.42, 0.45, 0.58, 0.45),
        // Drops coming out
        ellipse(0.5, 0.85, 0.02, 0.03),
        ellipse(0.5, 0.92, 0.015, 0.02)
    ]
});

WordDrawings.set('water', {
    color: '#0066CC',
    brushSize: 2,
    strokes: [
        // Water drop shape
        polyline(0.5, 0.2, 0.35, 0.5, 0.4, 0.65, 0.5, 0.75, 0.6, 0.65, 0.65, 0.5, 0.5, 0.2),
        // Ripples at bottom
        arc(0.5, 0.7, 0.08, 0, Math.PI, 6),
        // Highlight
        arc(0.45, 0.45, 0.04, Math.PI * 0.5, Math.PI * 1.5, 4)
    ]
});

WordDrawings.set('fire', {
    color: '#FF4500',
    brushSize: 2,
    strokes: [
        // Main flame
        polyline(0.5, 0.2, 0.35, 0.45, 0.4, 0.6, 0.45, 0.75, 0.5, 0.8, 0.55, 0.75, 0.6, 0.6, 0.65, 0.45, 0.5, 0.2),
        // Inner flame
        polyline(0.5, 0.35, 0.42, 0.55, 0.48, 0.68, 0.5, 0.72, 0.52, 0.68, 0.58, 0.55, 0.5, 0.35),
        // Small flames
        polyline(0.38, 0.5, 0.32, 0.4, 0.35, 0.55),
        polyline(0.62, 0.5, 0.68, 0.4, 0.65, 0.55)
    ]
});

WordDrawings.set('rain', {
    color: '#0066CC',
    brushSize: 2,
    strokes: [
        // Cloud
        circle(0.4, 0.25, 0.08),
        circle(0.52, 0.22, 0.1),
        circle(0.64, 0.26, 0.07),
        ellipse(0.52, 0.32, 0.18, 0.06),
        // Rain drops
        line(0.35, 0.42, 0.32, 0.55),
        line(0.45, 0.42, 0.42, 0.58),
        line(0.55, 0.42, 0.52, 0.6),
        line(0.65, 0.42, 0.62, 0.55),
        line(0.4, 0.5, 0.37, 0.65),
        line(0.5, 0.52, 0.47, 0.7),
        line(0.6, 0.5, 0.57, 0.68)
    ]
});

WordDrawings.set('snow', {
    color: '#87CEEB',
    brushSize: 2,
    strokes: [
        // Snowflake 1
        line(0.3, 0.25, 0.3, 0.45),
        line(0.2, 0.35, 0.4, 0.35),
        line(0.22, 0.27, 0.38, 0.43),
        line(0.38, 0.27, 0.22, 0.43),
        // Snowflake 2
        line(0.6, 0.4, 0.6, 0.6),
        line(0.5, 0.5, 0.7, 0.5),
        line(0.52, 0.42, 0.68, 0.58),
        line(0.68, 0.42, 0.52, 0.58),
        // Small dots
        circle(0.45, 0.55, 0.015),
        circle(0.75, 0.3, 0.015),
        circle(0.25, 0.6, 0.015)
    ]
});

WordDrawings.set('disaster', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Explosion/burst
        polyline(0.5, 0.3, 0.35, 0.15, 0.4, 0.35),
        polyline(0.5, 0.3, 0.65, 0.15, 0.6, 0.35),
        polyline(0.5, 0.3, 0.5, 0.1),
        polyline(0.5, 0.3, 0.25, 0.3),
        polyline(0.5, 0.3, 0.75, 0.3),
        // Smoke cloud
        circle(0.4, 0.35, 0.08),
        circle(0.5, 0.32, 0.1),
        circle(0.6, 0.36, 0.07),
        // Debris falling
        line(0.35, 0.5, 0.3, 0.7),
        line(0.45, 0.48, 0.42, 0.72),
        line(0.55, 0.48, 0.58, 0.7),
        line(0.65, 0.5, 0.7, 0.68),
        // Ground crack
        polyline(0.2, 0.8, 0.4, 0.78, 0.5, 0.82, 0.6, 0.77, 0.8, 0.8)
    ]
});

// === OBJECTS ===
WordDrawings.set('house', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Base rectangle
        rect(0.3, 0.45, 0.4, 0.35),
        // Roof
        polyline(0.25, 0.45, 0.5, 0.2, 0.75, 0.45),
        // Door
        rect(0.45, 0.55, 0.1, 0.25),
        // Window left
        rect(0.33, 0.52, 0.08, 0.08),
        // Window right
        rect(0.59, 0.52, 0.08, 0.08),
        // Door knob
        circle(0.53, 0.68, 0.012)
    ]
});

WordDrawings.set('car', {
    color: '#CC0000',
    brushSize: 2,
    strokes: [
        // Body
        rect(0.2, 0.45, 0.6, 0.2),
        // Top/cabin
        polyline(0.35, 0.45, 0.38, 0.3, 0.62, 0.3, 0.65, 0.45),
        // Window
        polyline(0.4, 0.43, 0.42, 0.33, 0.58, 0.33, 0.6, 0.43),
        // Front wheel
        circle(0.32, 0.65, 0.06),
        // Back wheel
        circle(0.68, 0.65, 0.06),
        // Headlight
        rect(0.78, 0.5, 0.03, 0.05),
        // Tail light
        rect(0.19, 0.5, 0.03, 0.05)
    ]
});

WordDrawings.set('sun', {
    color: '#FFD700',
    brushSize: 3,
    strokes: [
        // Center circle
        circle(0.5, 0.5, 0.12),
        // Rays
        line(0.5, 0.32, 0.5, 0.22),
        line(0.5, 0.68, 0.5, 0.78),
        line(0.32, 0.5, 0.22, 0.5),
        line(0.68, 0.5, 0.78, 0.5),
        // Diagonal rays
        line(0.38, 0.38, 0.3, 0.3),
        line(0.62, 0.38, 0.7, 0.3),
        line(0.38, 0.62, 0.3, 0.7),
        line(0.62, 0.62, 0.7, 0.7)
    ]
});

WordDrawings.set('moon', {
    color: '#F5F5DC',
    brushSize: 2,
    strokes: [
        // Crescent moon shape
        arc(0.5, 0.5, 0.15, -Math.PI / 2, Math.PI / 2, 12),
        arc(0.45, 0.5, 0.12, -Math.PI / 2, Math.PI / 2, 12)
    ]
});

WordDrawings.set('star', {
    color: '#FFD700',
    brushSize: 2,
    strokes: [
        polyline(
            0.5, 0.25,    // Top
            0.42, 0.45,   // Inner left
            0.22, 0.45,   // Outer left
            0.38, 0.58,   // Inner lower left
            0.32, 0.78,   // Bottom left point
            0.5, 0.65,    // Inner bottom
            0.68, 0.78,   // Bottom right point
            0.62, 0.58,   // Inner lower right
            0.78, 0.45,   // Outer right
            0.58, 0.45,   // Inner right
            0.5, 0.25     // Back to top
        )
    ]
});

WordDrawings.set('tree', {
    color: '#228B22',
    brushSize: 2,
    strokes: [
        // Trunk (brown)
        { points: [{ x: 0.47, y: 0.6 }, { x: 0.53, y: 0.6 }, { x: 0.53, y: 0.85 }, { x: 0.47, y: 0.85 }, { x: 0.47, y: 0.6 }], color: '#8B4513' },
        // Foliage bottom
        polyline(0.3, 0.6, 0.5, 0.35, 0.7, 0.6),
        // Foliage middle
        polyline(0.33, 0.5, 0.5, 0.28, 0.67, 0.5),
        // Foliage top
        polyline(0.38, 0.38, 0.5, 0.2, 0.62, 0.38)
    ]
});

WordDrawings.set('flower', {
    color: '#FF69B4',
    brushSize: 2,
    strokes: [
        // Stem (green)
        { points: [{ x: 0.5, y: 0.55 }, { x: 0.5, y: 0.85 }], color: '#228B22' },
        // Leaf left
        { points: [{ x: 0.5, y: 0.7 }, { x: 0.4, y: 0.68 }, { x: 0.38, y: 0.72 }, { x: 0.48, y: 0.72 }], color: '#228B22' },
        // Petals - 5 circles around center
        circle(0.5, 0.42, 0.06),
        circle(0.44, 0.48, 0.06),
        circle(0.56, 0.48, 0.06),
        circle(0.46, 0.56, 0.06),
        circle(0.54, 0.56, 0.06),
        // Center
        { points: circle(0.5, 0.5, 0.04).points, color: '#FFD700' }
    ]
});

WordDrawings.set('heart', {
    color: '#FF0000',
    brushSize: 3,
    strokes: [
        polyline(
            0.5, 0.75,    // Bottom point
            0.25, 0.5,    // Left bottom
            0.2, 0.38,    // Left side
            0.25, 0.28,   // Left top curve
            0.38, 0.25,   // Top left
            0.5, 0.35,    // Center dip
            0.62, 0.25,   // Top right
            0.75, 0.28,   // Right top curve
            0.8, 0.38,    // Right side
            0.75, 0.5,    // Right bottom
            0.5, 0.75     // Back to bottom
        )
    ]
});

WordDrawings.set('apple', {
    color: '#FF0000',
    brushSize: 2,
    strokes: [
        // Main body
        ellipse(0.5, 0.55, 0.12, 0.15),
        // Stem
        { points: [{ x: 0.5, y: 0.38 }, { x: 0.52, y: 0.3 }], color: '#8B4513' },
        // Leaf
        { points: [{ x: 0.52, y: 0.32 }, { x: 0.58, y: 0.28 }, { x: 0.55, y: 0.35 }], color: '#228B22' }
    ]
});

WordDrawings.set('banana', {
    color: '#FFE135',
    brushSize: 3,
    strokes: [
        // Banana curve
        arc(0.5, 0.65, 0.2, Math.PI + 0.3, Math.PI * 2 - 0.3, 12),
        // Inner curve
        arc(0.5, 0.6, 0.15, Math.PI + 0.4, Math.PI * 2 - 0.4, 10),
        // Tips
        { points: [{ x: 0.28, y: 0.52 }, { x: 0.25, y: 0.5 }], color: '#8B4513' },
        { points: [{ x: 0.72, y: 0.52 }, { x: 0.75, y: 0.5 }], color: '#8B4513' }
    ]
});

WordDrawings.set('pizza', {
    color: '#FFA500',
    brushSize: 2,
    strokes: [
        // Triangle slice
        polyline(0.5, 0.25, 0.25, 0.75, 0.75, 0.75, 0.5, 0.25),
        // Crust
        arc(0.5, 0.75, 0.25, Math.PI, 0, 8),
        // Pepperoni
        { points: circle(0.45, 0.45, 0.04).points, color: '#8B0000' },
        { points: circle(0.55, 0.5, 0.04).points, color: '#8B0000' },
        { points: circle(0.48, 0.6, 0.04).points, color: '#8B0000' }
    ]
});

WordDrawings.set('book', {
    color: '#0066CC',
    brushSize: 2,
    strokes: [
        // Cover
        rect(0.3, 0.3, 0.4, 0.45),
        // Spine
        line(0.3, 0.3, 0.3, 0.75),
        // Pages
        line(0.35, 0.32, 0.35, 0.73),
        line(0.33, 0.35, 0.68, 0.35),
        line(0.33, 0.45, 0.68, 0.45),
        line(0.33, 0.55, 0.68, 0.55),
        line(0.33, 0.65, 0.68, 0.65)
    ]
});

WordDrawings.set('ball', {
    color: '#FF4500',
    brushSize: 2,
    strokes: [
        // Main circle
        circle(0.5, 0.5, 0.18),
        // Curved lines for 3D effect
        arc(0.5, 0.5, 0.12, -0.5, 0.5, 6),
        arc(0.5, 0.5, 0.12, Math.PI - 0.5, Math.PI + 0.5, 6)
    ]
});

WordDrawings.set('cup', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Body
        polyline(0.35, 0.3, 0.32, 0.7, 0.68, 0.7, 0.65, 0.3),
        // Top rim
        ellipse(0.5, 0.3, 0.15, 0.04),
        // Handle
        arc(0.68, 0.45, 0.08, -Math.PI / 2, Math.PI / 2, 8)
    ]
});

WordDrawings.set('umbrella', {
    color: '#FF0000',
    brushSize: 2,
    strokes: [
        // Canopy
        arc(0.5, 0.4, 0.25, Math.PI, 0, 12),
        // Scalloped bottom
        arc(0.3, 0.4, 0.05, 0, Math.PI, 4),
        arc(0.4, 0.4, 0.05, 0, Math.PI, 4),
        arc(0.5, 0.4, 0.05, 0, Math.PI, 4),
        arc(0.6, 0.4, 0.05, 0, Math.PI, 4),
        arc(0.7, 0.4, 0.05, 0, Math.PI, 4),
        // Handle
        { points: [{ x: 0.5, y: 0.4 }, { x: 0.5, y: 0.75 }], color: '#8B4513' },
        // Curved handle bottom
        { points: arc(0.45, 0.75, 0.05, 0, Math.PI, 6).points, color: '#8B4513' }
    ]
});

WordDrawings.set('hat', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Brim
        ellipse(0.5, 0.6, 0.25, 0.06),
        // Top
        rect(0.38, 0.35, 0.24, 0.25),
        // Cap top
        ellipse(0.5, 0.35, 0.12, 0.03)
    ]
});

WordDrawings.set('chair', {
    color: '#8B4513',
    brushSize: 2,
    strokes: [
        // Seat
        rect(0.35, 0.5, 0.3, 0.05),
        // Back
        rect(0.35, 0.25, 0.05, 0.25),
        line(0.35, 0.25, 0.65, 0.25),
        line(0.6, 0.25, 0.65, 0.5),
        // Legs
        line(0.37, 0.55, 0.35, 0.8),
        line(0.63, 0.55, 0.65, 0.8)
    ]
});

WordDrawings.set('table', {
    color: '#8B4513',
    brushSize: 2,
    strokes: [
        // Top
        rect(0.25, 0.4, 0.5, 0.05),
        // Legs
        line(0.28, 0.45, 0.28, 0.75),
        line(0.72, 0.45, 0.72, 0.75)
    ]
});

WordDrawings.set('phone', {
    color: '#333333',
    brushSize: 2,
    strokes: [
        // Body
        rect(0.4, 0.25, 0.2, 0.5),
        // Screen
        rect(0.42, 0.28, 0.16, 0.38),
        // Home button
        circle(0.5, 0.7, 0.025)
    ]
});

WordDrawings.set('clock', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Face
        circle(0.5, 0.5, 0.2),
        // Hour marks
        line(0.5, 0.32, 0.5, 0.35),
        line(0.5, 0.65, 0.5, 0.68),
        line(0.32, 0.5, 0.35, 0.5),
        line(0.65, 0.5, 0.68, 0.5),
        // Hour hand
        line(0.5, 0.5, 0.5, 0.38),
        // Minute hand
        line(0.5, 0.5, 0.6, 0.45),
        // Center dot
        circle(0.5, 0.5, 0.02)
    ]
});

WordDrawings.set('key', {
    color: '#FFD700',
    brushSize: 2,
    strokes: [
        // Head (circle)
        circle(0.35, 0.5, 0.08),
        // Shaft
        line(0.43, 0.5, 0.7, 0.5),
        // Teeth
        polyline(0.6, 0.5, 0.6, 0.58, 0.63, 0.58, 0.63, 0.5),
        polyline(0.66, 0.5, 0.66, 0.55, 0.69, 0.55, 0.69, 0.5)
    ]
});

WordDrawings.set('boat', {
    color: '#8B4513',
    brushSize: 2,
    strokes: [
        // Hull
        polyline(0.2, 0.55, 0.25, 0.7, 0.75, 0.7, 0.8, 0.55),
        // Mast
        line(0.5, 0.55, 0.5, 0.2),
        // Sail
        polyline(0.5, 0.25, 0.65, 0.52, 0.5, 0.52),
        // Flag
        polyline(0.5, 0.2, 0.58, 0.25, 0.5, 0.3)
    ]
});

WordDrawings.set('airplane', {
    color: '#C0C0C0',
    brushSize: 2,
    strokes: [
        // Fuselage
        ellipse(0.5, 0.5, 0.25, 0.05),
        // Wings
        polyline(0.4, 0.5, 0.3, 0.35, 0.55, 0.5),
        polyline(0.4, 0.5, 0.3, 0.65, 0.55, 0.5),
        // Tail
        polyline(0.73, 0.5, 0.78, 0.4, 0.75, 0.5),
        polyline(0.73, 0.5, 0.78, 0.6, 0.75, 0.5),
        // Nose
        line(0.25, 0.5, 0.2, 0.5),
        // Windows
        circle(0.35, 0.48, 0.015),
        circle(0.42, 0.48, 0.015),
        circle(0.49, 0.48, 0.015)
    ]
});

WordDrawings.set('mountain', {
    color: '#808080',
    brushSize: 2,
    strokes: [
        // Main peak
        polyline(0.2, 0.75, 0.5, 0.25, 0.8, 0.75),
        // Snow cap
        { points: [{ x: 0.42, y: 0.38 }, { x: 0.5, y: 0.25 }, { x: 0.58, y: 0.38 }], color: '#FFFFFF' },
        // Secondary peak
        polyline(0.35, 0.75, 0.55, 0.45, 0.75, 0.75)
    ]
});

WordDrawings.set('water', {
    color: '#0066CC',
    brushSize: 2,
    strokes: [
        // Waves
        polyline(0.2, 0.45, 0.3, 0.4, 0.4, 0.5, 0.5, 0.4, 0.6, 0.5, 0.7, 0.4, 0.8, 0.45),
        polyline(0.2, 0.55, 0.3, 0.5, 0.4, 0.6, 0.5, 0.5, 0.6, 0.6, 0.7, 0.5, 0.8, 0.55),
        polyline(0.2, 0.65, 0.3, 0.6, 0.4, 0.7, 0.5, 0.6, 0.6, 0.7, 0.7, 0.6, 0.8, 0.65)
    ]
});

WordDrawings.set('fire', {
    color: '#FF4500',
    brushSize: 2,
    strokes: [
        // Main flame
        polyline(0.5, 0.2, 0.35, 0.45, 0.4, 0.55, 0.35, 0.75, 0.65, 0.75, 0.6, 0.55, 0.65, 0.45, 0.5, 0.2),
        // Inner flame (orange)
        { points: [{ x: 0.5, y: 0.35 }, { x: 0.42, y: 0.5 }, { x: 0.45, y: 0.65 }, { x: 0.55, y: 0.65 }, { x: 0.58, y: 0.5 }, { x: 0.5, y: 0.35 }], color: '#FFA500' },
        // Core (yellow)
        { points: [{ x: 0.5, y: 0.5 }, { x: 0.47, y: 0.6 }, { x: 0.53, y: 0.6 }, { x: 0.5, y: 0.5 }], color: '#FFFF00' }
    ]
});

WordDrawings.set('cloud', {
    color: '#FFFFFF',
    brushSize: 3,
    strokes: [
        // Fluffy cloud shapes
        circle(0.35, 0.5, 0.08),
        circle(0.45, 0.45, 0.1),
        circle(0.55, 0.48, 0.09),
        circle(0.65, 0.52, 0.08),
        circle(0.5, 0.55, 0.08)
    ]
});

WordDrawings.set('rain', {
    color: '#808080',
    brushSize: 2,
    strokes: [
        // Cloud
        circle(0.35, 0.35, 0.06),
        circle(0.45, 0.32, 0.07),
        circle(0.55, 0.34, 0.065),
        circle(0.5, 0.38, 0.055),
        // Rain drops
        { points: line(0.35, 0.45, 0.33, 0.55).points, color: '#0066CC' },
        { points: line(0.45, 0.48, 0.43, 0.58).points, color: '#0066CC' },
        { points: line(0.55, 0.46, 0.53, 0.56).points, color: '#0066CC' },
        { points: line(0.4, 0.58, 0.38, 0.68).points, color: '#0066CC' },
        { points: line(0.5, 0.56, 0.48, 0.66).points, color: '#0066CC' },
        { points: line(0.6, 0.54, 0.58, 0.64).points, color: '#0066CC' }
    ]
});

WordDrawings.set('snow', {
    color: '#87CEEB',
    brushSize: 2,
    strokes: [
        // Snowflakes (simple X + | patterns)
        line(0.3, 0.35, 0.3, 0.45), line(0.25, 0.4, 0.35, 0.4),
        line(0.27, 0.37, 0.33, 0.43), line(0.27, 0.43, 0.33, 0.37),

        line(0.5, 0.25, 0.5, 0.35), line(0.45, 0.3, 0.55, 0.3),
        line(0.47, 0.27, 0.53, 0.33), line(0.47, 0.33, 0.53, 0.27),

        line(0.7, 0.4, 0.7, 0.5), line(0.65, 0.45, 0.75, 0.45),
        line(0.67, 0.42, 0.73, 0.48), line(0.67, 0.48, 0.73, 0.42),

        line(0.4, 0.55, 0.4, 0.65), line(0.35, 0.6, 0.45, 0.6),

        line(0.6, 0.6, 0.6, 0.7), line(0.55, 0.65, 0.65, 0.65)
    ]
});

WordDrawings.set('eye', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Outer shape
        ellipse(0.5, 0.5, 0.2, 0.1),
        // Iris
        circle(0.5, 0.5, 0.07),
        // Pupil
        circle(0.5, 0.5, 0.03),
        // Highlight
        { points: circle(0.47, 0.47, 0.015).points, color: '#FFFFFF' }
    ]
});

WordDrawings.set('smile', {
    color: '#FFD700',
    brushSize: 2,
    strokes: [
        // Face
        circle(0.5, 0.5, 0.2),
        // Left eye
        { points: circle(0.43, 0.45, 0.025).points, color: '#000000' },
        // Right eye
        { points: circle(0.57, 0.45, 0.025).points, color: '#000000' },
        // Smile
        { points: arc(0.5, 0.52, 0.1, 0.2, Math.PI - 0.2, 10).points, color: '#000000' }
    ]
});

WordDrawings.set('hand', {
    color: '#FFDAB9',
    brushSize: 2,
    strokes: [
        // Palm
        ellipse(0.5, 0.6, 0.1, 0.12),
        // Thumb
        ellipse(0.38, 0.55, 0.03, 0.06),
        // Index
        rect(0.42, 0.35, 0.035, 0.15),
        // Middle
        rect(0.47, 0.32, 0.035, 0.18),
        // Ring
        rect(0.52, 0.34, 0.035, 0.16),
        // Pinky
        rect(0.57, 0.38, 0.03, 0.12)
    ]
});

// === SIMPLE SHAPES/SYMBOLS ===
WordDrawings.set('circle', {
    color: '#000000',
    brushSize: 2,
    strokes: [circle(0.5, 0.5, 0.2)]
});

WordDrawings.set('square', {
    color: '#000000',
    brushSize: 2,
    strokes: [rect(0.3, 0.3, 0.4, 0.4)]
});

WordDrawings.set('triangle', {
    color: '#000000',
    brushSize: 2,
    strokes: [polyline(0.5, 0.25, 0.25, 0.75, 0.75, 0.75, 0.5, 0.25)]
});

WordDrawings.set('arrow', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        line(0.25, 0.5, 0.75, 0.5),
        polyline(0.6, 0.35, 0.75, 0.5, 0.6, 0.65)
    ]
});

// === CREATURES/MONSTERS ===
WordDrawings.set('demon', {
    color: '#8B0000',
    brushSize: 2,
    strokes: [
        // Head
        circle(0.5, 0.4, 0.12),
        // Left horn
        polyline(0.4, 0.3, 0.35, 0.18, 0.38, 0.28),
        // Right horn
        polyline(0.6, 0.3, 0.65, 0.18, 0.62, 0.28),
        // Evil eyes
        { points: polyline(0.42, 0.38, 0.46, 0.4, 0.42, 0.42).points, color: '#FF0000' },
        { points: polyline(0.58, 0.38, 0.54, 0.4, 0.58, 0.42).points, color: '#FF0000' },
        // Angry eyebrows
        line(0.4, 0.35, 0.48, 0.37),
        line(0.6, 0.35, 0.52, 0.37),
        // Evil grin
        arc(0.5, 0.48, 0.06, 0, Math.PI, 6),
        // Fangs
        polyline(0.45, 0.52, 0.47, 0.56),
        polyline(0.55, 0.52, 0.53, 0.56),
        // Body
        ellipse(0.5, 0.65, 0.1, 0.12),
        // Pointy tail
        polyline(0.6, 0.7, 0.75, 0.75, 0.72, 0.68, 0.78, 0.65)
    ]
});

WordDrawings.set('devil', {
    color: '#FF0000',
    brushSize: 2,
    strokes: [
        // Head
        circle(0.5, 0.45, 0.12),
        // Left horn
        polyline(0.4, 0.35, 0.32, 0.2, 0.38, 0.32),
        // Right horn
        polyline(0.6, 0.35, 0.68, 0.2, 0.62, 0.32),
        // Eyes
        circle(0.45, 0.43, 0.02),
        circle(0.55, 0.43, 0.02),
        // Evil smile
        arc(0.5, 0.5, 0.06, 0, Math.PI, 6),
        // Goatee
        polyline(0.47, 0.58, 0.5, 0.65, 0.53, 0.58),
        // Trident
        line(0.7, 0.3, 0.7, 0.8),
        polyline(0.65, 0.35, 0.7, 0.3, 0.75, 0.35),
        polyline(0.67, 0.32, 0.7, 0.28),
        polyline(0.73, 0.32, 0.7, 0.28)
    ]
});

WordDrawings.set('angel', {
    color: '#FFD700',
    brushSize: 2,
    strokes: [
        // Halo
        ellipse(0.5, 0.22, 0.08, 0.02),
        // Head
        { points: circle(0.5, 0.35, 0.08).points, color: '#FFDAB9' },
        // Body/Dress
        { points: polyline(0.42, 0.43, 0.35, 0.7, 0.65, 0.7, 0.58, 0.43).points, color: '#FFFFFF' },
        // Wings left
        polyline(0.35, 0.45, 0.2, 0.35, 0.25, 0.55, 0.35, 0.5),
        // Wings right
        polyline(0.65, 0.45, 0.8, 0.35, 0.75, 0.55, 0.65, 0.5),
        // Face
        { points: circle(0.47, 0.34, 0.015).points, color: '#000000' },
        { points: circle(0.53, 0.34, 0.015).points, color: '#000000' },
        { points: arc(0.5, 0.38, 0.02, 0, Math.PI, 4).points, color: '#000000' }
    ]
});

WordDrawings.set('ghost', {
    color: '#FFFFFF',
    brushSize: 2,
    strokes: [
        // Body outline
        polyline(0.35, 0.75, 0.35, 0.45, 0.4, 0.3, 0.5, 0.25, 0.6, 0.3, 0.65, 0.45, 0.65, 0.75),
        // Wavy bottom
        polyline(0.35, 0.75, 0.4, 0.7, 0.45, 0.78, 0.5, 0.7, 0.55, 0.78, 0.6, 0.7, 0.65, 0.75),
        // Eyes
        { points: circle(0.43, 0.42, 0.03).points, color: '#000000' },
        { points: circle(0.57, 0.42, 0.03).points, color: '#000000' },
        // Mouth
        { points: ellipse(0.5, 0.55, 0.04, 0.05).points, color: '#000000' }
    ]
});

WordDrawings.set('skull', {
    color: '#FFFFFF',
    brushSize: 2,
    strokes: [
        // Head shape
        ellipse(0.5, 0.4, 0.15, 0.18),
        // Eye sockets
        { points: ellipse(0.43, 0.38, 0.04, 0.05).points, color: '#000000' },
        { points: ellipse(0.57, 0.38, 0.04, 0.05).points, color: '#000000' },
        // Nose hole
        { points: polyline(0.48, 0.48, 0.5, 0.52, 0.52, 0.48).points, color: '#000000' },
        // Teeth/Jaw
        line(0.4, 0.58, 0.6, 0.58),
        line(0.42, 0.58, 0.42, 0.65),
        line(0.46, 0.58, 0.46, 0.65),
        line(0.5, 0.58, 0.5, 0.65),
        line(0.54, 0.58, 0.54, 0.65),
        line(0.58, 0.58, 0.58, 0.65),
        line(0.4, 0.65, 0.6, 0.65)
    ]
});

WordDrawings.set('monster', {
    color: '#228B22',
    brushSize: 2,
    strokes: [
        // Body
        ellipse(0.5, 0.55, 0.18, 0.22),
        // One big eye
        { points: circle(0.5, 0.45, 0.08).points, color: '#FFFFFF' },
        { points: circle(0.5, 0.45, 0.04).points, color: '#000000' },
        // Horns
        polyline(0.35, 0.38, 0.28, 0.25),
        polyline(0.65, 0.38, 0.72, 0.25),
        // Mouth with teeth
        arc(0.5, 0.6, 0.1, 0, Math.PI, 8),
        polyline(0.42, 0.6, 0.44, 0.68),
        polyline(0.5, 0.6, 0.5, 0.7),
        polyline(0.58, 0.6, 0.56, 0.68),
        // Arms
        polyline(0.32, 0.5, 0.22, 0.6),
        polyline(0.68, 0.5, 0.78, 0.6),
        // Legs
        line(0.42, 0.75, 0.38, 0.88),
        line(0.58, 0.75, 0.62, 0.88)
    ]
});

WordDrawings.set('dragon', {
    color: '#228B22',
    brushSize: 2,
    strokes: [
        // Head
        ellipse(0.7, 0.35, 0.08, 0.06),
        // Snout
        polyline(0.78, 0.33, 0.85, 0.35, 0.78, 0.37),
        // Eye
        circle(0.72, 0.33, 0.015),
        // Neck
        polyline(0.62, 0.38, 0.55, 0.45),
        // Body
        ellipse(0.45, 0.5, 0.15, 0.1),
        // Wing
        polyline(0.45, 0.45, 0.35, 0.25, 0.5, 0.35, 0.55, 0.25, 0.55, 0.42),
        // Tail
        polyline(0.3, 0.5, 0.2, 0.55, 0.15, 0.48, 0.1, 0.55),
        // Legs
        line(0.4, 0.58, 0.38, 0.72),
        line(0.5, 0.58, 0.52, 0.72),
        // Fire breath
        { points: polyline(0.85, 0.35, 0.92, 0.32, 0.88, 0.38, 0.95, 0.35).points, color: '#FF4500' }
    ]
});

WordDrawings.set('vampire', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Head
        circle(0.5, 0.35, 0.1),
        // Hair
        arc(0.5, 0.28, 0.1, Math.PI, 0, 8),
        // Eyes
        circle(0.45, 0.34, 0.02),
        circle(0.55, 0.34, 0.02),
        // Fangs
        polyline(0.46, 0.42, 0.48, 0.48),
        polyline(0.54, 0.42, 0.52, 0.48),
        // Cape
        polyline(0.35, 0.42, 0.25, 0.8, 0.5, 0.7, 0.75, 0.8, 0.65, 0.42),
        // Body
        rect(0.42, 0.45, 0.16, 0.25)
    ]
});

WordDrawings.set('witch', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Hat
        polyline(0.35, 0.4, 0.5, 0.15, 0.65, 0.4),
        ellipse(0.5, 0.4, 0.18, 0.04),
        // Face
        { points: circle(0.5, 0.5, 0.08).points, color: '#90EE90' },
        // Nose (pointy)
        polyline(0.5, 0.48, 0.55, 0.52, 0.5, 0.54),
        // Eyes
        circle(0.46, 0.48, 0.015),
        circle(0.54, 0.48, 0.015),
        // Body
        polyline(0.42, 0.58, 0.38, 0.8, 0.62, 0.8, 0.58, 0.58),
        // Broom
        line(0.65, 0.5, 0.85, 0.75),
        polyline(0.82, 0.72, 0.88, 0.8, 0.85, 0.75, 0.9, 0.78)
    ]
});

WordDrawings.set('pumpkin', {
    color: '#FF6600',
    brushSize: 2,
    strokes: [
        // Main body
        ellipse(0.5, 0.55, 0.18, 0.15),
        // Segments
        arc(0.42, 0.55, 0.12, -Math.PI / 2, Math.PI / 2, 6),
        arc(0.58, 0.55, 0.12, Math.PI / 2, -Math.PI / 2, 6),
        // Stem
        { points: rect(0.47, 0.38, 0.06, 0.08).points, color: '#228B22' },
        // Face
        { points: polyline(0.42, 0.5, 0.45, 0.45, 0.48, 0.5).points, color: '#000000' },
        { points: polyline(0.52, 0.5, 0.55, 0.45, 0.58, 0.5).points, color: '#000000' },
        { points: polyline(0.48, 0.58, 0.5, 0.55, 0.52, 0.58).points, color: '#000000' },
        { points: polyline(0.42, 0.62, 0.45, 0.65, 0.5, 0.62, 0.55, 0.65, 0.58, 0.62).points, color: '#000000' }
    ]
});

// === MORE COMMON WORDS ===
WordDrawings.set('person', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        // Head
        circle(0.5, 0.28, 0.08),
        // Body
        line(0.5, 0.36, 0.5, 0.6),
        // Arms
        line(0.5, 0.45, 0.35, 0.55),
        line(0.5, 0.45, 0.65, 0.55),
        // Legs
        line(0.5, 0.6, 0.4, 0.8),
        line(0.5, 0.6, 0.6, 0.8)
    ]
});

WordDrawings.set('man', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        circle(0.5, 0.28, 0.08),
        line(0.5, 0.36, 0.5, 0.6),
        line(0.5, 0.45, 0.35, 0.55),
        line(0.5, 0.45, 0.65, 0.55),
        line(0.5, 0.6, 0.4, 0.8),
        line(0.5, 0.6, 0.6, 0.8)
    ]
});

WordDrawings.set('woman', {
    color: '#000000',
    brushSize: 2,
    strokes: [
        circle(0.5, 0.25, 0.07),
        // Hair
        arc(0.5, 0.22, 0.08, Math.PI, 0, 8),
        polyline(0.42, 0.25, 0.4, 0.35),
        polyline(0.58, 0.25, 0.6, 0.35),
        // Dress body
        polyline(0.5, 0.32, 0.4, 0.75, 0.6, 0.75, 0.5, 0.32),
        // Arms
        line(0.45, 0.4, 0.32, 0.5),
        line(0.55, 0.4, 0.68, 0.5)
    ]
});

WordDrawings.set('baby', {
    color: '#FFDAB9',
    brushSize: 2,
    strokes: [
        // Head (big)
        circle(0.5, 0.4, 0.12),
        // Body (small)
        ellipse(0.5, 0.6, 0.08, 0.1),
        // Eyes
        { points: circle(0.46, 0.38, 0.02).points, color: '#000000' },
        { points: circle(0.54, 0.38, 0.02).points, color: '#000000' },
        // Smile
        { points: arc(0.5, 0.44, 0.03, 0, Math.PI, 4).points, color: '#000000' },
        // Hair tuft
        polyline(0.48, 0.28, 0.5, 0.24, 0.52, 0.28)
    ]
});

// Export the drawings map
window.WordDrawings = WordDrawings;

// Export helper functions for adding custom drawings
window.DrawingHelpers = {
    line,
    circle,
    ellipse,
    arc,
    rect,
    polyline,
    addWord: (word, drawing) => WordDrawings.set(word.toLowerCase(), drawing)
};
