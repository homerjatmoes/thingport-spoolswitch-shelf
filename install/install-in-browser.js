// Installs "Filament shelf (SpoolSwitch)" as one of your own Thingport tools.
//
// Why a script: Thingport's tool editor has no place for the model-page parts (the Filaments tab and the badge), so
// pasting the files into it would lose them. This saves the whole tool the way the editor does, through Thingport's
// own PUT /api/tools, signed in as you.
//
// How: open your Thingport in the browser and sign in, open the developer console (F12 → Console), paste this whole
// file and press Enter. Run it again to update; it replaces the tool with the same slug and keeps its data.
//
// It reads the tool's files from GitHub at REF and sends them only to the Thingport page you run it on.
(async () => {
  const REPO = "homerjatmoes/thingport-spoolswitch-shelf";
  const REF = "main"; // a branch, tag or commit
  const SLUG = "filament-shelf-spoolswitch";

  const raw = (path) => `https://raw.githubusercontent.com/${REPO}/${REF}/${path}`;
  const get = async (path, as = "text") => {
    const res = await fetch(raw(path), { cache: "no-store" });
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
    return as === "json" ? res.json() : res.text();
  };

  const token = localStorage.getItem("thingport_auth_token");
  if (!token) throw new Error("Not signed in: open Thingport, sign in, then run this on its page.");

  const manifest = await get("tool.json", "json");
  delete manifest.screenshots; // pictures for admins of the repository tool; an own tool has nowhere to keep them
  const [script, html] = await Promise.all([get("tool.js"), get("tool.html")]);
  const locales = {};
  for (const code of manifest.locales ?? ["en"]) locales[code] = await get(`locales/${code}.json`, "json");

  const res = await fetch("/api/tools", {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ slug: SLUG, metadata: JSON.stringify(manifest), script, html, locales }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Thingport refused it (HTTP ${res.status}): ${body.error ?? body.message ?? JSON.stringify(body)}`);
  console.log(`Installed "${body.manifest?.name ?? manifest.name}" ${manifest.version} as ${SLUG}. Open Tools in the sidebar.`);
})();
