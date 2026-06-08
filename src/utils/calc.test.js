import { describe, it, expect } from "vitest";
import { runCalc, mortgagePI } from "./calc.js";

const closeTo = (actual, expected, places = 4) => {
  expect(actual).toBeCloseTo(expected, places);
};

describe("mortgagePI", () => {
  it("handles zero interest rate", () => {
    const payment = mortgagePI(120000, 0, 30);
    closeTo(payment, 120000 / (30 * 12));
  });

  it("returns positive payment for typical loan", () => {
    const payment = mortgagePI(250000, 6, 30);
    expect(payment).toBeGreaterThan(0);
  });

  it("matches the standard amortized loan formula", () => {
    const principal = 320000;
    const annualRate = 6.5;
    const years = 30;
    const monthlyRate = annualRate / 100 / 12;
    const payments = years * 12;
    const expected =
      principal *
      monthlyRate *
      Math.pow(1 + monthlyRate, payments) /
      (Math.pow(1 + monthlyRate, payments) - 1);

    closeTo(mortgagePI(principal, annualRate, years), expected);
  });
});

describe("runCalc", () => {
  it("computes effective rent and fixed costs", () => {
    const result = runCalc({
      targetRent: "1000",
      vacancyRatePct: "5",
      mgmtFeePct: "10",
      insurance: "100",
      hoa: "50",
      maintenance: "50",
      propertyTaxAnnual: "1200",
      purchasePrice: "100000",
      downPct: "20",
      ratePct: "5",
      termYears: "30",
      closingCostPct: "3",
      useLoan: "1",
      otherMonthlyCosts: "0",
    });

    closeTo(result.rentMid, 1000);
    closeTo(result.vacPct, 5);
    closeTo(result.mgmtPct, 10);
    closeTo(result.vacancy, 50);
    closeTo(result.mgmtFee, 100);
    closeTo(result.effectiveRentMid, 850);
    closeTo(result.taxMonthly, 100);

    const denom = 1 - 0.05 - 0.1;
    closeTo(result.breakEvenRent, result.monthlyFixed / denom, 3);
  });

  it("does not turn purchase price into a monthly expense without loan details", () => {
    const result = runCalc({
      targetRent: "1800",
      purchasePrice: "250000",
      vacancyRatePct: "5",
      mgmtFeePct: "0",
      insurance: "120",
      hoa: "0",
      maintenance: "100",
      propertyTaxAnnual: "3600",
      useLoan: "1",
    });

    closeTo(result.monthlyPI, 0);
    closeTo(result.monthlyCashFlow, 1800 - 90 - 120 - 100 - 300);
    expect(result.capRate).not.toBeNull();
    expect(result.cashOnCash).toBeNull();
  });

  it("keeps vacancy and management separate from operating expenses in cash-flow math", () => {
    const result = runCalc({
      targetRent: "3000",
      vacancyRatePct: "5",
      mgmtFeePct: "8",
      propertyTaxAnnual: "4800",
      insurance: "158",
      hoa: "100",
      maintenance: "200",
      capexAnnual: "0",
      mortgagePI: "2594",
      useLoan: "0",
    });

    closeTo(result.vacancy, 150);
    closeTo(result.mgmtFee, 240);
    closeTo(result.monthlyOperatingExpenses, 858);
    closeTo(result.monthlyDebtService, 2594);
    closeTo(result.monthlyCashFlow, 3000 - 150 - 240 - 858 - 2594);
  });

  it("subtracts other monthly costs from monthly cash flow", () => {
    const result = runCalc({
      targetRent: "2000",
      vacancyRatePct: "0",
      mgmtFeePct: "0",
      insurance: "100",
      hoa: "0",
      maintenance: "100",
      propertyTaxAnnual: "2400",
      otherMonthlyCosts: "100",
      mortgagePI: "500",
      useLoan: "0",
    });

    closeTo(result.otherMonthlyCosts, 100);
    closeTo(result.monthlyOperatingExpenses, 500);
    closeTo(result.monthlyCashFlow, 1000);
  });

  it("keeps calculated mortgage to principal and interest only", () => {
    const result = runCalc({
      targetRent: "2500",
      vacancyRatePct: "0",
      mgmtFeePct: "0",
      insurance: "100",
      hoa: "50",
      maintenance: "150",
      propertyTaxAnnual: "3600",
      purchasePrice: "300000",
      downPct: "10",
      ratePct: "6",
      termYears: "30",
      closingCostPct: "3",
      useLoan: "1",
      otherMonthlyCosts: "100",
    });

    closeTo(result.monthlyOperatingExpenses, 700);
    closeTo(result.monthlyDebtService, result.monthlyPI);
    closeTo(result.noi, (2500 * 12) - (700 * 12));
  });

  it("folds legacy capex and PMI into other monthly costs when no other field exists", () => {
    const result = runCalc({
      targetRent: "2500",
      vacancyRatePct: "0",
      mgmtFeePct: "0",
      insurance: "100",
      hoa: "50",
      maintenance: "150",
      propertyTaxAnnual: "3600",
      purchasePrice: "300000",
      downPct: "10",
      ratePct: "6",
      termYears: "30",
      pmiAnnualPct: "0.5",
      closingCostPct: "3",
      useLoan: "1",
      capexAnnual: "1200",
    });

    closeTo(result.otherMonthlyCosts, 100 + (270000 * 0.005) / 12);
    closeTo(result.monthlyDebtService, result.monthlyPI);
    closeTo(result.monthlyOperatingExpenses, 700 + (270000 * 0.005) / 12);
  });

  it("calculates a nonzero mortgage with default financing assumptions", () => {
    const result = runCalc({
      targetRent: "2400",
      purchasePrice: "400000",
      downPct: "20",
      ratePct: "6.5",
      termYears: "30",
      useLoan: "1",
      otherMonthlyCosts: "0",
    });

    expect(result.monthlyPI).toBeGreaterThan(0);
    closeTo(result.loanAmount, 320000);
  });

  it("calculates a 0% interest loan instead of falling back to manual payment", () => {
    const result = runCalc({
      targetRent: "2500",
      vacancyRatePct: "5",
      mgmtFeePct: "8",
      insurance: "125",
      hoa: "50",
      maintenance: "150",
      propertyTaxAnnual: "4800",
      purchasePrice: "400000",
      downPct: "25",
      ratePct: "0",
      termYears: "30",
      mortgagePI: "9999",
      useLoan: "1",
      otherMonthlyCosts: "100",
    });

    closeTo(result.loanAmount, 300000);
    closeTo(result.monthlyPI, 300000 / 360);
    closeTo(result.monthlyDebtService, 300000 / 360);
    expect(result.hasLoanInputs).toBe(true);
  });

  it("clamps down payment percent and negative annual tax values", () => {
    const result = runCalc({
      targetRent: "2000",
      propertyTaxAnnual: "-3600",
      purchasePrice: "300000",
      downPct: "150",
      ratePct: "5",
      termYears: "30",
      useLoan: "1",
    });

    closeTo(result.downPct, 100);
    closeTo(result.loanAmount, 0);
    closeTo(result.taxMonthly, 0);
    expect(result.capRate).not.toBeNull();
  });

  it("clamps invalid inputs", () => {
    const result = runCalc({
      targetRent: "-500",
      vacancyRatePct: "-5",
      mgmtFeePct: "400",
      propertyTaxAnnual: "-100",
      useLoan: "0",
      mortgagePI: "0",
    });

    closeTo(result.rentMid, 0);
    closeTo(result.vacPct, 0);
    closeTo(result.mgmtPct, 100);
    closeTo(result.taxMonthly, 0);
    closeTo(result.monthlyPI, 0);
  });
});
