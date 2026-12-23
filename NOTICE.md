# Notice

**Filament shelf (SpoolSwitch)** is a modified version of the **Filament shelf** tool from
[Thingport](https://github.com/TautvydasDerzinskas/Thingport), by Tautvydas Derzinskas and the Thingport contributors.

- Upstream: <https://github.com/TautvydasDerzinskas/Thingport/tree/main/tools/filament-shelf>
- Copied from upstream commit `01d42732be7b1ef9d0ae8dd6589eaeda333666dd` (2026-12-20), tool version 1.0.2.
- Licence: GNU Affero General Public License v3.0 only (`AGPL-3.0-only`), the same as Thingport. The full text is in
  [`LICENSE`](LICENSE).

## Changes from upstream

Under section 5 of the AGPL, this file records that the work has been modified:

- 2026-12-20 (homerjatmoes): tool renamed to "Filament shelf (SpoolSwitch)", author and version changed in
  `source/tool.base.json` and rebuilt into `tool.json`, so it can be installed beside the original without confusion.
  Added `LICENSE`, this `NOTICE.md` and the fork section at the top of `README.md`. No changes to the tool's code yet.
- 2026-12-20 (homerjatmoes): added `install/install-in-browser.js`, which installs the tool as a user's own tool.
- 2026-12-20 (homerjatmoes): replaced `source/icon.svg` with the SpoolSwitch shelf icon and rebuilt `tool.json`.
- 2026-12-20 (homerjatmoes): added the SpoolSwitch sync: `source/spoolswitch.js` and its tests
  (`source/test_spoolswitch.mjs`), a **Sync** button in `tool.html`, its handler and import in `source/window.js`, a
  `sync` icon in `source/parts.js`, `spoolswitch.js` in `source/build.mjs`, the SpoolSwitch hosts and a new
  description and version (1.0.2-ss.2) in `source/tool.base.json`, and `sync.*` labels in `locales/en.json`.
- 2026-12-20 (homerjatmoes): the SpoolSwitch address is no longer built in. `source/spoolswitch.js` ships an
  empty list and `source/tool.base.json` no hosts; `install/install-in-browser.js` asks for the address(es) and puts
  them in both when it installs. Version 1.0.2-ss.3. README rewritten for installing with your own SpoolSwitch.
- 2026-12-20 (homerjatmoes): README screenshots in `docs/`. `docs/admin-users-own-tools.png` is cropped and
  highlighted from Thingport's `frontend/src/assets/screenshots/dark/30_admin_tools.png` (AGPL-3.0).
- 2026-12-22 (homerjatmoes): spools wound in several colors (dual-color, gradient, rainbow). A synced spool keeps every
  color Spoolman has in `colors`, and `gradient` where they run into each other; its card shows them all, the color
  filter finds it under each, and it no longer matches a filament of a single color. In `source/shelf.js`,
  `source/spoolswitch.js`, `source/parts.js` and `source/window.js`, with a test. Version 1.0.2-ss.4.
- 2026-12-22 (homerjatmoes): see-through filament. A synced spool whose color has an opacity in Spoolman keeps it in
  `opacity`, shows over a checkerboard and doesn't match a solid color. Same files. Version 1.0.2-ss.5.
- 2026-12-23 (homerjatmoes): colour names and the shelf's colour-filter buckets go by hue first, then lightness and
  chroma (OKLCH), instead of the nearest of the named colours by CIEDE2000, which put pure blue under purple, dark
  blues under black and pale blues under white. Added the `indigo` name (`colour.indigo` in every locale). In
  `source/colour.js`, with a test. Version 1.0.2-ss.6.
