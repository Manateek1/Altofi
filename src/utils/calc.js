export const toNum = (v) => {
  const s = String(v ?? "").replace(/,/g, "").trim();
  if (s === "" || s === "-" || s === "." || s === "-.") return 0;
  const x = Number(s);
  return Number.isFinite(x) ? x : 0;
};

export const mortgagePI = (loanAmount, ratePct, termYears) => {
  const P = Math.max(0, loanAmount);
  const r = Math.max(0, ratePct) / 100 / 12;
  const n = Math.max(1, Math.round(termYears * 12));
  if (r === 0) return P / n;
  const pow = Math.pow(1 + r, n);
  return (P * r * pow) / (pow - 1);
};

export function runCalc(values) {
  const v = { ...values };

  const rentMid = Math.max(0, toNum(v.targetRent));
  const rentLow = Math.max(0, rentMid * 0.975);
  const rentHigh = rentMid * 1.025;

  const vacPctRaw = toNum(v.vacancyRatePct);
  const mgmtPctRaw = toNum(v.mgmtFeePct);
  const vacPct = Math.max(0, Math.min(100, vacPctRaw));
  const mgmtPct = Math.max(0, Math.min(100, mgmtPctRaw));

  const vacancy = rentMid * (vacPct / 100);
  const mgmtFee = rentMid * (mgmtPct / 100);
  const effectiveRentMid = Math.max(0, rentMid - vacancy - mgmtFee);

  const propertyTaxAnnual = Math.max(0, toNum(v.propertyTaxAnnual));
  const taxMonthly = propertyTaxAnnual / 12;
  const ins = Math.max(0, toNum(v.insurance));
  const hoa = Math.max(0, toNum(v.hoa));
  const maint = Math.max(0, toNum(v.maintenance));
  const mortOverride = Math.max(0, toNum(v.mortgagePI));
  const hasExplicitOther = v.otherMonthlyCosts !== undefined && v.otherMonthlyCosts !== null && String(v.otherMonthlyCosts).trim() !== "";
  const capexMonthly = Math.max(0, toNum(v.capexAnnual)) / 12;

  const purchasePrice = Math.max(0, toNum(v.purchasePrice));
  const downPct = Math.max(0, Math.min(100, toNum(v.downPct)));
  const ratePct = Math.max(0, toNum(v.ratePct));
  const termYearsRaw = toNum(v.termYears);
  const termYears = Math.max(0, termYearsRaw);
  const closingPct = Math.max(0, toNum(v.closingCostPct));
  const pmiPct = Math.max(0, toNum(v.pmiAnnualPct));
  const useLoan = String(v.useLoan || "1") === "1";

  const loanAmount = Math.max(0, purchasePrice * (1 - downPct / 100));
  const hasLoanInputs = useLoan && purchasePrice > 0 && loanAmount > 0 && termYears > 0;
  const monthlyPI = hasLoanInputs ? mortgagePI(loanAmount, ratePct, termYears) : mortOverride;
  const legacyMonthlyPMI = hasLoanInputs && downPct < 20 && pmiPct > 0 ? (loanAmount * (pmiPct / 100)) / 12 : 0;
  const otherMonthlyCosts = Math.max(0, toNum(v.otherMonthlyCosts)) + (hasExplicitOther ? 0 : capexMonthly + legacyMonthlyPMI);
  const monthlyPMI = 0;

  const monthlyOperatingExpenses = taxMonthly + ins + hoa + maint + otherMonthlyCosts;
  const monthlyDebtService = monthlyPI;
  const otherFixed = ins + hoa + maint + otherMonthlyCosts;
  const monthlyFixed = monthlyOperatingExpenses + monthlyDebtService;
  const monthlyExpenses = monthlyFixed;

  const monthlyCashFlow = effectiveRentMid - monthlyFixed;
  const annualProfit = monthlyCashFlow * 12;

  const capexAnnual = Math.max(0, toNum(v.capexAnnual));
  const noi = (effectiveRentMid * 12) - propertyTaxAnnual - ((ins + hoa + maint + otherMonthlyCosts) * 12);
  const capRate = purchasePrice > 0 ? (noi / purchasePrice) * 100 : null;

  const annualDebt = monthlyDebtService * 12;
  const dscr = annualDebt > 0 ? noi / annualDebt : null;

  const cashInvested = purchasePrice > 0 ? (purchasePrice * (downPct / 100)) + (purchasePrice * (closingPct / 100)) : 0;
  const cashOnCash = cashInvested > 0 ? (annualProfit / cashInvested) * 100 : null;

  const denom = 1 - (vacPct / 100) - (mgmtPct / 100);
  const breakEvenRent = denom > 0 ? monthlyFixed / denom : null;
  const breakEvenOcc = rentMid > 0 ? Math.max(0, Math.min(1, (monthlyFixed / rentMid) + (mgmtPct / 100))) : null;

  const opExAnnual = propertyTaxAnnual + ((ins + hoa + maint + capexMonthly) * 12);
  const expenseRatio = rentMid > 0 ? (opExAnnual / (rentMid * 12)) * 100 : null;
  const grossYield = purchasePrice > 0 ? ((rentMid * 12) / purchasePrice) * 100 : null;
  const projection = buildProjection({
    purchasePrice,
    loanAmount: hasLoanInputs ? loanAmount : 0,
    ratePct,
    termYears,
    rentMid,
    monthlyCashFlow,
    monthlyOperatingExpenses,
    annualDebt,
  });

  return {
    rentLow, rentMid, rentHigh,
    vacancy, mgmtFee, effectiveRentMid,
    taxMonthly, otherFixed, monthlyFixed,
    monthlyPI, monthlyPMI,
    monthlyOperatingExpenses, monthlyDebtService, monthlyExpenses, capexMonthly, otherMonthlyCosts,
    monthlyCashFlow, annualProfit,
    vacPct, mgmtPct,
    noi, capRate,
    dscr, cashOnCash,
    breakEvenRent, breakEvenOcc,
    purchasePrice, loanAmount, downPct, ratePct, termYears, closingPct, pmiPct, capexAnnual,
    annualDebt, cashInvested, opExAnnual, expenseRatio, grossYield,
    hasLoanInputs, projection,
  };
}

function remainingLoanBalance(principal, ratePct, termYears, paymentsMade) {
  if (principal <= 0) return 0;
  const n = Math.max(1, Math.round(termYears * 12));
  const p = Math.min(Math.max(0, paymentsMade), n);
  const r = Math.max(0, ratePct) / 100 / 12;
  if (r === 0) return Math.max(0, principal * (1 - p / n));
  const payment = mortgagePI(principal, ratePct, termYears);
  const balance = principal * Math.pow(1 + r, p) - payment * ((Math.pow(1 + r, p) - 1) / r);
  return Math.max(0, balance);
}

function buildProjection({
  purchasePrice,
  loanAmount,
  ratePct,
  termYears,
  rentMid,
  monthlyCashFlow,
  monthlyOperatingExpenses,
  annualDebt,
}) {
  const appreciationPct = 3;
  const rentGrowthPct = 2;
  const expenseGrowthPct = 2;
  const rows = [];
  for (let year = 1; year <= 10; year += 1) {
    const value = purchasePrice > 0 ? purchasePrice * Math.pow(1 + appreciationPct / 100, year) : 0;
    const loanBalance = loanAmount > 0 ? remainingLoanBalance(loanAmount, ratePct, termYears, year * 12) : 0;
    const annualRent = rentMid * 12 * Math.pow(1 + rentGrowthPct / 100, year - 1);
    const annualExpenses = monthlyOperatingExpenses * 12 * Math.pow(1 + expenseGrowthPct / 100, year - 1);
    const cashFlow = annualRent - annualExpenses - annualDebt;
    rows.push({
      year,
      propertyValue: value,
      loanBalance,
      equity: Math.max(0, value - loanBalance),
      annualCashFlow: Number.isFinite(cashFlow) ? cashFlow : monthlyCashFlow * 12,
    });
  }
  return rows;
}
