> **This is a fork.** *Filament shelf (SpoolSwitch)* is a modified copy of Thingport's **Filament shelf** tool, by
> Tautvydas Derzinskas and the [Thingport](https://github.com/TautvydasDerzinskas/Thingport) contributors, licensed
> under [AGPL-3.0-only](LICENSE). It adds a read-only **Sync** that fills the shelf from a
> [SpoolSwitch](https://github.com/homerjatmoes/spoolswitch) server (your Spoolman spools), keeping multicolor and
> see-through filament as such. See [`NOTICE.md`](NOTICE.md) for the upstream commit and the list of changes.
> Current version: 1.0.2-ss.6. The original tool's description follows unchanged.

## What you need

- **Thingport**, with **Administration → Tools → Users' own tools** turned on (an admin does this once):

  ![Administration → Tools, with Users' own tools switched on](docs/admin-users-own-tools.png)

  <sub>Screenshot from Thingport's own documentation (AGPL-3.0), highlighted.</sub>
- **[SpoolSwitch](https://github.com/homerjatmoes/spoolswitch)** in front of your Spoolman, at a version with the
  read-only `GET /api/export/spools`. Open `<your SpoolSwitch address>/api/export/spools` in a browser: it should show
  JSON starting `{"source":"spoolswitch"`. For multicolor and see-through spools, use SpoolSwitch from 2026-12-22 on
  (v1.3.0 or later shows its version in its header): its export carries every color, their opacity and
  `color_direction`. With an older one those spools sync as their first color.
- An address for SpoolSwitch that **the Thingport server** can reach. The request is made by Thingport's backend, not
  your browser. On Unraid, a container on `br0` with its own IP usually can't be reached from other containers unless
  **Settings → Docker → Host access to custom networks** is on, so a reverse-proxy address may be the one that works.
  A login page in front of SpoolSwitch blocks it too: the sync sends no credentials.

## Installing and updating

1. Open your Thingport in the browser, signed in, and open the developer console (F12 → **Console**). Chrome may ask
   you to type `allow pasting` first.
2. Paste this line and press Enter:
   ```js
   fetch("https://raw.githubusercontent.com/homerjatmoes/thingport-spoolswitch-shelf/main/install/install-in-browser.js").then(r => r.text()).then(eval)
   ```
   or paste the whole of [`install/install-in-browser.js`](install/install-in-browser.js).
3. It asks for your SpoolSwitch address: one, or several separated by commas, tried in order (for example a LAN address
   and then a public one). Cancel installs nothing.
4. The console says `Installed "Filament shelf (SpoolSwitch)" …`. Reload the page: the tool is on the Tools page, and
   models get its **Filaments** tab and badge.
5. Open it and press **Sync**, beside **Add spool**:

   ![The Sync button beside Add spool](docs/sync-button.png)

Run the same line again to update. It offers the address you gave last time (kept in that browser), replaces the tool
and keeps its spools. To change the address, run it and type the new one. After an update, press **Sync** once so
synced spools pick up anything the new version reads from SpoolSwitch.

The address goes into two places when you install: the tool's allowed `hosts` (Thingport only lets a tool reach the
hosts it declares, fixed when it's saved) and the list Sync tries. That's why it's asked by the installer rather than
set inside the tool. The repository's copy has no address in it. Thingport's own tool editor can't carry the Filaments
tab and badge settings, so pasting the files there by hand loses them.

## Syncing from SpoolSwitch

![The shelf after a sync: one card per Spoolman spool, with brand, material, grams left and the Spoolman id and location](docs/shelf-synced.png)

<sub>Sample spools, drawn by the tool itself in Thingport's dark theme.</sub>

**Sync** (beside **Add spool**) reads the active spools from SpoolSwitch and puts each on your shelf: brand,
material, the Spoolman filament name, color, grams left, and a note with the Spoolman id and location. Sync again to
update weights and locations; spools archived or deleted in Spoolman are taken off. Spools you add by hand are never
touched. A synced spool edited here goes back to Spoolman's version on the next sync. Sync only reads: nothing is
written to SpoolSwitch or Spoolman.

A dual-color, gradient or rainbow spool shows all its colors when its filament is set to multicolor in Spoolman. It
prints none of them on its own, so it doesn't count as having a single-color filament a model needs.

Colors are named and filtered by hue first, so blues stay blue, dark purple reads as indigo and silvers file under
gray (the original tool's nearest-color measure got these wrong).

A clear or tinted spool shows as see-through when its color has an opacity in Spoolman (0 for clear), and doesn't count
as a solid color either.

When there are several addresses, the one that answered is tried first next time. If none answers, the message lists
why each failed. The fill bar on a card assumes a 1 kg spool, so a full 250 g spool looks a quarter full; the grams on
the card are exact.

---

# Filament shelf

The household's filament spools on one shelf. Everyone adds the spools they have, and every model's page shows which
filaments it needs and who has them, so a multicolour print starts with the right spools in hand.

- **The shelf** is the tool's window: a card per spool with its colour, brand, owner and how much is left. Filter it by
  person, material, brand and colour. Your own cards have a ⋮ menu (or right-click): **Edit**, **Used up** and
  **Remove**; everyone else's are read only. The people button beside **Add spool** picks whom your spools and your
  edits reach: everyone who can use tools, or only the people you choose; it shows a lock while only you see them.
- **The Filaments tab** on a model's page lists what the picked print profile needs, with a column per person naming
  their spool that matches: **Has it**, **≈ Close**, or nothing. The picker switches between the model's profiles.
  **Edit** changes the picked profile's list in place, on every copy of the model, for everyone who sees what you
  share; the model's other profiles keep theirs. A sync or a metadata refresh never touches an edit; **Reset to
  profile** goes back to the profile's filaments.
- **The badge** in the corner of the model's picture is a ring filled by how many of the filaments the household has.
  Click it to see who has each one, and **Details** for the tab.
- Opened from a model, the shelf also shows what the model needs and offers **Add what this model needs**, one spool
  after another, filled in from the profile.

The filaments come from the print profile Thingport already keeps for the file, so nothing is typed in per model.

## How matching works

- **Material**, by family: PLA, PLA Basic, PLA Matte, PLA+ and Silk PLA are all PLA; PETG HF and PETG-CF are PETG; the
  same goes for ABS, ASA, TPU, PC, PA (nylon), PVA and HIPS. Any other name matches only itself. A filament with no
  material matches any.
- **Colour**, by how different the two look (CIEDE2000): up to 6 is the same, up to 15 is close, anything more doesn't
  match. A filament with no colour matches any colour of its material.
- Each person's best spool wins: the same before close, then the nearer colour. A close spool counts towards a person's
  "2 of 3".

## What it keeps

Everything stays in Thingport, through `thingport.shared`: it reaches no outside service and lists no hosts. Each entry
is its writer's, and every entry read is checked, so a malformed one is skipped. An entry reaches whom its writer
picked with the people button, spools and edits alike: someone who limits theirs limits their edits too, and the
others see the profile's filaments, or an edit they can see.

- `spool:<id>`, one per spool: `{ brand, line, material, colorName, color, left, grams, note }`, with `color` as
  `#RRGGBB`, `left` as `full`, `half`, `low` or null, and `grams` when the spool was weighed.
- `needs:<model id>:<hash>`, one profile's filaments as someone edited them, tied to the model so its copies find it:
  `{ profile, filaments: [{ type, color, grams }] }`, or `{ profile, filaments: null }` once someone resets it.
  `profile` is `profile:<provider's id>`, the same in every copy, or `file:<folder>/<file name>` (`file:<file name>`
  at the top) for a 3MF that isn't a provider's profile. The newest entry for the profile, whoever wrote it, is the one in force.

## For tool authors

The tool shows a window, a tab and a mark on the picture (`modelPage` in its metadata) working together through
`thingport.shared` and `onChange`:

- `source/colour.js`: hex colours, CIEDE2000 and a plain name for a colour.
- `source/shelf.js`: spools, material families, a model's filaments and the matching (tested in
  `source/test_shelf.mjs`).
- `source/parts.js`: the styles, icons, avatars and sentences the window and the parts share.
- `source/tab.js` (`modelTab`), `source/badge.js` (`modelImage`) and `source/window.js` (the default export).

Build after changing `source/`: `node source/build.mjs`, then `node source/test_shelf.mjs`.
