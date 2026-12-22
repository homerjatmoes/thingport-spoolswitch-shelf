// SpoolSwitch: fills the reader's shelf from a SpoolSwitch server, which keeps the household's Spoolman spools.
// Added in this fork (see NOTICE.md). Read only: nothing here writes to SpoolSwitch or Spoolman.
//
// Each Spoolman spool becomes one of the reader's spools under its own key, spool:ss-<Spoolman id>, so a sync updates
// the ones it made, takes off the ones Spoolman no longer has (archived or deleted), and never touches a spool added by
// hand. A synced spool edited here is put back as Spoolman has it on the next sync: Spoolman is where it's kept.

import { normaliseHex } from "./colour.js";
import { MAX_GRAMS, opacityOf, SPOOL, spoolValue } from "./shelf.js";

/** The key of a spool a sync made. */
export const SYNCED = `${SPOOL}ss-`;
export const syncedKey = (id) => `${SYNCED}${id}`;
export const isSynced = (key) => typeof key === "string" && key.startsWith(SYNCED);

/** Where SpoolSwitch is tried, in order. Empty in the repository: install/install-in-browser.js asks for the
 *  address(es), puts them here and in the metadata's `hosts`, which Thingport fixes when the tool is saved. The one
 *  that answered last is tried first next time. The installer looks for this line exactly; keep it on one line. */
export const SPOOLSWITCH_URLS = [] /* set by the installer */;
export const URL_KEY = "spoolswitch.url";

const text = (value, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** A spool as the shelf stores it, from one SpoolSwitch exports; null when it can't be one. */
export function shelfValue(spool) {
  if (!spool || !Number.isInteger(spool.id)) return null;
  const colors = (Array.isArray(spool.colors) ? spool.colors : []).map((c) => normaliseHex(String(c))).filter(Boolean);
  const grams = Number.isFinite(spool.remaining_g) ? Math.max(0, Math.min(MAX_GRAMS, Math.round(spool.remaining_g))) : null;
  const where = text(spool.location);
  return spoolValue({
    brand: text(spool.brand),
    line: "",
    material: text(spool.material) || "Other",
    colorName: text(spool.name),
    color: colors[0] || "#FFFFFF",
    colors,
    opacity: colors.length === 1 ? opacityOf(String(spool.colors.find((c) => normaliseHex(String(c))))) : 1,
    gradient: spool.color_direction === "longitudinal",
    grams,
    note: `Spoolman #${spool.id}${where ? ` · ${where}` : ""}`,
  });
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** What a sync changes: spools to save (new or different) and keys to take off, against the reader's own entries. */
export function syncPlan(exported, mine) {
  const have = new Map(mine.filter((entry) => isSynced(entry.key)).map((entry) => [entry.key, entry.value]));
  const set = [];
  const keep = new Set();
  for (const spool of exported) {
    const value = shelfValue(spool);
    if (!value) continue;
    const key = syncedKey(spool.id);
    keep.add(key);
    if (!have.has(key)) set.push({ key, value, added: true });
    else if (!same(have.get(key), value)) set.push({ key, value, added: false });
  }
  const remove = [...have.keys()].filter((key) => !keep.has(key));
  return { set, remove, total: keep.size };
}

/** The spools SpoolSwitch exports, from the first address that answers. */
export async function fetchExport(thingport, urls = SPOOLSWITCH_URLS) {
  if (!urls.length) throw new Error("No SpoolSwitch address set: run the installer again and enter it");
  const remembered = await thingport.storage.get(URL_KEY).catch(() => null);
  const order = [...new Set([remembered, ...urls].filter((url) => urls.includes(url)))];
  const failures = [];
  for (const base of order) {
    try {
      const res = await thingport.fetch(`${base}/api/export/spools`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = JSON.parse(await res.text());
      if (body?.source !== "spoolswitch" || !Array.isArray(body.spools)) throw new Error("not a SpoolSwitch answer");
      if (remembered !== base) await thingport.storage.set(URL_KEY, base).catch(() => {});
      return { base, spools: body.spools };
    } catch (error) {
      failures.push(`${base}: ${error?.message || error}`);
    }
  }
  throw new Error(`SpoolSwitch didn't answer (${failures.join("; ")})`);
}
