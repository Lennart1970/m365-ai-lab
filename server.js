import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import http from "node:http";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = join(__dirname, "public");
const port = Number(process.env.PORT || 3000);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function resolvePath(url) {
  const pathname = new URL(url, `http://localhost:${port}`).pathname;
  const requested = pathname === "/" ? "/index.html" : pathname;
  const normalized = normalize(requested).replace(/^(\.\.[/\\])+/, "");
  return join(publicDir, normalized);
}

const server = http.createServer((request, response) => {
  const filePath = resolvePath(request.url || "/");
  const pathToServe =
    existsSync(filePath) && statSync(filePath).isDirectory()
      ? join(filePath, "index.html")
      : existsSync(filePath)
        ? filePath
        : join(publicDir, "index.html");
  const contentType = contentTypes[extname(pathToServe)] || "application/octet-stream";

  response.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=300",
  });

  createReadStream(pathToServe).pipe(response);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`M365 AI Lab website listening on port ${port}`);
});
