# Sora Dash

An anime-style endless runner through a procedurally generated Tokyo, built with Three.js and Vite.

Dodge traffic, slide under gates, collect coins and unlock new runners while the city moves from morning to night.

## Features

- Four city districts put together from rules, so the street keeps changing as you run
- A continuous morning, day, evening and night cycle that carries on from the menu into the run
- Six runners, unlocked with coins you collect
- Six power-ups: magnet, shield, super jump, double score, slow motion and fever
- Wet-road reflections, volumetric clouds and manga-style effects
- Keyboard and touch controls
- Installable as an app and playable offline after the first visit

## Requirements

- [Node.js](https://nodejs.org) 20.19 or later in the 20.x line, or 22.12 or later
- A browser with WebGL 2

## Installation

```sh
git clone https://github.com/VasuGarg07/anime-gacha-runner.git
cd anime-gacha-runner
npm install
```

The character models and materials are part of the repository (about 113 MB), so the first clone can take a while.

## Running the game

```sh
npm run dev
```

Then open http://localhost:5173.

## Production build

```sh
npm run build
npm run preview
```

The finished files are written to `dist`. They are static, so any static host such as Vercel can serve them.

Installing the game as an app and playing offline only work in the production build, not in `npm run dev`.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Change lane | Left / Right or A / D | Swipe left / right |
| Jump | Up, W or Space | Swipe up |
| Slide | Down or S | Swipe down |
| Pause | P or Esc | Pause button |
| Mute | M | Sound button on the menu |
| Start | Enter | RUN button |

## Project structure

| Folder | Contents |
|---|---|
| `src/art` | Materials, shapes and painted textures |
| `src/audio` | Music and sound effects |
| `src/core` | Rendering, camera and input |
| `src/flora` | Growth rules for trees and plants |
| `src/player` | Runners and their animation |
| `src/stages` | City stages and their districts |
| `src/ui` | Menus, score display and fonts |
| `src/world` | Track, pacing, sky, time of day and particles |

An early Okinawa coast can be previewed at http://localhost:5173/?stage=okinawa.

## Credits

Made by Vasu Garg: [GitHub](https://github.com/VasuGarg07), [X](https://x.com/_vasugarg_)

- Characters: VRoid Project sample models, CC0
- Materials and sky lighting: [Poly Haven](https://polyhaven.com), CC0
- Manga effects: [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) by Justin Finkelman, MIT
- Libraries: Three.js, three-vrm, Tone.js, Plinkfx, canvas-confetti, Lucide, Simple Icons and vite-plugin-pwa
- Fonts: Lilita One, Baloo 2, Bangers, Bungee, Dela Gothic One, Reggae One and Mochiy Pop One, via Fontsource

Asset sources are listed in [public/CREDITS.md](public/CREDITS.md).
