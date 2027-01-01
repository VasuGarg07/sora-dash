# City files

The files in `assets/cities` were exported once from the original three.js game and do not need rebuilding.

To rebuild them: apply `export.patch` to a copy of the original, add `export_page.js` as `src/dev_export.js`, call `exportCity(id, 4)` in the page with a small local server on port 9400 that saves what it posts, then run `pack.mjs`, `prepare.gd`, a Godot import and `build.gd`. `islands.gd`, `mountains.gd`, `fuji.gd` and `tower.gd` make the Okinawa hills, the Hokkaido mountains, Mt. Fuji and Tokyo Tower.
