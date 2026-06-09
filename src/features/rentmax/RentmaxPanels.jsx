import React from "react";
import { runCalc } from "../../utils/calc.js";
import {
  EmptyState,
  buildGeneratedSummary,
  fmtPct,
  fmtUSD,
  formatDate,
  getUsableBenchmarkAmount,
  normalizeAiPayload,
  toNum,
} from "../../app/appSupport.jsx";

function RentEvidencePanel({ evidence }) {
  if (!evidence || typeof evidence !== "object" || !evidence.suggestedRent) return null;
  const confidence = String(evidence.confidenceLevel || "Low");
  const confidenceClass = confidence.toLowerCase();
  const hud = evidence?.benchmarks?.hud;
  const census = evidence?.benchmarks?.census;
  const hudRent = getUsableBenchmarkAmount(hud?.rent);
  const censusMedianRent = getUsableBenchmarkAmount(census?.medianGrossRent);
  const sources = Array.isArray(evidence.sources) ? evidence.sources.filter(Boolean).slice(0, 4) : [];
  const warnings = Array.isArray(evidence.warnings) ? evidence.warnings.filter(Boolean).slice(0, 2) : [];
  const rangeLow = toNum(evidence.rentLow || evidence.suggestedRent);
  const rangeHigh = toNum(evidence.rentHigh || evidence.suggestedRent);
  return (
    <div className="rentEvidencePanel">
      <div className="rentEvidenceHeader">
        <div>
          <div className="summaryTitle">Rent evidence</div>
          <div className="rentEvidenceValue">{fmtUSD(toNum(evidence.suggestedRent))}/mo</div>
        </div>
        <span className={`rentConfidenceBadge ${confidenceClass}`}>{confidence} confidence</span>
      </div>
      <div className="rentEvidenceRange">
        <span>Likely range</span>
        <strong>{fmtUSD(rangeLow)}-{fmtUSD(rangeHigh)}</strong>
      </div>
      <div className="rentEvidenceStats">
        <span>{Number(evidence.compsUsed || 0)} usable signals</span>
        <span>{Number(evidence.compsAvailable || 0)} available signals</span>
        {Number.isFinite(Number(evidence.confidenceScore)) && <span>{Math.round(Number(evidence.confidenceScore))}/100 score</span>}
      </div>
      {(hudRent || censusMedianRent) && (
        <div className="rentEvidenceBenchmarks">
          {hudRent && <span>HUD FMR {fmtUSD(hudRent)}</span>}
          {censusMedianRent && <span>Census median {fmtUSD(censusMedianRent)}</span>}
        </div>
      )}
      {sources.length > 0 && <div className="rentEvidenceSources">{sources.join(" | ")}</div>}
      {warnings.length > 0 && (
        <div className="rentEvidenceWarnings">
          {warnings.map((warning) => <div key={warning}>{warning}</div>)}
        </div>
      )}
    </div>
  );
}

function PropertyLookupFallback({ value, onChange, onContinue, onRetry, isLoading, readOnly, error }) {
  const setManualField = (key) => (event) => onChange({ ...value, [key]: event.target.value });
  const fields = [
    ["streetAddress", "Street address", "wide", "text"],
    ["city", "City", "", "text"],
    ["state", "State", "", "text"],
    ["zip", "ZIP", "", "text"],
    ["beds", "Beds", "", "numeric"],
    ["baths", "Baths", "", "decimal"],
    ["sqft", "Square feet", "", "numeric"],
    ["targetRent", "Estimated rent", "", "numeric"],
    ["purchasePrice", "Estimated purchase price", "wide", "numeric"],
    ["propertyTaxAnnual", "Taxes", "", "numeric"],
    ["insurance", "Insurance / month", "", "numeric"],
    ["hoa", "Other expenses", "", "numeric"],
    ["maintenance", "Repairs / maintenance", "", "numeric"],
  ];

  return (
    <div className="lookupFallback">
      <div className="lookupFallbackHeader">
        <div>
          <h4 className="lookupFallbackTitle">We couldn’t find full property data for this address. You can enter the details manually.</h4>
          <p className="lookupFallbackText">Manual entry feeds the same underwriting, metrics, saved report, and AI summary views.</p>
          {error ? <div className="summaryError">{error}</div> : null}
        </div>
        {onRetry ? (
          <button className="btn btnSecondary" type="button" onClick={onRetry} disabled={isLoading || readOnly}>
            Try another address
          </button>
        ) : null}
      </div>
      <div className="manualGrid">
        {fields.map(([key, label, className, inputMode]) => (
          <label key={key} className={`fieldStack ${className}`.trim()}>
            <span className="label">{label}</span>
            <input className="inputSm mono" type="text" inputMode={inputMode} value={value?.[key] || ""} onChange={setManualField(key)} disabled={readOnly} />
          </label>
        ))}
      </div>
      <div className="reportActions">
        <button className="btn btnPrimary" type="button" onClick={onContinue} disabled={isLoading || readOnly}>
          Continue with Manual Entry
        </button>
      </div>
    </div>
  );
}

function DraftPreviewPanel({ values, calc, areaLabelShort }) {
  return (
    <aside className="draftInsightPanel livePreviewPanel" data-testid="live-preview">
      <div>
        <div className="sectionEyebrow">Live preview</div>
        <h4 className="structuredTitle">Updates as you type</h4>
        <div className="limitNote">The generated report is still locked until you click Generate Analysis.</div>
      </div>
      <div className="livePreviewGrid">
        <div className="draftMetricRow"><span className="label">Beds / Baths / {areaLabelShort}</span><strong>{`${values.beds || 0} / ${values.baths || 0} / ${values.sqft || 0}`}</strong></div>
        <div className="draftMetricRow"><span className="label">Monthly rent</span><strong>{fmtUSD(calc.rentMid)}</strong></div>
        <div className="draftMetricRow"><span className="label">Purchase price</span><strong>{calc.purchasePrice ? fmtUSD(calc.purchasePrice) : "-"}</strong></div>
        <div className="draftMetricRow"><span className="label">Mortgage</span><strong>{fmtUSD(calc.monthlyDebtService)}</strong></div>
        <div className="draftMetricRow">
          <span className="label">Cash flow</span>
          <strong className={calc.monthlyCashFlow >= 0 ? "pos" : "neg"}>{fmtUSD(calc.monthlyCashFlow)}</strong>
        </div>
        <div className="draftMetricRow"><span className="label">Cap rate</span><strong>{calc.capRate === null ? "-" : fmtPct(calc.capRate)}</strong></div>
        <div className="draftMetricRow"><span className="label">Cash-on-cash</span><strong>{calc.cashOnCash === null ? "-" : fmtPct(calc.cashOnCash)}</strong></div>
      </div>
    </aside>
  );
}

function StructuredAISummary({ summary, metrics, calc, warning, emptyActions = [] }) {
  const normalized = normalizeAiPayload(summary);
  if (!normalized) {
    return (
      <EmptyState
        title="AI summary is not available yet."
        text="Run autofill or enter property details manually to generate a structured report."
        actions={emptyActions}
      />
    );
  }
  const fallbackMetrics = Array.isArray(normalized.keyMetrics) && normalized.keyMetrics.length ? normalized.keyMetrics : metrics;
  const strengths = Array.isArray(normalized.strengths) ? normalized.strengths.filter(Boolean) : [];
  const risks = Array.isArray(normalized.risks) ? normalized.risks.filter(Boolean) : [];
  const areaInsights = Array.isArray(normalized.areaInsights) ? normalized.areaInsights.filter(Boolean) : [];
  const nextSteps = Array.isArray(normalized.nextSteps) ? normalized.nextSteps.filter(Boolean) : [];
  const hasCalc = calc && typeof calc === "object";
  const cashFlow = Number(calc?.monthlyCashFlow);
  const hasCashFlow = Number.isFinite(cashFlow);
  const dealLead = hasCashFlow
    ? cashFlow < 0
      ? `This property is projected to lose ${fmtUSD(Math.abs(cashFlow))}/month.`
      : cashFlow > 0
        ? `This property is projected to produce ${fmtUSD(cashFlow)}/month.`
        : "This property is projected to break even each month."
    : normalized.dealSummary || normalized.summary || "Summary unavailable.";
  const dealExplanation = hasCalc
    ? cashFlow < 0
      ? `At the current rent of ${fmtUSD(calc.rentMid)}/month, the property does not cover vacancy, operating expenses, management, and debt service.`
      : cashFlow > 0
        ? `At the current rent of ${fmtUSD(calc.rentMid)}/month, the property covers vacancy, operating expenses, management, and debt service.`
        : `At the current rent of ${fmtUSD(calc.rentMid)}/month, the property is right around break-even after vacancy, operating expenses, management, and debt service.`
    : normalized.summary || "";
  const summaryMetricCards = hasCalc
    ? [
        { label: "Monthly rent", value: fmtUSD(calc.rentMid), hint: "Reviewed target rent" },
        { label: "Operating expenses", value: fmtUSD(calc.monthlyOperatingExpenses), hint: "Before vacancy and management" },
        { label: "Mortgage payment", value: fmtUSD(calc.monthlyDebtService), hint: "Monthly debt service" },
        { label: "Net cash flow", value: fmtUSD(calc.monthlyCashFlow), hint: "After all monthly costs", tone: calc.monthlyCashFlow >= 0 ? "pos" : "neg" },
        { label: "Cap rate", value: calc.capRate === null ? "-" : fmtPct(calc.capRate), hint: "Before mortgage" },
        { label: "Cash-on-cash", value: calc.cashOnCash === null ? "-" : fmtPct(calc.cashOnCash), hint: "Annual cash flow vs. cash invested" },
      ]
    : (fallbackMetrics || []).slice(0, 6).map((row) => ({ ...row, hint: "" }));
  const fmtDeduction = (value) => (Number(value) > 0 ? `-${fmtUSD(value)}` : fmtUSD(0));
  const cashFlowRows = hasCalc ? [
    { label: "Monthly rent", value: fmtUSD(calc.rentMid) },
    { label: "Vacancy loss", value: fmtDeduction(calc.vacancy) },
    { label: "Operating expenses", value: fmtDeduction(calc.monthlyOperatingExpenses) },
    { label: "Management fee", value: fmtDeduction(calc.mgmtFee) },
    { label: "Mortgage payment", value: fmtDeduction(calc.monthlyDebtService) },
  ] : [];

  return (
    <div className="structuredSummary">
      {warning ? <div className="summaryWarning">{warning}</div> : null}
      <div className="structuredCard structuredCardWide">
        <h4 className="structuredTitle">Deal Summary</h4>
        <p className="dealSummaryLead">{dealLead}</p>
        {dealExplanation
          ? String(dealExplanation).split(/\n{2,}/).map((paragraph) => (
            <p key={paragraph} className="dealSummaryExplanation">{paragraph}</p>
          ))
          : null}
      </div>
      <div className="summaryMetricGrid">
        {summaryMetricCards.map((row) => (
          <div key={row.label} className="summaryMetricCard">
            <span className="label">{row.label}</span>
            <span className={`summaryMetricValue ${row.tone || ""}`.trim()}>{row.value}</span>
            {row.hint ? <span className="summaryMetricHint">{row.hint}</span> : null}
          </div>
        ))}
      </div>
      {hasCalc && (
        <div className="summaryCashFlowCard">
          <h4 className="structuredTitle">Cash Flow Breakdown</h4>
          <div className="summaryCashFlowRows">
            {cashFlowRows.map((row) => (
              <div key={row.label} className="summaryCashFlowRow">
                <span className="label">{row.label}</span>
                <span>{row.value}</span>
              </div>
            ))}
            <div className="summaryCashFlowRow summaryCashFlowNet">
              <span>Net monthly cash flow</span>
              <span className={calc.monthlyCashFlow >= 0 ? "pos" : "neg"}>{fmtUSD(calc.monthlyCashFlow)}</span>
            </div>
          </div>
        </div>
      )}
      {strengths.length ? (
        <div className="structuredCard">
          <h4 className="structuredTitle">Strengths</h4>
          <ul className="structuredList">{strengths.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : (
        <div className="structuredCard summaryTakeawayCard">
          <h4 className="structuredTitle">Current takeaway</h4>
          <p className="structuredText">The property may still have location or appreciation upside, but based on the numbers entered, it does not currently show strong cash flow.</p>
        </div>
      )}
      <div className="summaryInsightGrid">
        {areaInsights.length ? (
          <div className="structuredCard">
            <h4 className="structuredTitle">Market / Area Readout</h4>
            <ul className="structuredList">{areaInsights.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ) : null}
        <div className="structuredCard">
          <h4 className="structuredTitle">Risks</h4>
          {risks.length ? <ul className="structuredList">{risks.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="structuredText">No material risks were identified from the available data.</p>}
        </div>
        <div className="structuredCard">
          <h4 className="structuredTitle">Suggested Next Steps</h4>
          {nextSteps.length ? <ul className="structuredList">{nextSteps.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="structuredText">Verify inputs, save the report, and compare against another property.</p>}
        </div>
      </div>
    </div>
  );
}

function PrintableReport({ name, values, calc, summary, warnings, sourceLines, generatedAt }) {
  const reportValues = values || {};
  const reportCalc = calc || runCalc(reportValues);
  const normalized = normalizeAiPayload(summary) || buildGeneratedSummary(reportValues, reportCalc);
  const projectionRows = (reportCalc.projection || []).slice(0, 5);
  const address = reportValues?.address || "Address not provided";
  const title = name || reportValues?.address || "Rental Property Report";
  const summaryParagraphs = String(normalized.dealSummary || "Summary unavailable.")
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);
  const uniqueItems = (items) => [...new Set((items || []).filter(Boolean))];
  const riskItems = uniqueItems([...(normalized.risks || []), ...(warnings || [])]).slice(0, 6);
  const strengthItems = uniqueItems(normalized.strengths || []).slice(0, 4);
  const nextStepItems = uniqueItems(normalized.nextSteps || []).slice(0, 5);
  const areaItems = uniqueItems(normalized.areaInsights || []).slice(0, 4);
  const sourceItems = uniqueItems(sourceLines || []).slice(0, 5);
  const monthlyCashFlowClass = reportCalc.monthlyCashFlow >= 0 ? "printValuePositive" : "printValueNegative";
  const downPayment = reportCalc.purchasePrice > 0 ? reportCalc.purchasePrice * (reportCalc.downPct / 100) : 0;
  const closingCosts = reportCalc.purchasePrice > 0 ? reportCalc.purchasePrice * (reportCalc.closingPct / 100) : 0;
  const metricRows = [
    { label: "Net monthly cash flow", value: fmtUSD(reportCalc.monthlyCashFlow), note: "After vacancy, expenses, and debt", tone: monthlyCashFlowClass },
    { label: "Annual cash flow", value: fmtUSD(reportCalc.annualProfit), note: "Projected first-year cash flow", tone: monthlyCashFlowClass },
    { label: "Cap rate", value: reportCalc.capRate === null ? "-" : fmtPct(reportCalc.capRate), note: "NOI divided by purchase price" },
    { label: "Cash-on-cash", value: reportCalc.cashOnCash === null ? "-" : fmtPct(reportCalc.cashOnCash), note: "Annual cash flow on cash invested" },
    { label: "DSCR", value: reportCalc.dscr === null ? "-" : reportCalc.dscr.toFixed(2), note: "NOI divided by annual debt service" },
    { label: "Break-even rent", value: reportCalc.breakEvenRent === null ? "-" : fmtUSD(reportCalc.breakEvenRent), note: "Rent needed to cover monthly costs" },
    { label: "Expense ratio", value: reportCalc.expenseRatio === null ? "-" : fmtPct(reportCalc.expenseRatio), note: "Annual operating costs versus rent" },
    { label: "Gross yield", value: reportCalc.grossYield === null ? "-" : fmtPct(reportCalc.grossYield), note: "Annual rent divided by price" },
  ];
  const operatingRows = [
    ["Gross scheduled monthly rent", fmtUSD(reportCalc.rentMid)],
    ["Vacancy reserve", `-${fmtUSD(reportCalc.vacancy)}`],
    ["Management fee", `-${fmtUSD(reportCalc.mgmtFee)}`],
    ["Effective monthly rent", fmtUSD(reportCalc.effectiveRentMid)],
    ["Property tax", `-${fmtUSD(reportCalc.taxMonthly)}`],
    ["Insurance", `-${fmtUSD(toNum(reportValues.insurance))}`],
    ["Other expenses", `-${fmtUSD(toNum(reportValues.hoa))}`],
    ["Repairs / maintenance", `-${fmtUSD(toNum(reportValues.maintenance))}`],
    ["Other monthly costs", `-${fmtUSD(reportCalc.otherMonthlyCosts)}`],
    ["Monthly operating expenses", `-${fmtUSD(reportCalc.monthlyOperatingExpenses)}`],
    ["Net operating income", fmtUSD(reportCalc.noi / 12)],
  ];
  const financingRows = [
    ["Purchase price", reportCalc.purchasePrice ? fmtUSD(reportCalc.purchasePrice) : "-"],
    ["Down payment", downPayment ? fmtUSD(downPayment) : "-"],
    ["Estimated closing costs", closingCosts ? fmtUSD(closingCosts) : "-"],
    ["Total cash invested", reportCalc.cashInvested ? fmtUSD(reportCalc.cashInvested) : "-"],
    ["Loan amount", reportCalc.loanAmount ? fmtUSD(reportCalc.loanAmount) : "-"],
    ["Interest rate", reportCalc.hasLoanInputs ? fmtPct(reportCalc.ratePct) : "-"],
    ["Loan term", reportCalc.hasLoanInputs ? `${reportCalc.termYears} years` : "-"],
    ["Principal + interest", `-${fmtUSD(reportCalc.monthlyPI)}`],
    ["Total debt payment", `-${fmtUSD(reportCalc.monthlyDebtService)}`],
    ["Net monthly cash flow", fmtUSD(reportCalc.monthlyCashFlow)],
  ];

  return (
    <article className="printReport" aria-hidden="true">
      <header className="printHeader">
        <div>
          <div className="printEyebrow">Rental property underwriting packet</div>
          <h1>{title}</h1>
          <p>{address}</p>
        </div>
        <div className="printMeta">
          <strong>Property analysis</strong>
          <div>Generated {formatDate(generatedAt || new Date(), { dateStyle: "medium", timeStyle: "short" })}</div>
          <div>US Letter print format</div>
        </div>
      </header>

      <section className="printSummaryBox">
        {summaryParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section className="printMetricGrid">
        {metricRows.map(({ label, value, note, tone }) => (
          <div className="printMetric" key={label}>
            <span>{label}</span>
            <strong className={tone || ""}>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
      </section>

      <div className="printTwoColumn">
        <section className="printSection">
          <h2>Property Profile</h2>
          <table>
            <tbody>
              <tr><td>Address</td><td>{address}</td></tr>
              <tr><td>Beds / baths</td><td>{`${reportValues.beds || "-"} / ${reportValues.baths || "-"}`}</td></tr>
              <tr><td>Square feet</td><td>{reportValues.sqft || "-"}</td></tr>
              <tr><td>Target monthly rent</td><td>{fmtUSD(toNum(reportValues.targetRent))}</td></tr>
              <tr><td>Rent range reviewed</td><td>{`${fmtUSD(reportCalc.rentLow)} - ${fmtUSD(reportCalc.rentHigh)}`}</td></tr>
            </tbody>
          </table>
        </section>

        <section className="printSection">
          <h2>Acquisition Snapshot</h2>
          <table>
            <tbody>
              <tr><td>Purchase price</td><td>{reportCalc.purchasePrice ? fmtUSD(reportCalc.purchasePrice) : "-"}</td></tr>
              <tr><td>Down payment</td><td>{downPayment ? fmtUSD(downPayment) : "-"}</td></tr>
              <tr><td>Closing costs</td><td>{closingCosts ? fmtUSD(closingCosts) : "-"}</td></tr>
              <tr><td>Total cash invested</td><td>{reportCalc.cashInvested ? fmtUSD(reportCalc.cashInvested) : "-"}</td></tr>
              <tr><td>Estimated loan amount</td><td>{reportCalc.loanAmount ? fmtUSD(reportCalc.loanAmount) : "-"}</td></tr>
            </tbody>
          </table>
        </section>
      </div>

      <section className="printSection">
        <h2>Operating Statement - Monthly</h2>
        <table>
          <thead>
            <tr><th>Line item</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {operatingRows.map(([label, value]) => (
              <tr key={label}><td>{label}</td><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="printSection">
        <h2>Financing And Cash Flow</h2>
        <table>
          <thead>
            <tr><th>Line item</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {financingRows.map(([label, value]) => (
              <tr key={label}><td>{label}</td><td className={label === "Net monthly cash flow" ? monthlyCashFlowClass : ""}>{value}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="printSection printPageBreakAvoid">
        <h2>Projection</h2>
        <table>
          <thead>
            <tr><th>Year</th><th>Annual cash flow</th><th>Projected equity</th><th>Loan balance</th></tr>
          </thead>
          <tbody>
            {projectionRows.map((row) => (
              <tr key={row.year}>
                <td>{row.year}</td>
                <td>{fmtUSD(row.annualCashFlow)}</td>
                <td>{row.equity ? fmtUSD(row.equity) : "-"}</td>
                <td>{row.loanBalance ? fmtUSD(row.loanBalance) : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="printSection">
        <h2>Investment Review Notes</h2>
        {strengthItems.length ? (
          <>
            <h3>Strengths</h3>
            <ul>{strengthItems.map((item) => <li key={item}>{item}</li>)}</ul>
          </>
        ) : null}
        <h3>Risks / Verification Items</h3>
        <ul>
          {(riskItems.length ? riskItems : ["Verify rent, taxes, insurance, repairs, vacancy, management fees, and loan terms before using this report for financing or acquisition decisions."]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {areaItems.length ? (
          <>
            <h3>Market / Area Notes</h3>
            <ul>{areaItems.map((item) => <li key={item}>{item}</li>)}</ul>
          </>
        ) : null}
        <h3>Suggested Next Steps</h3>
        <ul>
          {(nextStepItems.length ? nextStepItems : ["Confirm lender terms, verify rent comps, obtain insurance quotes, and review property tax records."]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3>Assumptions</h3>
        <p>{normalized.assumptions || "Purchase price is used for return metrics and projection; monthly cash flow uses rent minus operating expenses and debt service."}</p>
      </section>

      <footer className="printFooter">
        <div>
          {sourceItems.length ? sourceItems.join(" | ") : "Figures are based on user-reviewed inputs and available property data."}
          {" "}For review only; verify against leases, lender terms, tax records, insurance quotes, inspections, and local market sources.
        </div>
        <div className="printFooterBrand">Prepared with RentMax AI</div>
      </footer>
    </article>
  );
}

export { RentEvidencePanel, PropertyLookupFallback, DraftPreviewPanel, StructuredAISummary, PrintableReport };
