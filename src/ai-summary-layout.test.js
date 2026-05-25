import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appSource = readFileSync(resolve(__dirname, "App.jsx"), "utf8");

describe("AI Summary layout", () => {
  it("uses scannable cards and a transparent cash-flow breakdown", () => {
    const summaryComponent = appSource.slice(
      appSource.indexOf("function StructuredAISummary"),
      appSource.indexOf("function PrintableReport"),
    );

    expect(summaryComponent).toContain("dealSummaryLead");
    expect(summaryComponent).toContain("summaryMetricGrid");
    expect(summaryComponent).toContain("summaryMetricCard");
    expect(summaryComponent).toContain("Cash Flow Breakdown");
    expect(summaryComponent).toContain("Vacancy loss");
    expect(summaryComponent).toContain("Management fee");
    expect(summaryComponent).toContain("summaryCashFlowNet");
    expect(summaryComponent).toContain("Current takeaway");
    expect(summaryComponent).toContain("summaryInsightGrid");
    expect(summaryComponent).not.toContain("<table");
  });

  it("moves source metadata into muted summary rows without defaulting to unavailable", () => {
    const sourceHelper = appSource.slice(
      appSource.indexOf("const getSummarySourceRows"),
      appSource.indexOf("const getSessionLabel"),
    );

    expect(sourceHelper).toContain('"Manual input"');
    expect(sourceHelper).toContain('"Based on reviewed inputs"');
    expect(sourceHelper).toContain('label: "Generated"');
    expect(sourceHelper).toContain("triedExternal && meta?.dataAvailability?.propertyData === false");
    expect(sourceHelper).toContain("triedExternal && meta?.dataAvailability?.rentComps === false");
  });

  it("does not render the old standalone summary signal strip", () => {
    const outputTab = appSource.slice(
      appSource.indexOf('rentmaxTab === "output"'),
      appSource.indexOf('<div className="grid" style={{ gridTemplateColumns: "1fr" }}>'),
    );

    expect(outputTab).toContain("summarySourceRows");
    expect(outputTab).toContain("calc={calc}");
    expect(outputTab).not.toContain("summarySignals");
    expect(outputTab).not.toContain("Break-even occupancy");
  });
});
