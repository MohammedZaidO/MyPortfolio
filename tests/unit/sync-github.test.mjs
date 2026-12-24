// Fixture tests for tools/sync-github.mjs: run with `node --test tests/unit/`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { sanitizeRepo } from "../../tools/sync-github.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const snapPath = join(root, "docs/data/github.json");
const snap = JSON.parse(readFileSync(snapPath, "utf8"));
const allow = JSON.parse(readFileSync(join(root, "content/github-allowlist.json"), "utf8"));
const hash = () => createHash("sha256").update(readFileSync(snapPath)).digest("hex");
const repo = (name, extra = {}) => ({ private: false, full_name: `MohammedZaidO/${name}`, pushed_at: "2026-12-01T10:00:00Z", archived: false, ...extra });
const rel = (tag, date, pre = false, extra = {}) => ({ tag_name: tag, name: tag, published_at: date, draft: false, prerelease: pre, ...extra });

// Fixture equivalent to the committed snapshot.
const mirror = () => Object.fromEntries(allow.repos.map(n => {
  const s = snap.repos[n];
  if (!s) return [n, { fail: "http-404" }];
  const releases = [s.release && rel(s.release.tag, s.release.published), s.prerelease && rel(s.prerelease.tag, s.prerelease.published, true)].filter(Boolean)
    .map(r => ({ ...r, name: (r.prerelease ? s.prerelease : s.release).name }));
  return [n, { repo: repo(n, { pushed_at: s.pushed, archived: s.archived }), releases }];
}));

const run = fixture => {
  const dir = mkdtempSync(join(tmpdir(), "sync-"));
  const fx = join(dir, "fixture.json"), out = join(dir, "out.json");
  writeFileSync(fx, JSON.stringify(fixture));
  const before = hash();
  const stdout = execFileSync("node", ["tools/sync-github.mjs", "--fixture", fx, "--out", out], { cwd: root, encoding: "utf8", env: { ...process.env, GITHUB_TOKEN: "" } });
  assert.equal(hash(), before, "dry run must not modify docs/data/github.json");
  return { stdout, out: JSON.parse(readFileSync(out, "utf8")) };
};

test("stable release is shown; a newer pre-release is reported separately, never promoted", () => {
  const r = sanitizeRepo("MohammedZaidO", "TalentGraph", repo("TalentGraph"), [
    rel("v2.3.0-rc.1", "2026-12-20T00:00:00Z", true), rel("v2.2.0", "2026-12-15T00:00:00Z"), rel("v2.1.0", "2026-11-01T00:00:00Z"),
  ]);
  assert.equal(r.release.tag, "v2.2.0");
  assert.equal(r.prerelease.tag, "v2.3.0-rc.1");
  const onlyPre = sanitizeRepo("MohammedZaidO", "apex-engine", repo("apex-engine"), [rel("v1.0.0-rc4", "2026-12-01T00:00:00Z", true)]);
  assert.equal(onlyPre.release, null);
  assert.equal(onlyPre.prerelease.tag, "v1.0.0-rc4");
});

test("malformed or hostile metadata is dropped or sanitised", () => {
  const r = sanitizeRepo("MohammedZaidO", "TalentGraph", repo("TalentGraph"), [
    rel("<script>alert(1)</script>", "2026-12-10T00:00:00Z"),
    rel("v9.9.9", "not-a-date"),
    rel("v8.0.0", "2099-01-01T00:00:00Z"),
    rel("v3.0.0", "2026-12-02T00:00:00Z", false, { draft: true }),
    rel("v2.2.0", "2026-12-01T00:00:00Z", false, { name: '<img src=x onerror="x">  Release\n\tname' }),
    null, "junk",
  ]);
  assert.equal(r.release.tag, "v2.2.0");
  assert.ok(!/[<>"']/.test(r.release.name), r.release.name);
  assert.equal(r.release.url, "https://github.com/MohammedZaidO/TalentGraph/releases/tag/v2.2.0");
});

test("private, renamed or missing repositories are rejected", () => {
  assert.throws(() => sanitizeRepo("MohammedZaidO", "x", repo("x", { private: true }), []), /not-public/);
  assert.throws(() => sanitizeRepo("MohammedZaidO", "x", repo("x", { private: undefined }), []), /not-public/);
  assert.throws(() => sanitizeRepo("MohammedZaidO", "x", repo("someone/else"), []), /name-mismatch/);
  assert.throws(() => sanitizeRepo("MohammedZaidO", "x", null, []), /not-public/);
});

test("unchanged data reports no changes and nothing to commit", () => {
  const { stdout, out } = run(mirror());
  assert.match(stdout, /\*\*No changes\*\*/);
  assert.equal(out.generated, snap.generated);
});

test("a failed request keeps the last valid entry, marked stale", () => {
  const fx = mirror(); fx.TalentGraph = { fail: "http-503" };
  const { stdout, out } = run(fx);
  assert.match(stdout, /TalentGraph \| http-503 → kept last valid data/);
  assert.equal(out.repos.TalentGraph.release.tag, snap.repos.TalentGraph.release.tag);
  assert.equal(out.repos.TalentGraph.stale, true);
});

test("a new stable release is detected as a change", () => {
  const fx = mirror(); fx.TalentGraph.releases.unshift(rel("v2.3.0", new Date(Date.now() - 864e5).toISOString()));
  const { stdout, out } = run(fx);
  assert.match(stdout, /\*\*Changes detected\*\*/);
  assert.equal(out.repos.TalentGraph.release.tag, "v2.3.0");
});
