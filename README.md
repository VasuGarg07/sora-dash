# Sora Dash

An anime-style endless runner through five Japanese cities, made with Godot 4.8.

Dodge traffic, slide under gates, collect coins and unlock new runners and cities while the day moves from morning to night.

## Features

- Five cities with 18 districts, each with its own obstacles, sky and wildlife
- Weather that suits each city: petals, maple leaves, snow and rain, with wet roads only when it rains
- A continuous morning, day, evening and night cycle with moving shadows
- Six runners with anime shading and moving hair and clothes, unlocked with coins
- Six power-ups: magnet, shield, super jump, double score, slow motion and fever
- Ray-marched clouds and mist, wave simulation, screen-space reflections and manga-style effects
- Keyboard and touch controls

## Cities

| City | Setting | Price |
|---|---|---|
| Tokyo | Neon streets and cherry blossoms | Free |
| Okinawa | Coral sea, palms and red-roofed villages | 500 coins |
| Hokkaido | Snowy canal town, ski village and northern lights | 1,000 coins |
| Shirakawa | Rice terraces and thatched farmhouses | 2,000 coins |
| Kyoto | Temple gardens, torii gates and autumn maples | 3,000 coins |

Locked cities can be visited from the menu before buying them.

## Running the game

1. Download [Godot 4.8](https://godotengine.org/download) (the standard version, not .NET).
2. Clone the `godot` branch:

   ```sh
   git clone --branch godot --single-branch https://github.com/VasuGarg07/sora-dash.git
   ```

3. Open `project.godot` in Godot. The first start takes a minute while it imports the assets.
4. Press F5.

On Windows, `play.cmd` starts the game directly when the Godot folder sits next to this one. Open the project in Godot once before using it.

The game uses the Forward+ renderer with Direct3D 12, so it needs a graphics card with Direct3D 12 support.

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
| `src/game` | Game flow, track, runner control, camera, powers and wallet |
| `src/player` | Runner models, animation, hair and clothes movement |
| `src/render` | Light, sky, clouds, surfaces and screen effects |
| `src/stages` | One folder per city: its special surfaces and moving life |
| `src/world` | Particles and weather |
| `src/comic` | Manga effects and sound words |
| `src/ui` | Menus and score display |
| `src/audio` | Music and sound effects |
| `tools` | Scripts that build the city files |
| `docs` | How it is built, and the checklist against the original |

## Testing

Options after `--` help with testing, for example:

```sh
godot --path . -- --city=kyoto --clock=0.5 --autoplay --god --bench=30
```

| Option | Meaning |
|---|---|
| `--city=NAME` | Open any city without unlocking it |
| `--clock=0.5` | Start time: 0 day, 0.25 evening, 0.5 night, 0.75 morning |
| `--weather=N`, `--district=N` | Choose the weather or district |
| `--autoplay`, `--god` | Let the game play itself, never crash |
| `--bench=SECONDS` | Measure frame times, then quit |

## Credits

- Made by Vasu Garg
- Characters: VRoid Project sample models (Sendagaya Shino, Sendagaya Shibu, Victoria Rubin, Vita, Vivi, HairSample Female), CC0, via [madjin/vrm-samples](https://github.com/madjin/vrm-samples)
- Runner shading: based on MToon from [three-vrm](https://github.com/pixiv/three-vrm) by pixiv, MIT
- Materials and sky lighting: [Poly Haven](https://polyhaven.com), CC0
- Manga effects: based on [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) by Justin Finkelman, MIT
- Sound effects: Plinkfx, CC0
- Music: rendered with Tone.js, MIT
- Confetti: based on canvas-confetti, ISC
- Icons: [Lucide](https://lucide.dev), ISC, and [Simple Icons](https://simpleicons.org), CC0
- Fonts: Lilita One, Baloo 2, Bangers, Bungee, Dela Gothic One, Reggae One and Mochiy Pop One, SIL Open Font License, via Fontsource
