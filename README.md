# Wii-style Web Menu (Demo) — with Gamepad Support

This demo provides a Wii-like channel menu built with HTML/CSS/JS. It supports:
- Keyboard arrow navigation + Enter
- Gamepad navigation (D-pad or left stick) and A button to activate (Gamepad API)
- Haptic feedback (if the controller supports vibration)
- Simple asset-based icons in /assets/

Files:
- `index.html` — main page
- `style.css` — styling & layout
- `script.js` — data + keyboard + gamepad navigation
- `assets/` — sample icons (SVGs). Replace with PNGs if you prefer.

Usage:
1. Save all files in a folder (e.g., `wii-menu/`) or open the repo branch.
2. Open `index.html` in a browser (Chrome/Edge/Firefox).
3. Connect a gamepad and press a button to begin using the gamepad navigation.
4. Use arrow keys or D-pad / left stick to navigate and Enter / A to open a channel.

Notes:
- Gamepad API behavior and button/axis mapping can vary across controllers and browsers.
  - The script supports common mappings (buttons 12-15 for D-pad, button 0 for primary "A").
  - Left stick axes are also supported with a deadzone.
- If you want real PNG icons, replace files in `assets/` (the code references `assets/icon-<id>.svg`).
- To change layout columns, update CSS variable `--columns` (style.css).

Want me to:
- Commit PNG files instead of SVGs — reply "use PNGs".
- Overwrite different branch or change commit message — reply with details.