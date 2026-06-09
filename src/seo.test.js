import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const seoSource = readFileSync(resolve(__dirname, "app", "appSupport.jsx"), "utf8");
const homeSource = readFileSync(resolve(__dirname, "pages", "HomePage.jsx"), "utf8");
const indexHtml = readFileSync(resolve(rootDir, "index.html"), "utf8");
const robotsTxt = readFileSync(resolve(rootDir, "public", "robots.txt"), "utf8");
const sitemapXml = readFileSync(resolve(rootDir, "public", "sitemap.xml"), "utf8");
const vercelConfig = JSON.parse(readFileSync(resolve(rootDir, "vercel.json"), "utf8"));

describe("SEO setup", () => {
  it("keeps the homepage browser title exact while exposing core social metadata", () => {
    expect(indexHtml).toContain("<title>RentMax AI</title>");
    expect(indexHtml).toContain('<meta property="og:title" content="RentMax AI" />');
    expect(indexHtml).toContain('<meta name="twitter:title" content="RentMax AI" />');
    expect(indexHtml).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(indexHtml).toContain('<link rel="canonical" href="https://rentmaxai.com/" />');
    expect(seoSource).toContain('home: {\n    title: "RentMax AI",');
    expect(indexHtml).not.toContain("RentMaxAI |");
  });

  it("keeps public sitemap URLs indexable and private app paths out", () => {
    [
      "https://rentmaxai.com/",
      "https://rentmaxai.com/rentmax",
      "https://rentmaxai.com/pricing",
      "https://rentmaxai.com/contact",
      "https://rentmaxai.com/changelog",
      "https://rentmaxai.com/terms-and-conditions",
      "https://rentmaxai.com/privacy-policy",
    ].forEach((url) => {
      expect(sitemapXml).toContain(`<loc>${url}</loc>`);
    });

    ["/account", "/reports", "/insights", "/api/"].forEach((path) => {
      expect(sitemapXml).not.toContain(`https://rentmaxai.com${path}`);
      expect(robotsTxt).toContain(`Disallow: ${path}`);
    });

    expect(seoSource).toContain('const NOINDEX_VIEWS = new Set(["account", "reports", "insights"]);');
  });

  it("renders crawlable homepage topics and valid structured data without fake ratings", () => {
    [
      "Rental property analysis",
      "Rent estimates",
      "Cash flow",
      "Cap rate",
      "Cash-on-cash return",
      "PDF/CSV export",
      "Saved reports",
    ].forEach((heading) => {
      expect(indexHtml).toContain(`<h2>${heading}</h2>`);
      expect(seoSource).toContain(`title: "${heading}"`);
    });
    expect(homeSource).toContain("HOMEPAGE_SEO_TOPICS.map");

    const jsonLd = indexHtml.match(/<script id="rentmax-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(jsonLd).not.toBeNull();
    const structuredData = JSON.parse(jsonLd[1]);
    const graphTypes = structuredData["@graph"].map((entry) => entry["@type"]);
    const jsonLdHash = `sha256-${createHash("sha256").update(jsonLd[1]).digest("base64")}`;
    const csp = vercelConfig.headers
      .find((entry) => entry.source === "/(.*)")
      ?.headers
      .find((header) => header.key === "Content-Security-Policy")
      ?.value || "";
    expect(graphTypes).toEqual(expect.arrayContaining(["Organization", "WebSite", "SoftwareApplication", "WebPage", "FAQPage"]));
    expect(csp).toContain(jsonLdHash);
    expect(indexHtml).not.toContain("aggregateRating");
    expect(indexHtml).not.toContain("reviewRating");
  });
});
