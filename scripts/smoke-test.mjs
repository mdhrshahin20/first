// Smoke test for the profile API, public page and share image. No packages needed.
//
// Start the server with a TEMPORARY data folder, then run this against it (PowerShell):
//   $env:FIRSTS_DB_FILE = "$env:TEMP\firsts-smoke\firsts.db"
//   npm run build; npm start
//   node scripts/smoke-test.mjs http://localhost:3000
//
// Daily totals and viewer counts stay after its profiles are deleted: another reason to use a temporary folder.
// It creates and deletes its own profiles. It stays under the rate limits for a few runs;
// restart the server if you start to see 429.
import assert from "node:assert/strict";

const BASE = (process.argv[2] ?? process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

const entry = (key, extra) => ({ id: `${key}-1`, key, label: "", emoji: "", answer: "", year: "", story: "", show: true, ...extra });
const profile = (extra = {}) => ({
  name: "Smoke Test",
  photo: null,
  avatarEmoji: "😎",
  titleId: "memory-collector",
  customTitle: "",
  tagline: "",
  theme: "idcard",
  lang: "en",
  visibility: "public",
  entries: [
    entry("custom", { id: "shown", label: "Shown", answer: "visible-answer" }),
    entry("custom", { id: "hidden", label: "Hidden", answer: "secret-answer", show: false }),
    entry("custom", { id: "empty", label: "Empty" }),
  ],
  ...extra,
});

const jpeg = (size) => {
  const b = Buffer.alloc(size, 1);
  b.set([0xff, 0xd8, 0xff]);
  return b;
};
const isPng = (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));

async function call(method, path, { token, body, type = "application/json" } = {}) {
  const headers = {};
  if (token) headers["x-edit-token"] = token;
  if (body !== undefined) headers["Content-Type"] = type;
  const res = await fetch(BASE + path, { method, headers, body });
  const bytes = Buffer.from(await res.arrayBuffer());
  let json;
  try { json = JSON.parse(bytes.toString("utf8")); } catch { json = undefined; }
  return { status: res.status, headers: res.headers, bytes, text: bytes.toString("utf8"), json };
}

let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    console.log(`  ok    ${name}`);
  } catch (e) {
    failed++;
    console.log(`  FAIL  ${name}\n        ${e.message.split("\n").join("\n        ")}`);
  }
}

console.log(`Smoke test against ${BASE}`);

let slug, token;
const api = () => `/api/profiles/${slug}`;

await check("F1 create returns slug and token", async () => {
  const r = await call("POST", "/api/profiles", { body: JSON.stringify(profile()) });
  assert.equal(r.status, 201);
  assert.match(r.json.slug, /^smoke-test-[abcdefghjkmnpqrstuvwxyz23456789]{5}$/);
  assert.match(r.json.token, /^[A-Za-z0-9_-]{32}$/);
  ({ slug, token } = r.json);
});
if (!slug) {
  console.log("Cannot continue without a profile.");
  process.exit(1);
}

await check("F2 owner reads the full profile", async () => {
  const r = await call("GET", api(), { token });
  assert.equal(r.status, 200);
  assert.equal(r.json.owner, true);
  assert.deepEqual(r.json.profile, profile());
  assert.equal(r.headers.get("cache-control"), "no-store");
});

await check("F3 public read has shown entries only", async () => {
  for (const t of [undefined, "wrong-token"]) {
    const r = await call("GET", api(), { token: t });
    assert.equal(r.status, 200);
    assert.equal(r.json.owner, false);
    assert.deepEqual(r.json.profile.entries.map((e) => e.id), ["shown"]);
    assert.ok(!r.text.includes("secret-answer"));
    assert.equal(r.headers.get("cache-control"), "public, max-age=30");
  }
});

await check("F4 update needs the right token", async () => {
  const next = JSON.stringify(profile({ name: "Smoke Updated" }));
  assert.equal((await call("PUT", api(), { body: next })).status, 403);
  assert.equal((await call("PUT", api(), { token: "wrong-token", body: next })).status, 403);
  assert.equal((await call("GET", api(), { token })).json.profile.name, "Smoke Test");
  const r = await call("PUT", api(), { token, body: next });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { ok: true });
  assert.equal((await call("GET", api(), { token })).json.profile.name, "Smoke Updated");
});

await check("F7 public page has title, Open Graph image and JSON-LD", async () => {
  const r = await call("GET", `/p/${slug}`);
  assert.equal(r.status, 200);
  assert.match(r.text, /<title>Smoke Updated is /);
  assert.match(r.text, new RegExp(`property="og:image" content="[^"]*/p/${slug}/og\\?v=\\d+"`));
  assert.ok(r.text.includes('"@type":"ProfilePage"'));
  assert.ok(!r.text.includes("secret-answer"));
});

await check("SEO: heading, preview tags, favicon and a clean 404", async () => {
  const page = (await call("GET", `/p/${slug}`)).text;
  assert.match(page, /<h1[^>]*>Smoke Updated is /);
  assert.ok(page.includes('property="og:site_name" content="FIRSTS"'));
  assert.ok(page.includes('name="twitter:image:alt"'));
  assert.match(page, /<meta name="robots" content="noindex"/);
  const missing = await call("GET", "/no-such-page");
  assert.equal(missing.status, 404);
  assert.ok(!missing.text.includes('rel="canonical"'));
  assert.ok(!(await call("GET", "/p/nobody-aaaaa")).text.includes('rel="canonical"'));
  assert.equal((await call("GET", "/favicon.ico")).status, 200);
  assert.ok((await call("GET", "/about")).text.includes('property="og:url"'));
});

await check("F8 share image is generated before any upload", async () => {
  const r = await call("GET", `/p/${slug}/og`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), "image/png");
  assert.ok(isPng(r.bytes));
});

await check("F6 preview upload is checked", async () => {
  const path = `${api()}/preview`;
  const put = (body, t = token) => call("PUT", path, { token: t, body, type: "image/jpeg" });
  assert.equal((await put(jpeg(2000), "wrong-token")).status, 403);
  assert.equal((await put(Buffer.from("not a jpeg"))).status, 415);
  assert.equal((await put(jpeg(600_001))).status, 413);
  assert.equal((await put(Buffer.alloc(0))).status, 413);
  const r = await put(jpeg(2000));
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { ok: true });
});

await check("F8 share image is the uploaded preview afterwards", async () => {
  const r = await call("GET", `/p/${slug}/og`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), "image/jpeg");
  assert.ok(r.bytes.equals(jpeg(2000)));
});

await check("F8 an update removes the old preview; the fallback is cached briefly", async () => {
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(profile()) })).status, 200);
  const r = await call("GET", `/p/${slug}/og`);
  assert.equal(r.headers.get("content-type"), "image/png");
  assert.equal(r.headers.get("cache-control"), "public, max-age=300");
  // a failed or forbidden update leaves the preview alone
  assert.equal((await call("PUT", `${api()}/preview`, { token, body: jpeg(2000), type: "image/jpeg" })).status, 200);
  assert.equal((await call("PUT", api(), { token: "wrong-token", body: JSON.stringify(profile()) })).status, 403);
  assert.equal((await call("GET", `/p/${slug}/og`)).headers.get("content-type"), "image/jpeg");
});

await check("F8 a generated image is reused until the card changes", async () => {
  const og = async () => (await call("GET", `/p/${slug}/og`)).bytes;
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(profile()) })).status, 200);
  const first = await og();
  assert.ok(isPng(first) && first.equals(await og()));
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(profile({ name: "Someone Else" })) })).status, 200);
  assert.ok(!first.equals(await og()), "the old image must not be served after a change");
});

await check("F8 a damaged photo still gives a share image", async () => {
  const broken = profile({ photo: `data:image/jpeg;base64,${"A".repeat(400)}` });
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(broken) })).status, 200);
  const r = await call("GET", `/p/${slug}/og`);
  assert.equal(r.status, 200);
  assert.ok(isPng(r.bytes));
});

await check("F3 F7 private profile: 404 for the public, full for the owner", async () => {
  const hidden = JSON.stringify(profile({ visibility: "private" }));
  assert.equal((await call("PUT", api(), { token, body: hidden })).status, 200);
  assert.equal((await call("GET", api())).status, 404);
  assert.equal((await call("GET", `/p/${slug}`)).status, 404);
  const own = await call("GET", api(), { token });
  assert.equal(own.status, 200);
  assert.equal(own.json.profile.visibility, "private");
  const og = await call("GET", `/p/${slug}/og`);
  assert.ok(isPng(og.bytes), "private profile must not serve the uploaded preview");
});

await check("bad input: 400, 422 and 413", async () => {
  const cases = [["{not json", 400], [JSON.stringify(profile({ name: "" })), 422], [JSON.stringify("x".repeat(300_001)), 413]];
  for (const [body, status] of cases) {
    assert.equal((await call("POST", "/api/profiles", { body })).status, status, `POST ${status}`);
    assert.equal((await call("PUT", api(), { token, body })).status, status, `PUT ${status}`);
  }
});

await check("views: counted once per visitor, never for the owner, public cards only", async () => {
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(profile()) })).status, 200);
  const view = (visitor, t) => call("POST", `${api()}/view`, { token: t, body: JSON.stringify({ visitor }) });
  const a = "a".repeat(32), b = "b".repeat(32);
  assert.equal((await view(a, token)).json.views, 0);
  assert.equal((await view(a)).json.views, 1);
  assert.equal((await view(a)).json.views, 1);
  assert.equal((await view(b, "wrong-token")).json.views, 2);
  assert.equal((await view("short")).status, 400);
  assert.ok((await call("GET", `/p/${slug}`)).text.includes('\\"initialViews\\":2'));
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(profile({ visibility: "private" })) })).status, 200);
  assert.equal((await view(a)).status, 404);
});

await check("analytics: open to everyone, totals only", async () => {
  const r = await call("GET", "/analytics");
  assert.equal(r.status, 200);
  assert.ok(r.text.includes("Profiles created"));
  assert.ok(!r.text.includes(slug) && !r.text.includes("Smoke Test"), "no card may be identified");
});

await check("F5 delete needs the right token, then the profile is gone", async () => {
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(profile()) })).status, 200);
  assert.equal((await call("PUT", `${api()}/preview`, { token, body: jpeg(2000), type: "image/jpeg" })).status, 200);
  assert.equal((await call("DELETE", api())).status, 403);
  assert.equal((await call("DELETE", api(), { token: "wrong-token" })).status, 403);
  const r = await call("DELETE", api(), { token });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { ok: true });
  assert.equal((await call("GET", api())).status, 404);
  assert.equal((await call("GET", api(), { token })).status, 404);
  assert.equal((await call("GET", `/p/${slug}`)).status, 404);
  assert.equal((await call("PUT", api(), { token, body: JSON.stringify(profile()) })).status, 403);
  assert.equal((await call("DELETE", api(), { token })).status, 403);
  // the image route never 404s: a missing profile gets the generic generated image
  const og = await call("GET", `/p/${slug}/og`);
  assert.equal(og.status, 200);
  assert.ok(isPng(og.bytes), "the uploaded preview must be removed");
});

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
