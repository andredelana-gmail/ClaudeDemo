# Pip's Playland

A web game platform for kids aged 5 to 7. Fun comes first, learning second. Pip, the mascot, reads every instruction aloud, so no reading is needed.

## Games
| Game | Style | Learns |
|------|-------|--------|
| 🐾 **Critter Run** | Gate runner: steer your crowd through the better number gate, then beat the monster gang | Adding, subtracting, doubling, "which is more?" |
| 🕳️ **Gobble Hole** | Drag a hungry hole; eat only what the mission asks for and grow bigger | Science categories (living, sea animals, things that fly, hot and cold), colors, first sounds, numbers > 5 |
| 🔤 **Letter Pals** | Triple tile match with a 7-slot tray | Letters, upper and lowercase, first sound of words (A + a + 🍎) |

- 1 to 3 ⭐ per level. Every 5 ⭐ unlocks a sticker in the Sticker Book.
- No game-over screens: mistakes give a funny sound and another try. Letter Pals levels are generated so they're always solvable.
- Progress is saved on the device. Grown-up settings (⚙) turn sound and voice on or off and reset progress.

The 10-game plan, with 7 more ideas, is in [IDEAS.md](IDEAS.md).

## Launch it like an app (one tap)
The site is a Progressive Web App: it installs with its own icon, opens full screen and works offline.

1. Host the folder on any static host, for example GitHub Pages (Settings → Pages → deploy from a branch).
2. Open the URL on the device:
   - **iPad / iPhone (Safari):** Share → *Add to Home Screen*.
   - **Android (Chrome):** menu ⋮ → *Install app* / *Add to Home screen*.
   - **Computer (Chrome / Edge):** the install icon in the address bar.
3. Tap the Pip icon to play.

## Run locally
```sh
python3 -m http.server 8000
# open http://localhost:8000
```
No build step and no dependencies: plain HTML, CSS and JavaScript. Sounds are generated in code (Web Audio) and the voice uses the device's built-in speech.

## Files
```
index.html            hub + overlays
css/app.css           all styles
js/core.js            sound, voice, saving, confetti, helpers (window.PP)
js/app.js             hub, navigation, stars, stickers
games/*.js            one file per game; each registers itself in PP.games
manifest.webmanifest  app install info
sw.js                 offline cache
icons/                app icons
```

### Adding a game
Create `games/my-game.js`, push `{ id, title, sub, colors, start(stage, api), drawThumb(ctx, w, h, t) }` into `PP.games`, and add a `<script>` tag (and the file to `sw.js`). `start` gets `api.level`, `api.mission({emoji, text, count})` and `api.win(stars, message)`, and returns `{ stop(), repeat() }`.
