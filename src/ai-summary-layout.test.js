import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildGeneratedSummary,
  getUsableBenchmarkAmount,
  normalizeAiPayload,
} from "./app/appSupport.jsx";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appShellSource = readFileSync(resolve(__dirname, "app", "AppShell.jsx"), "utf8");
const appContentSource = readFileSync(resolve(__dirname, "app", "AppContent.jsx"), "utf8");
const rentmaxPanelsSource = readFileSync(resolve(__dirname, "features", "rentmax", "RentmaxPanels.jsx"), "utf8");

describe("AI Summary layout", () => {
  it("uses scannable cards and a transparent cash-flow breakdown", () => {
    const summaryComponent = rentmaxPanelsSource.slice(
      rentmaxPanelsSource.indexOf("function StructuredAISummary"),
      rentmaxPanelsSource.indexOf("function PrintableReport"),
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

  it("prefers rent evidence when autofilling target rent", () => {
    expect(appShellSource).toContain("json?.rentEvidence?.suggestedRent");
    expect(rentmaxPanelsSource).toContain("function RentEvidencePanel");
    expect(rentmaxPanelsSource).toContain("Rent evidence");
  });

  it("filters suppressed or impossible public benchmark values", () => {
    expect(getUsableBenchmarkAmount("-666666666")).toBeNull();
    expect(getUsableBenchmarkAmount(-999999999)).toBeNull();
    expect(getUsableBenchmarkAmount(0)).toBeNull();
    expect(getUsableBenchmarkAmount(1800)).toBe(1800);
  });

  it("omits missing optional market-data comments from analysis sections", () => {
    const summary = buildGeneratedSummary(
      { targetRent: "2200", purchasePrice: "360000" },
      {
        rentMid: 2200,
        monthlyCashFlow: -125,
        monthlyDebtService: 2100,
        monthlyOperatingExpenses: 600,
        expenseRatio: 27,
        breakEvenRent: 2325,
        capRate: 4.8,
        cashOnCash: null,
      },
      {
        city: "Sugar Land",
        state: "TX",
        marketSignals: {},
        rentEvidence: {
          warnings: [
            "Rental comps were unavailable; rent may need manual verification.",
            "Rent confidence is limited because fewer than three usable comparable rent signals were found.",
          ],
        },
      },
    );

    const renderedText = [
      summary.dealSummary,
      ...summary.areaInsights,
      ...summary.risks,
      ...summary.nextSteps,
    ].join(" ");

    expect(renderedText).not.toMatch(/not returned|unavailable|verify .*separately|checked separately|unverified/i);
    expect(summary.areaInsights).toContain("Location label returned by the data source: Sugar Land, TX.");
    expect(summary.risks).toContain("Rent confidence is limited because fewer than three usable comparable rent signals were found.");
  });

  it("sanitizes generated payloads before rendering old missing-data bullets", () => {
    const normalized = normalizeAiPayload({
      dealSummary: "Cash flow is tight. Crime/safety data was not returned, so safety context should be verified separately.",
      strengths: ["Price history is available for checking listing momentum or value trend."],
      areaInsights: ["School quality was not returned by the property data source, so schools should be checked separately."],
      risks: [
        "Break-even rent is above the target rent.",
        "Crime/safety data was not returned, so safety context is unverified.",
      ],
      nextSteps: ["Check financing terms before relying on cash-on-cash return."],
    });

    expect(normalized.dealSummary).toBe("Cash flow is tight.");
    expect(normalized.areaInsights).toEqual([]);
    expect(normalized.risks).toEqual(["Break-even rent is above the target rent."]);
    expect(normalized.nextSteps).toEqual(["Check financing terms before relying on cash-on-cash return."]);
  });

  it("does not render source metadata in the on-screen summary", () => {
    const summaryComponent = rentmaxPanelsSource.slice(
      rentmaxPanelsSource.indexOf("function StructuredAISummary"),
      rentmaxPanelsSource.indexOf("function PrintableReport"),
    );

    expect(summaryComponent).not.toContain("sourceRows");
    expect(summaryComponent).not.toContain("summarySourceRow");
    expect(`${appShellSource}\n${appContentSource}\n${rentmaxPanelsSource}`).not.toContain("const getSummarySourceRows");
  });

  it("uses a dedicated AI summary tab without the old signal strip", () => {
    const summaryTab = appContentSource.slice(
      appContentSource.indexOf('rentmaxTab === "ai-summary"'),
      appContentSource.indexOf('<div className="grid" style={{ gridTemplateColumns: "1fr" }}>'),
    );

    expect(summaryTab).toContain("calc={calc}");
    expect(summaryTab).not.toContain("summarySignals");
    expect(summaryTab).not.toContain("Break-even occupancy");
  });

  it("removes property signals and legacy financing labels from the main RentMax UI", () => {
    const start = appContentSource.indexOf('<div className="rentmaxTabs">');
    const rentmaxUi = appContentSource.slice(
      start,
      appContentSource.indexOf("<AppFooter", start),
    );

    expect(rentmaxUi).not.toContain("Property signals");
    expect(rentmaxUi).not.toContain("PMI");
    expect(rentmaxUi).not.toContain("CapEx");
    expect(rentmaxUi).toContain("Other monthly costs");
  });

  it("has one generate button and routes generation to AI summary", () => {
    const start = appContentSource.indexOf('<div className="rentmaxTabs">');
    const rentmaxUi = appContentSource.slice(
      start,
      appContentSource.indexOf("<AppFooter", start),
    );
    const generateButtons = rentmaxUi.match(/<button[^>]*>\s*Generate Analysis\s*<\/button>/g) || [];

    expect(generateButtons).toHaveLength(1);
    expect(appShellSource).toContain('setRentmaxTab("ai-summary")');
    expect(rentmaxUi).toContain('data-testid={`rentmax-tab-${id}`}');
    expect(rentmaxUi).toContain('"autofill", "Autofill"');
    expect(rentmaxUi).toContain('"financing", "Financing"');
  });
});
