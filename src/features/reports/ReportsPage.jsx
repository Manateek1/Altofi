import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { EmptyState, fmtPct, fmtUSD, formatDate } from "../../app/appSupport.jsx";

function ReportsPage({ reports, onLoadReport, onDeleteReport, globalSearch, onStartReport, loading }) {
  const [reportsTab, setReportsTab] = useState("library");
  const filteredReports = useMemo(() => {
    const terms = String(globalSearch || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (!terms.length) return reports;
    return reports.filter((report) => {
      const hay = [report.name, report.address, ...(report.tags || [])].map(x => String(x || "")).join(" ").toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [reports, globalSearch]);
  const reportStats = useMemo(() => {
    const rents = [];
    const cashFlows = [];
    const caps = [];
    const cocs = [];
    let positiveCf = 0;
    reports.forEach((report) => {
      if (Number.isFinite(report.rent)) rents.push(report.rent);
      if (Number.isFinite(report.cf)) {
        cashFlows.push(report.cf);
        if (report.cf >= 0) positiveCf += 1;
      }
      if (Number.isFinite(report.cap)) caps.push(report.cap);
      if (Number.isFinite(report.coc)) cocs.push(report.coc);
    });
    const avg = (arr) => (arr.length ? arr.reduce((sum, v) => sum + v, 0) / arr.length : null);
    const median = (arr) => {
      if (!arr.length) return null;
      const sorted = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    };
    return {
      avgRent: avg(rents),
      avgCashFlow: avg(cashFlows),
      medianCap: median(caps),
      avgCoc: avg(cocs),
      positiveCfPct: reports.length ? (positiveCf / reports.length) * 100 : 0,
    };
  }, [reports]);
  const comparisonChartData = useMemo(() => {
    const sorted = [...reports].sort((a, b) => (b.rent || 0) - (a.rent || 0));
    return sorted.slice(0, 10).map((report) => {
      const safeName = report.name || "Report";
      return {
        name: safeName.length > 14 ? `${safeName.slice(0, 14)}...` : safeName,
        rent: Math.round(report.rent || 0),
        cashFlow: Math.round(report.cf || 0),
        capRate: report.cap == null ? null : Math.round(report.cap * 100) / 100,
        coc: report.coc == null ? null : Math.round(report.coc * 100) / 100,
        noi: Math.round(report.noi || 0),
      };
    });
  }, [reports]);
  const tooltipStyle = { background: "var(--card)", borderColor: "var(--border)", color: "var(--ink)" };
  const tickStyle = { fill: "var(--ink)", fontSize: 11 };
  if (loading) {
    return (
      <section className="homeGrid" style={{ marginTop: 24 }}>
        {Array.from({ length: 6 }).map((_, idx) => (
          <article key={idx} className="homeCard">
            <div className="skeleton" style={{ height: 18, width: "70%", marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 14, width: "90%", marginBottom: 16 }} />
            <div className="skeleton" style={{ height: 12, width: "60%", marginBottom: 6 }} />
            <div className="skeleton" style={{ height: 12, width: "50%", marginBottom: 6 }} />
            <div className="skeleton" style={{ height: 12, width: "65%" }} />
          </article>
        ))}
      </section>
    );
  }
  return (
    <div>
      <section className="homeHero">
        <div className="homeHeroContent">
          <div className="homeEyebrow">Reports library</div>
          <h2 className="homeTitle">Every report, organized and ready.</h2>
          <p className="homeSubtitle">
            Keep your underwriting clean, formal, and ready to share. Reports are built
            from saved properties and include the full financial story.
          </p>
          <div className="pillRow">
            <span className="pillTag">Saved reports</span>
            <span className="pillTag">Share-ready</span>
            <span className="pillTag">CSV + PDF</span>
            <span className="pillTag">AI summary</span>
          </div>
        </div>
        <div className="homeStats">
          <div className="homeStat">
            <div className="homeStatLabel">Total reports</div>
            <div className="homeStatValue">{reports.length}</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Latest update</div>
            <div className="homeStatValue">Saved instantly</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Formats</div>
            <div className="homeStatValue">PDF + CSV</div>
          </div>
        </div>
      </section>

      <div className="homeTabs">
        <button
          className={`homeTab ${reportsTab === "library" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => setReportsTab("library")}
        >
          Library
        </button>
        <button
          className={`homeTab ${reportsTab === "insights" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => setReportsTab("insights")}
        >
          Portfolio Insights
        </button>
      </div>

      {reportsTab === "insights" ? (
        <section className="card" style={{ marginTop: 18 }}>
          <div className="sectionEyebrow">Portfolio insights</div>
          <h3 className="sectionTitle">Comparisons across your properties</h3>
          <div className="sectionSub">A roll-up view of rent, cash flow, and performance benchmarks.</div>

          {reports.length === 0 ? (
            <div className="limitNote" style={{ marginTop: 12 }}>
              Save a report to unlock portfolio comparisons.
            </div>
          ) : (
            <>
              <div className="analysisCards">
                <div className="analysisCard">
                  <div className="label">Average rent</div>
                  <div className="analysisValue">{reportStats.avgRent == null ? "-" : fmtUSD(reportStats.avgRent)}</div>
                  <div className="analysisHint">Across {reports.length} properties</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Average cash flow</div>
                  <div className="analysisValue">{reportStats.avgCashFlow == null ? "-" : fmtUSD(reportStats.avgCashFlow)}</div>
                  <div className="analysisHint">Monthly average</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Median cap rate</div>
                  <div className="analysisValue">{reportStats.medianCap == null ? "-" : fmtPct(Math.round(reportStats.medianCap * 100) / 100)}</div>
                  <div className="analysisHint">Portfolio midpoint</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Positive cash flow</div>
                  <div className="analysisValue">{reports.length ? `${Math.round(reportStats.positiveCfPct)}%` : "-"}</div>
                  <div className="analysisHint">Share of properties</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Average CoC</div>
                  <div className="analysisValue">{reportStats.avgCoc == null ? "-" : fmtPct(Math.round(reportStats.avgCoc * 100) / 100)}</div>
                  <div className="analysisHint">Annual cash-on-cash</div>
                </div>
              </div>

              {comparisonChartData.length > 0 ? (
                <>
                  <div className="chartGrid" style={{ marginTop: 16 }}>
                    <div className="chartCard">
                      <div className="chartTitle">Rent vs Cash Flow</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={comparisonChartData}>
                          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={tickStyle} />
                          <YAxis tick={tickStyle} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend wrapperStyle={{ color: "var(--ink)", fontSize: 11 }} />
                          <Bar dataKey="rent" name="Rent" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="cashFlow" name="Cash Flow" fill="var(--accent-2)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="chartCard">
                      <div className="chartTitle">Cap Rate vs CoC %</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={comparisonChartData}>
                          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={tickStyle} />
                          <YAxis tick={tickStyle} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend wrapperStyle={{ color: "var(--ink)", fontSize: 11 }} />
                          <Bar dataKey="capRate" name="Cap Rate" fill="var(--accent-2)" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="coc" name="CoC" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="chartGrid" style={{ marginTop: 16 }}>
                    <div className="chartCard">
                      <div className="chartTitle">NOI vs Cash Flow</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={comparisonChartData}>
                          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={tickStyle} />
                          <YAxis tick={tickStyle} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend wrapperStyle={{ color: "var(--ink)", fontSize: 11 }} />
                          <Bar dataKey="noi" name="NOI" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="cashFlow" name="Cash Flow" fill="var(--accent-2)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="limitNote" style={{ marginTop: 8 }}>
                    Showing the top 10 reports by rent for charts.
                  </div>
                </>
              ) : (
                <div className="chartEmpty" style={{ marginTop: 16 }}>Add reports to see portfolio charts.</div>
              )}

              <div className="tableWrap" style={{ marginTop: 18 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Report</th>
                      <th>Rent</th>
                      <th>Cash Flow</th>
                      <th>Cap %</th>
                      <th>CoC %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id}>
                        <td style={{ textAlign: "left" }}>
                          <div style={{ fontWeight: 600 }}>{report.name}</div>
                          <div className="limitNote">{report.address || "—"}</div>
                        </td>
                        <td className="mono">{fmtUSD(report.rent)}</td>
                        <td className={`mono ${report.cf >= 0 ? "pos" : "neg"}`}>{fmtUSD(report.cf)}</td>
                        <td className="mono">{report.cap == null ? "-" : fmtPct(Math.round(report.cap * 100) / 100)}</td>
                        <td className="mono">{report.coc == null ? "-" : fmtPct(Math.round(report.coc * 100) / 100)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      ) : reports.length === 0 ? (
        <section className="card" style={{ marginTop: 24 }}>
          <EmptyState
            title="No saved analyses yet."
            text="Start an underwriting report, then save it here for comparison, exports, and follow-up."
            actions={[{ label: "Start Analysis", primary: true, onClick: onStartReport }]}
          />
        </section>
      ) : (
        <section className="homeGrid">
          {filteredReports.map((report) => (
            <article key={report.id} className="homeCard">
              <h3 className="homeCardTitle">{report.name}</h3>
              <p className="homeCardText">{report.address || "No address saved yet."}</p>
              {report.tags?.length > 0 && (
                <div className="tagWrap" style={{ marginTop: 8 }}>
                  {report.tags.map((tag) => (
                    <span key={tag} className="tagChip">{tag}</span>
                  ))}
                </div>
              )}
              <div className="reportMeta">
                <div className="reportRow">
                  <span className="label">Rent</span>
                  <span className="mono">{fmtUSD(report.rent)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Cash Flow</span>
                  <span className={`mono ${report.cf >= 0 ? "pos" : "neg"}`}>{fmtUSD(report.cf)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">NOI</span>
                  <span className="mono">{fmtUSD(report.noi)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Cap Rate</span>
                  <span className="mono">{report.cap == null ? "-" : fmtPct(Math.round(report.cap * 100) / 100)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Cash-on-cash</span>
                  <span className="mono">{report.coc == null ? "-" : fmtPct(Math.round(report.coc * 100) / 100)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Last saved</span>
                  <span className="mono">{report.updatedAt ? formatDate(report.updatedAt, { dateStyle: "medium", timeStyle: "short" }) : "—"}</span>
                </div>
              </div>
              <div className="reportActions">
                <button className="btn btnSecondary" type="button" onClick={() => onLoadReport(report.id)}>Load Report</button>
                <button className="btn btnDanger" type="button" onClick={() => onDeleteReport(report.id)}>Delete</button>
              </div>
            </article>
          ))}
          {filteredReports.length === 0 && (
            <EmptyState
              title="No saved analyses match this search."
              text="Try another search term or start a new analysis."
              actions={[{ label: "Start Analysis", primary: true, onClick: onStartReport }]}
            />
          )}
        </section>
      )}
    </div>
  );
}

export default ReportsPage;
