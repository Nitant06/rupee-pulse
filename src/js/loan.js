export function calculateLoanPrepayment({
  principal,
  annualRate,
  tenureYears,
  extraMonthly,
} = {}) {
  const safePrincipal = Math.max(0, Number(principal) || 0);
  const safeAnnualRate = Math.max(0, Number(annualRate) || 0);
  const safeTenureYears = Math.max(1, Number(tenureYears) || 0);
  const safeExtraMonthly = Math.max(0, Number(extraMonthly) || 0);

  // 2. Calculate Standard EMI

  const totalMonths = Math.round(safeTenureYears * 12);
  const monthlyRate = safeAnnualRate / 12 / 100;

  let standardEMI = 0;

  if (safePrincipal === 0) {
    return {
      standardEMI: 0,
      standardTotalInterest: 0,
      prepayMonthlyOutflow: 0,
      prepayTotalInterest: 0,
      interestSaved: 0,
      timeSavedText: "0 mos",
    };
  }

  if (safePrincipal > 0) {
    if (monthlyRate === 0) {
      standardEMI = safePrincipal / totalMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      standardEMI = (safePrincipal * monthlyRate * factor) / (factor - 1);
    }
  }

  const standardTotalInterest = Math.max(
    0,
    standardEMI * totalMonths - safePrincipal,
  );

  // 3. Simulate Month-by-Month with Extra Prepayment
  let balance = safePrincipal;
  let prepayTotalInterest = 0;
  let prepayMonths = 0;

  while (balance > 0 && prepayMonths < totalMonths) {
    const interestForMonth = balance * monthlyRate;
    let principalPaid = standardEMI + safeExtraMonthly - interestForMonth;

    if (principalPaid <= 0) break;

    if (principalPaid >= balance) {
      prepayTotalInterest += interestForMonth;
      balance = 0;
      prepayMonths++;
      break;
    }

    prepayTotalInterest += interestForMonth;
    balance -= principalPaid;
    prepayMonths++;
  }

  // 4. Format & Return Results
  const interestSaved = Math.max(
    0,
    Math.round(standardTotalInterest - prepayTotalInterest),
  );
  const monthsSaved = Math.max(0, totalMonths - prepayMonths);

  const years = Math.floor(monthsSaved / 12);
  const months = monthsSaved % 12;

  let timeSavedText = "0 mos";
  if (monthsSaved > 0) {
    const parts = [];
    if (years > 0) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
    if (months > 0) parts.push(`${months} ${months === 1 ? "mo" : "mos"}`);
    timeSavedText = parts.join(" ");
  }

  return {
    standardEMI: Math.round(standardEMI),
    standardTotalInterest: Math.round(standardTotalInterest),
    prepayMonthlyOutflow: Math.round(standardEMI + safeExtraMonthly),
    prepayTotalInterest: Math.round(prepayTotalInterest),
    interestSaved,
    timeSavedText,
  };
}
