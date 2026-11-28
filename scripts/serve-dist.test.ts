import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { candidates, compressible, contentType, serve } from "./serve-dist.ts";

describe("dist server paths", () => {
  const root = "/site";

  it("serves a directory's index.html, with or without the slash", () => {
    expect(candidates(root, "/")).toEqual(["/site/index.html"]);
    expect(candidates(root, "/pt/?x=1")).toEqual(["/site/pt/index.html"]);
    expect(candidates(root, "/pt")).toEqual([
      "/site/pt",
      "/site/pt/index.html",
    ]);
    expect(candidates(root, "/_astro/a%20b.css")).toEqual([
      "/site/_astro/a b.css",
    ]);
  });

  it("never leaves the root", () => {
    expect(candidates(root, "/../etc/passwd")).toEqual([]);
    expect(candidates(root, "/%2e%2e/etc/passwd")).toEqual([]);
    expect(candidates(root, "/%E0%A4%A")).toEqual([]);
  });

  it("knows the types it serves and skips gzip for compressed formats", () => {
    expect(contentType("a/index.html")).toBe("text/html; charset=utf-8");
    expect(contentType("a.woff2")).toBe("font/woff2");
    expect(contentType("a.bin")).toBe("application/octet-stream");
    expect([compressible("a.js"), compressible("a.avif")]).toEqual([
      true,
      false,
    ]);
  });
});

describe("dist server", () => {
  const dir = mkdtempSync(join(tmpdir(), "serve-dist-"));
  mkdirSync(join(dir, "pt"));
  writeFileSync(join(dir, "pt", "index.html"), "<p>olá</p>");
  writeFileSync(join(dir, "404.html"), "<p>missing</p>");
  let server: ReturnType<typeof serve> | undefined;
  let base = "";

  beforeAll(async () => {
    server = serve(dir, 0);
    if (!server.listening)
      await new Promise((done) => server?.once("listening", done));
    const address = server.address();
    if (typeof address !== "object" || !address) throw new Error("no port");
    base = `http://localhost:${String(address.port)}`;
  });
  afterAll(() => {
    server?.close();
  });

  it("gzips when the client accepts it", async () => {
    const response = await fetch(`${base}/pt/`, {
      headers: { "accept-encoding": "identity" },
    });
    expect(response.headers.get("content-encoding")).toBeNull();
    expect(await response.text()).toBe("<p>olá</p>");

    // fetch() would decompress the body itself, so read the raw bytes.
    const [encoding, zipped] = await new Promise<[unknown, Buffer]>(
      (done, fail) => {
        get(`${base}/pt`, { headers: { "accept-encoding": "gzip" } }, (r) => {
          const chunks: Buffer[] = [];
          r.on("data", (chunk: Buffer) => chunks.push(chunk));
          r.on("end", () => {
            done([r.headers["content-encoding"], Buffer.concat(chunks)]);
          });
        }).on("error", fail);
      },
    );
    expect(encoding).toBe("gzip");
    expect(gunzipSync(zipped).toString()).toBe("<p>olá</p>");
  });

  it("answers a missing page with 404.html", async () => {
    const response = await fetch(`${base}/nowhere/`);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("<p>missing</p>");
  });
});
