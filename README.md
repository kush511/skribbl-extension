# 🎨 Skribbl Auto-Draw

A Chrome extension that automatically draws words in [skribbl.io](https://skribbl.io) with human-like strokes. Never struggle to draw again!

![Demo - Auto-drawing a duck](demo.png)

## ✨ How It Works

1. **Word Detection** — The extension automatically detects when it's your turn to draw and reads the word from the game interface.

2. **Smart Drawing Generation** — For known words, it uses pre-defined stroke patterns. For unknown words, it dynamically generates drawings based on category recognition (animals, food, vehicles, etc.).

3. **Image Tracing** — You can also upload or paste any image, and the extension will trace it into drawable strokes.

4. **Human-like Rendering** — The drawing engine simulates natural hand movements with:
   - Variable drawing speed (slow start, fast middle, slow end)
   - Slight jitter and imperfections
   - Random pauses between strokes
   - Occasional "correction" strokes for realism

5. **Adjustable Settings** — Control the drawing speed and "human-ness" level to make drawings appear more or less natural.

## 🚀 Installation

### Load as Unpacked Extension (Developer Mode)

1. **Download/Clone the repository**
   ```bash
   git clone https://github.com/yourusername/skribbl-ext.git
   ```

2. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/` in your browser
   - Or go to Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**
   - Click "Load unpacked"
   - Select the `skribbl-ext` folder

5. **Pin the extension** (optional)
   - Click the puzzle icon in Chrome toolbar
   - Pin "Skribbl Auto-Draw" for easy access

## 🎮 Usage

1. **Go to [skribbl.io](https://skribbl.io)** and join or create a game

2. **When it's your turn to draw**, the extension panel will appear on the right side of the screen

3. **Auto-Draw Options:**
   - **Auto-draw on word** — Automatically starts drawing when a word is detected
   - **Draw Now** — Manually trigger drawing the current word
   - **Stop** — Stop the current drawing

4. **Draw from Image:**
   - Click **Upload Image** to select an image file
   - Or click **Paste Image** to use an image from your clipboard
   - The extension will trace and draw the image on the canvas

5. **Adjust Settings:**
   - **Speed** — Control how fast the drawing is rendered
   - **Human-ness** — Adjust the level of imperfection/jitter in strokes

## 📁 Project Structure

```
skribbl-ext/
├── manifest.json          # Extension configuration
├── background.js          # Service worker
├── styles.css             # Global styles
├── content/
│   ├── main.js            # Entry point & initialization
│   ├── ui.js              # Extension UI panel
│   ├── wordDetector.js    # Detects current word to draw
│   ├── canvasController.js # Interfaces with skribbl canvas
│   ├── drawingEngine.js   # Humanized stroke rendering
│   ├── drawings.js        # Pre-defined word drawings
│   ├── dynamicGenerator.js # Generates drawings for unknown words
│   └── imageTracer.js     # Converts images to strokes
├── popup/                 # Extension popup UI
└── icons/                 # Extension icons
```

## ⚠️ Disclaimer

This extension is for educational and entertainment purposes only. Using automation tools may violate the terms of service of skribbl.io. Use responsibly and at your own risk.

## 📝 License

MIT License - Feel free to modify and distribute!
