import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, "..", "web", "dist");

const PORT = Number(process.env.PORT || 5555);
const HOST = process.env.HOST || "127.0.0.1";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const isHtml = ext === ".html";
  const isAsset = filePath.includes(`${path.sep}assets${path.sep}`);

  const cacheControl = isHtml
    ? "no-cache"
    : isAsset
    ? "public, max-age=31536000, immutable"
    : "public, max-age=3600";

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error");
      return;
    }
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": data.length,
      "Cache-Control": cacheControl,
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const rawUrl = (req.url || "/").split("?")[0];
  let decodedPath = "/";
  try {
    decodedPath = decodeURIComponent(rawUrl);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  const relativePath = decodedPath.replace(/^\/+/, "");
  const candidate = path.resolve(distDir, relativePath || "index.html");

  if (candidate !== distDir && !candidate.startsWith(`${distDir}${path.sep}`)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(candidate, (err, stat) => {
    if (!err && stat.isFile()) {
      sendFile(res, candidate);
      return;
    }
    const indexPath = path.join(distDir, "index.html");
    fs.stat(indexPath, (idxErr, idxStat) => {
      if (idxErr || !idxStat.isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("dist/index.html not found. Run npm run build in web/.");
        return;
      }
      sendFile(res, indexPath);
    });
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Ironhearth Raid static server listening on http://${HOST}:${PORT}`);
});
