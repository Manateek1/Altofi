import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appSource = readFileSync(resolve(__dirname, "App.jsx"), "utf8");

describe("Changelog page", () => {
  it("is exposed from the footer as a public route with current release notes", () => {
    expect(appSource).toContain('<RoutedLink className="footerLink" view="changelog"');
    expect(appSource).toContain('"changelog", "account"');
    expect(appSource).toContain('view === "changelog"');
    expect(appSource).toContain('version: "3.0.0"');
    expect(appSource).toContain("Fixed small bugs and technical issues across the app.");
    expect(appSource).toContain("Improved Google sign-in reliability");
  });
});
