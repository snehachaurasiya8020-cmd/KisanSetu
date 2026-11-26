"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8080;
const ROOT = path.resolve(__dirname, "..");
const MIME = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    res.end("Method not allowed");
    return;
  }

  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  if (urlPath === "/") urlPath = "/frontend/index.html";

  const isPublicPath = urlPath.startsWith("/frontend/") ||
    urlPath.startsWith("/database/") ||
    urlPath === "/manifest.json" ||
    urlPath === "/sw.js";
  if (!isPublicPath) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const filePath = path.resolve(ROOT, `.${urlPath}`);
  if (!filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(error.code === "ENOENT" ? 404 : 500);
      res.end(error.code === "ENOENT" ? "Not found" : "Server error");
      return;
    }

    const headers = {
      "Content-Type": MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream",
    };
    if (urlPath === "/sw.js") {
      headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
      headers["Service-Worker-Allowed"] = "/";
    }

    res.writeHead(200, headers);
    res.end(req.method === "HEAD" ? undefined : data);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`KisanSetu server running at http://localhost:${PORT}`);
});

server.on("error", error => {
  console.error(`KisanSetu server error: ${error.message}`);
  process.exitCode = 1;
});
