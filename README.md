# Launchpad MK1 MIDI Utility

A browser-based LED utility for the original **Novation Launchpad MK1**.
Create scrolling pixel text, draw 8×8 LED animations, and send them to the
hardware using the Web MIDI API.

## Features

- Live 8×8 LED preview using the MK1 red/green colour model
- Scrolling text with a compact 5×7 bitmap font
- Colour tags: `#1#TEXT*1*` through `#9#TEXT*9*`
- Text effects: rainbow (`R`), blink (`B`), wave (`W`), sparkle (`S`), pulse (`P`)
- Background effects: fireworks, Matrix rain, twinkle, fire, plasma, ripple, scanner
- Direction, looping, speed, brightness, and default-colour controls
- Draw mode with brush palette, mirror, fill, clear, undo, and multiple frames
- Animation playback plus JSON import/export
- MIDI output selection and hardware pad input support

## Requirements

- Original Novation Launchpad MK1
- Desktop browser with Web MIDI support (Chrome or Edge recommended)
- HTTPS or `localhost` for Web MIDI access
- MIDI device connected and available to the browser

The MK1 uses red and green LEDs. It does not support blue LEDs.

## Run locally

No build step, package manager, or framework is required.

1. Download or clone this repository.
2. Open the project folder in a terminal.
3. Start a local static server, for example:

   ```bash
   python -m http.server 8000
   ```

4. Open <http://localhost:8000> in Chrome or Edge.
5. Connect the Launchpad and choose **Connect MIDI**.
6. Select the Launchpad MIDI output, then start the marquee or animation.

You can also use a static hosting provider that serves the files over HTTPS.

## Deploy with GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then save.
5. Open the published Pages URL in Chrome or Edge.

Web MIDI requires a supported browser and a secure context. GitHub Pages
provides HTTPS, but browser/device support still applies.

## Text tag syntax

Tags use an opening marker and a matching closing marker. Tags can be nested.

| Tag | Effect |
| --- | --- |
| `#1#TEXT*1*` … `#9#TEXT*9*` | Select one of nine MK1 colour combinations |
| `#R#TEXT*R*` | Rainbow colour cycling |
| `#B#TEXT*B*` | Blink |
| `#W#TEXT*W*` | Vertical wave |
| `#S#TEXT*S*` | Sparkle |
| `#P#TEXT*P*` | Pulse |

Unsupported glyphs fall back to a blank character. Accented characters
are normalized to their base letter where possible.

## Project structure

```text
launchpad-mk1-midi-utility/
├── index.html
├── script.js
├── style.css
├── README.md
├── .gitignore
└── LICENSE
```

## Notes

- MIDI access is requested by the browser after you press **Connect MIDI**.
- This project uses standard MIDI messages; it does not request SysEx access.
- Close other applications that may already be using the Launchpad.
- Hardware behaviour depends on the connected device and browser MIDI support.

## Contributing

Bug reports, fixes, and improvements are welcome. Please include your browser,
operating system, Launchpad model, and steps to reproduce any issue.

## License

MIT License

Copyright (c) 2026 Dominique Ratzmann

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

