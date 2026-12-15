// Zero-dependency static server that mirrors GitHub Pages paths:
//   /MyPortfolio/*  -> docs/*            (redesign)
//   /legacy/*       -> repository root   (original site, preserved)
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 4173);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json" };

async function resolve(urlPath) {
  let base, rel;
  if (urlPath.startsWith("/MyPortfolio/")) { base = path.join(root, "docs"); rel = urlPath.slice("/MyPortfolio/".length); }
  else if (urlPath.startsWith("/legacy/")) { base = root; rel = urlPath.slice("/legacy/".length); }
  else return null;
  const file = path.normalize(path.join(base, decodeURIComponent(rel)));
  if (!file.startsWith(base)) return null;
  try { const s = await stat(file); return s.isDirectory() ? path.join(file, "index.html") : file; } catch { return null; }
}

export function start(port = PORT) {
  const server = http.createServer(async (req, res) => {
    const urlPath = new URL(req.url, "http://x").pathname;
    if (urlPath === "/" || urlPath === "/MyPortfolio") { res.writeHead(302, { Location: "/MyPortfolio/" }); return res.end(); }
    const file = await resolve(urlPath);
    try {
      if (!file) throw new Error("not found");
      let body = await readFile(file);
      const type = types[path.extname(file)] || "application/octet-stream";
      const headers = { "Content-Type": type, "Cache-Control": "public, max-age=3600", "Vary": "Accept-Encoding" };
      // gzip text responses, as GitHub Pages does
      if (/text|javascript|json|svg|xml|manifest/.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) { body = gzipSync(body); headers["Content-Encoding"] = "gzip"; }
      res.writeHead(200, headers);
      res.end(body);
    } catch {
      const body = await readFile(path.join(root, "docs/404.html"));
      res.writeHead(404, { "Content-Type": types[".html"] });
      res.end(body);
    }
  });
  return new Promise(r => server.listen(port, () => r(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await start();
  console.log(`Serving http://localhost:${PORT}/MyPortfolio/ (legacy at /legacy/)`);
}
