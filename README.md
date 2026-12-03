# PANDEMIC

*A cinematic Filipino coming-of-age story about the years COVID-19 changed.*

PANDEMIC is a short (about 40–50 minutes) story-driven slice-of-life game that runs in any modern browser. You play **Migs**, an ordinary student from a small town in Nueva Ecija, through three timelines:

- **2018 — Before.** School, the barkada, dance practice beside the church, and long meals at the Octagon in the town plaza.
- **2020 — The pandemic.** Lockdown, quarantine passes, an errand into town, a group chat that slowly goes quiet.
- **2022 — After.** The first face-to-face classes, and a promise kept.

The whole game is in **Filipino (Taglish)** and **English**; switch at any time in Settings. There is no voice acting.

## Play

Open `index.html` in a browser. No server, install or internet connection is needed.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Advance dialogue | Space / Enter | Click |
| Walk (exploration) | ← → or A / D | Click on the ground or on a hotspot |
| Interact | E / Enter | Click a hotspot |
| Choices | ↑ ↓ / 1–3, Enter | Click |
| Scroll the phone feed | ↑ ↓ / mouse wheel | Wheel |
| Race (Buhangin Rush) | ← → / A D steer, ↑ gas, ↓ brake | Hold left / right half |
| Pause menu | Esc | ☰ |
| Dialogue history | H | LOG |
| Auto / Skip | A (outside exploration) / hold Ctrl | AUTO / SKIP |

Progress is saved automatically at the start of each chapter (browser `localStorage`). **Continue** resumes from the last chapter.

Choices change *how* Migs says things, never what happens.

## Content

1. **Scroll:** a night of doom-scrolling through *Kabarkada*, a fictional social app, then a round of *Buhangin Rush* on the phone.
2. **Before:** the first day of Grade 8.
3. **Outside:** getting a mask, face shield and quarantine pass for an errand to the town's convenience store; the plaza and the Octagon, with a flashback.
4. **The Chat:** the group chat comes back to life, with a typing illusion and videos; a dance-practice flashback with a small rhythm segment.
5. **The Silence:** months pass.
6. **Back:** 2022, face-to-face classes, the Octagon at sunset; the ending and credits.

## Project layout

```
index.html          entry point (plain <script> tags, works from file://)
css/style.css       UI, phone, menus
js/util.js          helpers + UI strings (Filipino / English)
js/audio.js         Web Audio: generated music, sound effects, ambience
js/art.js           2D drawing helpers
js/chars.js         rigged 2D characters (anime / cel-shaded line art)
js/bgs.js           procedural fallback backgrounds
js/scenes.js        pre-rendered backgrounds + animated overlays and lighting
js/race.js          Buhangin Rush pseudo-3D racer
js/phone.js         phone apps: Kabarkada feed, Usap chat, lock screen
js/engine.js        renderer, camera, dialogue, choices, exploration, save, pause
js/story.js         opening + chapters 1–3
js/story2.js        chapters 4–6 + ending
js/main.js          boot, menu, credits, story runner
assets/bg/          backgrounds rendered in Blender (see tools/blender)
tools/blender/      Blender (bpy) scripts that build and render every location
tools/test/         automated Playwright playthrough
```

### Re-rendering backgrounds

Requires Blender 4.x or newer with Cycles. Example:

```bash
cd tools/blender
./queue.sh "plaza 2018" "octagon 2022" "school classroom_2018"
```

`PD_SAMPLES` (default 32) sets the sample count.

### Automated test

```bash
node tools/test/autoplay.js ch1
```

This plays the whole game with a bot in headless Chromium (Playwright), saves screenshots of each location and reports any console errors.

## Credits and notes

- A game by Straw0127 (concept, direction and creative decisions). The story writing, programming, characters, animation, backgrounds and music were produced with Claude Code (Anthropic), an AI coding assistant, under that direction.
- Backgrounds: original 3D scenes modelled with scripts and rendered in Blender. They are inspired by the feel of a Nueva Ecija town: rice fields, the Maharlika highway, the plaza, a red-brick church and the Sierra Madre.
- Music and sound: original, synthesized live with the Web Audio API. No audio files.
- No third-party assets, fonts or libraries are used in the game. Vehicles, products, store signs, the ECASH logo and the flag are original drawings in `js/props.js`, exported one file per item to `assets/<category>/` by `node tools/export_assets.js`.
- All brands in the game (PALAGI MART, ECASH, Botika San Roque, Panaderia Maligaya, the snack and drink names) are fictional.
- All characters, schools, businesses, apps and place names are fictional.
