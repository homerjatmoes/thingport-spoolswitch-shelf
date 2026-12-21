// Installs "Filament shelf (SpoolSwitch)" as one of your own Thingport tools.
//
// Why a script: Thingport's tool editor has no place for the model-page parts (the Filaments tab and the badge), so
// pasting the files into it would lose them. This saves the whole tool the way the editor does, through Thingport's
// own PUT /api/tools, signed in as you.
//
// How: open your Thingport in the browser and sign in, open the developer console (F12 → Console) and paste this
// whole file, or this one line, and press Enter:
//   fetch("https://raw.githubusercontent.com/homerjatmoes/thingport-spoolswitch-shelf/main/install/install-in-browser.js").then(r => r.text()).then(eval)
// It asks for your SpoolSwitch address(es) and remembers them in this browser. Run it again to update; it replaces
// the tool with the same slug and keeps its spools.
//
// It reads the tool's files from GitHub at REF and sends them only to the Thingport page you run it on.
(async () => {
  const REPO = "homerjatmoes/thingport-spoolswitch-shelf";
  const REF = "main"; // a branch, tag or commit
  const SLUG = "filament-shelf-spoolswitch";
  const REMEMBER = "spoolswitch-shelf.urls";
  const MARKER = "export const SPOOLSWITCH_URLS = [] /* set by the installer */;";

  const raw = (path) => `https://raw.githubusercontent.com/${REPO}/${REF}/${path}`;
  const get = async (path, as = "text") => {
    const res = await fetch(raw(path), { cache: "no-store" });
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
    return as === "json" ? res.json() : res.text();
  };

  const token = localStorage.getItem("thingport_auth_token");
  if (!token) throw new Error("Not signed in: open Thingport, sign in, then run this on its page.");

  // Where SpoolSwitch is: one address or several, tried in order (e.g. a LAN address, then a public one).
  const answer = prompt(
    "SpoolSwitch address(es), comma-separated, tried in order.\nExample: http://192.168.1.20:8099, https://spoolswitch.example.com",
    localStorage.getItem(REMEMBER) ?? "",
  );
  if (answer === null) return console.log("Cancelled: nothing was installed.");
  const urls = [];
  for (const part of answer.split(",").map((s) => s.trim()).filter(Boolean)) {
    let url;
    try {
      url = new URL(part);
    } catch {
      throw new Error(`"${part}" isn't an address. Use the form http://host:port or https://host`);
    }
    if (!/^https?:$/.test(url.protocol)) throw new Error(`"${part}" must start with http:// or https://`);
    if (url.hostname.startsWith("[")) throw new Error(`"${part}": Thingport doesn't take IPv6 addresses as hosts`);
    const base = url.origin;
    if (!urls.includes(base)) urls.push(base);
  }
  if (!urls.length) throw new Error("No address given: nothing was installed.");
  if (urls.length > 20) throw new Error("At most 20 addresses.");

  const manifest = await get("tool.json", "json");
  delete manifest.screenshots; // pictures for admins of the repository tool; an own tool has nowhere to keep them
  manifest.hosts = urls.map((u) => new URL(u).host); // host, with :port when the address has one
  let [script, html] = await Promise.all([get("tool.js"), get("tool.html")]);
  if (script.split(MARKER).length !== 2) throw new Error("This version of tool.js has no place for the address.");
  script = script.replace(MARKER, `export const SPOOLSWITCH_URLS = ${JSON.stringify(urls)};`);
  const locales = {};
  for (const code of manifest.locales ?? ["en"]) locales[code] = await get(`locales/${code}.json`, "json");

  const res = await fetch("/api/tools", {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ slug: SLUG, metadata: JSON.stringify(manifest), script, html, locales }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Thingport refused it (HTTP ${res.status}): ${body.error ?? body.message ?? JSON.stringify(body)}`);
  localStorage.setItem(REMEMBER, urls.join(", "));
  console.log(
    `Installed "${body.manifest?.name ?? manifest.name}" ${manifest.version} as ${SLUG}, syncing from ${urls.join(" then ")}. Reload the page.`,
  );
})();
