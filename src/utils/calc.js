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

  const taxMonthly = Math.max(0, toNum(v.propertyTaxAnnual)) / 12;
  const ins = Math.max(0, toNum(v.insurance));
  const hoa = Math.max(0, toNum(v.hoa));
  const maint = Math.max(0, toNum(v.maintenance));
  const mortOverride = Math.max(0, toNum(v.mortgagePI));

  const purchasePrice = Math.max(0, toNum(v.purchasePrice));
  const downPct = Math.max(0, toNum(v.downPct));
  const ratePct = Math.max(0, toNum(v.ratePct));
  const termYears = Math.max(1, toNum(v.termYears));
  const closingPct = Math.max(0, toNum(v.closingCostPct));
  const pmiPct = Math.max(0, toNum(v.pmiAnnualPct));
  const useLoan = String(v.useLoan || "1") === "1";

  const loanAmount = Math.max(0, purchasePrice * (1 - downPct / 100));
  const monthlyPI = useLoan && purchasePrice > 0 ? mortgagePI(loanAmount, ratePct, termYears) : mortOverride;
  const monthlyPMI = useLoan && downPct < 20 && pmiPct > 0 ? (loanAmount * (pmiPct / 100)) / 12 : 0;

  const otherFixed = ins + hoa + maint + monthlyPMI;
  const monthlyFixed = taxMonthly + otherFixed + monthlyPI;

  const monthlyCashFlow = effectiveRentMid - monthlyFixed;
  const annualProfit = monthlyCashFlow * 12;

  const capexAnnual = Math.max(0, toNum(v.capexAnnual));
  const noi = (effectiveRentMid * 12) - toNum(v.propertyTaxAnnual) - ((ins + hoa + maint) * 12);
  const capRate = purchasePrice > 0 ? (noi / purchasePrice) * 100 : null;

  const annualDebt = monthlyPI * 12;
  const dscr = annualDebt > 0 ? noi / annualDebt : null;

  const cashInvested = purchasePrice > 0 ? (purchasePrice * (downPct / 100)) + (purchasePrice * (closingPct / 100)) : 0;
  const cashOnCash = cashInvested > 0 ? (annualProfit / cashInvested) * 100 : null;

  const denom = 1 - (vacPct / 100) - (mgmtPct / 100);
  const breakEvenRent = denom > 0 ? monthlyFixed / denom : null;
  const breakEvenOcc = rentMid > 0 ? Math.max(0, Math.min(1, (monthlyFixed / rentMid) + (mgmtPct / 100))) : null;

  const opExAnnual = toNum(v.propertyTaxAnnual) + ((ins + hoa + maint) * 12);
  const expenseRatio = rentMid > 0 ? (opExAnnual / (rentMid * 12)) * 100 : null;
  const grossYield = purchasePrice > 0 ? ((rentMid * 12) / purchasePrice) * 100 : null;

  return {
    rentLow, rentMid, rentHigh,
    vacancy, mgmtFee, effectiveRentMid,
    taxMonthly, otherFixed, monthlyFixed,
    monthlyPI, monthlyPMI,
    monthlyCashFlow, annualProfit,
    vacPct, mgmtPct,
    noi, capRate,
    dscr, cashOnCash,
    breakEvenRent, breakEvenOcc,
    purchasePrice, loanAmount, downPct, ratePct, termYears, closingPct, pmiPct, capexAnnual,
    annualDebt, cashInvested, opExAnnual, expenseRatio, grossYield,
  };
}
