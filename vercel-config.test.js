import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const vercelConfig = JSON.parse(readFileSync(resolve(__dirname, "vercel.json"), "utf8"));

describe("Vercel security headers", () => {
  it("sets baseline browser security headers and disables auth rewrite caching", () => {
    const globalHeaders = vercelConfig.headers.find((entry) => entry.source === "/(.*)")?.headers || [];
    const globalHeaderMap = new Map(globalHeaders.map((header) => [header.key, header.value]));
    const authProxyHeaders = vercelConfig.headers.find((entry) => entry.source === "/api/rm-connect/:path*")?.headers || [];
    const authProxyHeaderMap = new Map(authProxyHeaders.map((header) => [header.key, header.value]));

    expect(globalHeaderMap.get("Strict-Transport-Security")).toContain("includeSubDomains");
    expect(globalHeaderMap.get("X-Frame-Options")).toBe("DENY");
    expect(globalHeaderMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(globalHeaderMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(globalHeaderMap.get("Permissions-Policy")).toContain("geolocation=()");
    expect(globalHeaderMap.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    expect(globalHeaderMap.get("Content-Security-Policy")).toContain("sha256-iamLX3/s5pgl2d+7EL6lknMUHfmrW+GyiasLIExxAj8=");
    expect(authProxyHeaderMap.get("Cache-Control")).toBe("no-store, max-age=0");
    expect(authProxyHeaderMap.get("x-vercel-enable-rewrite-caching")).toBe("0");
  });
});
