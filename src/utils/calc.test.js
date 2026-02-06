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
      pmiAnnualPct: "1",
      closingCostPct: "3",
      useLoan: "1",
      capexAnnual: "0",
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
