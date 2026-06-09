import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appShellSource = readFileSync(resolve(__dirname, "app", "AppShell.jsx"), "utf8");
const appContentSource = readFileSync(resolve(__dirname, "app", "AppContent.jsx"), "utf8");
const supportSource = readFileSync(resolve(__dirname, "app", "appSupport.jsx"), "utf8");
const legalSource = readFileSync(resolve(__dirname, "pages", "LegalPages.jsx"), "utf8");

describe("Changelog page", () => {
  it("is exposed from the footer as a public route with current release notes", () => {
    expect(legalSource).toContain('<RoutedLink className="footerLink" view="changelog"');
    expect(appShellSource).toContain('"changelog", "account"');
    expect(appContentSource).toContain('view === "changelog"');
    expect(supportSource).toContain('version: "3.0.0"');
    expect(supportSource).toContain("Fixed small bugs and technical issues across the app.");
    expect(supportSource).toContain("Improved Google sign-in reliability");
  });
});
