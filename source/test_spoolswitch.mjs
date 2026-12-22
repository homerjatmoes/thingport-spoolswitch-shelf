// Tests for the SpoolSwitch sync (this fork): node --test source/test_spoolswitch.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { grade, isSpool } from "./shelf.js";
import { fetchExport, shelfValue, syncPlan, syncedKey, URL_KEY } from "./spoolswitch.js";

const ss = (id, more = {}) => ({
  id, brand: "Polymaker", material: "PETG", name: "PolyLite PETG Black", colors: ["#1a1a1a"],
  remaining_g: 812.4, initial_g: 1000, location: "Q2 1", code: null, ...more,
});

test("a SpoolSwitch spool becomes a valid shelf spool", () => {
  const v = shelfValue(ss(7));
  assert.ok(isSpool(v));
  assert.deepEqual(v, { brand: "Polymaker", line: "", material: "PETG", colorName: "PolyLite PETG Black",
    color: "#1A1A1A", left: null, grams: 812, note: "Spoolman #7 · Q2 1" });
});

test("missing parts fall back to something the shelf accepts", () => {
  const v = shelfValue({ id: 3, brand: null, material: "", name: "", colors: [], remaining_g: null, location: "" });
  assert.ok(isSpool(v));
  assert.equal(v.material, "Other");
  assert.equal(v.color, "#FFFFFF");
  assert.equal(v.grams, null);
  assert.equal(v.note, "Spoolman #3");
  assert.equal(shelfValue({ id: "x" }), null);
  assert.equal(shelfValue(ss(1, { remaining_g: -5 })).grams, 0);
});

test("a sync adds, updates and removes only its own spools", () => {
  const mine = [
    { key: syncedKey(1), value: shelfValue(ss(1)) },                        // unchanged
    { key: syncedKey(2), value: shelfValue(ss(2, { remaining_g: 900 })) },  // weight changed since
    { key: syncedKey(9), value: shelfValue(ss(9)) },                        // gone from Spoolman
    { key: "spool:abc123", value: shelfValue(ss(50)) },                     // added by hand: never touched
  ];
  const plan = syncPlan([ss(1), ss(2, { remaining_g: 400 }), ss(3)], mine);
  assert.deepEqual(plan.set.map((c) => [c.key, c.added]), [[syncedKey(2), false], [syncedKey(3), true]]);
  assert.equal(plan.set[0].value.grams, 400);
  assert.deepEqual(plan.remove, [syncedKey(9)]);
  assert.equal(plan.total, 3);
  assert.deepEqual(syncPlan([ss(1)], [{ key: syncedKey(1), value: shelfValue(ss(1)) }]), { set: [], remove: [], total: 1 });
});

test("fetchExport falls back to the next address and remembers the one that answered", async () => {
  const store = new Map();
  const asked = [];
  const tp = {
    storage: { get: async (k) => store.get(k) ?? null, set: async (k, v) => store.set(k, v) },
    fetch: async (url) => {
      asked.push(url);
      if (url.startsWith("http://lan")) throw new Error("didn't answer");
      return { ok: true, status: 200, text: async () => JSON.stringify({ source: "spoolswitch", version: 1, spools: [ss(1)] }) };
    },
  };
  const urls = ["http://lan:8099", "https://pub"];
  const r = await fetchExport(tp, urls);
  assert.equal(r.base, "https://pub");
  assert.equal(store.get(URL_KEY), "https://pub");
  asked.length = 0;
  await fetchExport(tp, urls);
  assert.deepEqual(asked, ["https://pub/api/export/spools"]);  // remembered one first
  tp.fetch = async () => ({ ok: false, status: 502, text: async () => "" });
  await assert.rejects(fetchExport(tp, urls), /didn't answer.*HTTP 502/);
});

test("with no address installed, sync says so instead of trying anything", async () => {
  const tp = { storage: { get: async () => null, set: async () => {} }, fetch: async () => assert.fail("fetched") };
  await assert.rejects(fetchExport(tp, []), /No SpoolSwitch address set/);
});

test("a dual-color or gradient spool keeps every color, and stands in for none of them alone", () => {
  const dual = shelfValue(ss(4, { material: "PLA", colors: ["#c02020", "#2030C0"], color_direction: "longitudinal" }));
  assert.ok(isSpool(dual));
  assert.deepEqual([dual.color, dual.colors, dual.gradient], ["#C02020", ["#C02020", "#2030C0"], true]);
  assert.equal(grade({ type: "PLA", color: "#C02020" }, dual), null);
  assert.equal(grade({ type: "PLA", color: null }, dual).grade, "same");
  assert.equal("gradient" in shelfValue(ss(4, { colors: ["#c02020", "#2030C0"], color_direction: "coaxial" })), false);
  assert.equal("colors" in shelfValue(ss(4)), false);
  assert.equal(isSpool({ ...dual, colors: ["red", "x"] }), false);
  assert.equal(syncPlan([ss(4, { colors: ["#1A1A1A", "#2030C0"] })], [{ key: syncedKey(4), value: shelfValue(ss(4)) }]).set.length, 1);
});

test("a clear or tinted spool keeps its opacity and never passes for a solid color", () => {
  const clear = shelfValue(ss(1, { colors: ["#FFFFFF00"] }));
  assert.ok(isSpool(clear));
  assert.deepEqual([clear.color, clear.opacity], ["#FFFFFF", 0]);
  assert.equal(grade({ type: "PETG", color: "#FFFFFF" }, clear), null);
  assert.equal(grade({ type: "PETG", color: null }, clear).grade, "same");
  assert.equal(shelfValue(ss(1, { colors: ["#00AEEF80"] })).opacity, 0.5);
  assert.equal("opacity" in shelfValue(ss(1, { colors: ["#FFFFFFFF"] })), false);
  assert.equal(isSpool({ ...clear, opacity: "0" }), false);
});
