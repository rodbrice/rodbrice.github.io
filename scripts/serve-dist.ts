/**
 * Serves the production build in `dist/` with gzip, as GitHub Pages does, so
 * the post-load test measures the bytes a visitor actually transfers. Astro's
 * preview server does not compress. Usage: `node scripts/serve-dist.ts [port]`.
 */
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";

const TYPES: Record<string, string> = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

// Already compressed formats gain nothing from gzip.
const COMPRESSED = new Set([".avif", ".png", ".webp", ".woff2"]);

export const contentType = (path: string): string =>
  TYPES[extname(path)] ?? "application/octet-stream";

export const compressible = (path: string): boolean =>
  !COMPRESSED.has(extname(path));

/**
 * Maps a request path to the file under `root` that answers it, the way
 * GitHub Pages does: `/a/` and `/a` serve `a/index.html`, and `/a.css` serves
 * `a.css`. Returns no candidates for a path that would leave `root`.
 */
export function candidates(root: string, urlPath: string): string[] {
  let path: string;
  try {
    path = decodeURIComponent(urlPath.split("?")[0] ?? "/");
  } catch {
    return [];
  }
  const file = normalize(join(root, path));
  if (file !== root && !file.startsWith(root + sep)) return [];
  if (path.endsWith("/")) return [join(file, "index.html")];
  return extname(path) ? [file] : [file, join(file, "index.html")];
}

async function firstFile(paths: string[]): Promise<string | undefined> {
  for (const path of paths) {
    const info = await stat(path).catch(() => undefined);
    if (info?.isFile()) return path;
  }
  return undefined;
}

export function serve(root: string, port: number) {
  const base = resolve(root);
  return createServer((request, response) => {
    void (async () => {
      const found = await firstFile(candidates(base, request.url ?? "/"));
      const file = found ?? join(base, "404.html");
      const body = await readFile(file);
      const gzip =
        compressible(file) &&
        /\bgzip\b/.test(request.headers["accept-encoding"] ?? "");
      response.writeHead(found ? 200 : 404, {
        "Content-Type": contentType(file),
        ...(gzip
          ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" }
          : {}),
      });
      response.end(gzip ? gzipSync(body) : body);
    })().catch(() => {
      response.writeHead(500).end();
    });
  }).listen(port);
}

if (import.meta.main) {
  const port = Number(process.argv[2] ?? 4322);
  serve("dist", port);
  console.log(`Serving dist/ with gzip at http://localhost:${String(port)}`);
}
