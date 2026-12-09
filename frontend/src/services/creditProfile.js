/**
 * Credit readiness calculated from the merchant's Own ledger.
 *
 * No model, no ML service: every number below can be explained to the
 * merchant and to a lender, and it improves only as real records are added.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

const parseAmount = (value) => {
  if (typeof value === "number") return Math.abs(value);
  const cleaned = String(value ?? "").replace(/[^0-9.-]+/g, "");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? Math.abs(num) : 0;
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Unique days with at least one recorded entry inside the window. */
const countActiveDays = (items, windowDays) => {
  const now = new Date();
  const from = startOfDay(new Date(now.getTime() - (windowDays - 1) * DAY_MS));
  const days = new Set();

  items.forEach((item) => {
    const raw = item.createdAt || item.rawDate || item.date;
    if (!raw) return;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime()) || date < from) return;
    days.add(startOfDay(date).toISOString().slice(0, 10));
  });

  return days.size;
};

const tierFor = (score) => {
  if (score >= 80) {
    return {
      tier: "Prime Creditworthy (Tier 1)",
      decision: "Indicative: strong verified ledger — good position to discuss working capital with a lender.",
    };
  }
  if (score >= 60) {
    return {
      tier: "Credit Ready (Tier 2)",
      decision: "Indicative: likely to qualify for supplier credit or a small lender facility.",
    };
  }
  if (score >= 40) {
    return {
      tier: "Building History (Tier 3)",
      decision: "Indicative: keep recording every sale and expense to close the gap to lender thresholds.",
    };
  }
  return {
    tier: "Early History",
    decision: "Indicative: not enough verified records yet. Daily entries build the trail lenders ask for.",
  };
};

export const buildCreditProfile = ({
  balance = 0,
  moneyIn = 0,
  moneyOut = 0,
  transactionsList = [],
} = {}) => {
  const items = Array.isArray(transactionsList) ? transactionsList : [];
  const transactionCount = items.length;

  const income = Math.max(0, Number(moneyIn) || 0);
  const expenses = Math.max(0, Number(moneyOut) || 0);
  const cash = Number(balance) || 0;

  const activeDays30 = countActiveDays(items, 30);
  const activeDays14 = countActiveDays(items, 14);

  const coverageRatio = expenses > 0 ? income / expenses : income > 0 ? 2 : 0;
  const cashBufferMonths = expenses > 0 ? cash / expenses : cash > 0 ? 1 : 0;

  // Each block is capped so no single habit can fake a high score.
  const activityScore = Math.min(30, transactionCount * 2);
  const coverageScore = Math.min(30, coverageRatio * 15);
  const consistencyScore = Math.min(25, activeDays30 * 2.5);
  const cashScore = cash > 0 ? Math.min(15, 5 + cashBufferMonths * 5) : 0;

  const creditScore = Math.round(
    Math.min(100, activityScore + coverageScore + consistencyScore + cashScore)
  );
  const consistencyPct = Math.round(Math.min(100, (activeDays14 / 14) * 100));
  const { tier, decision } = tierFor(creditScore);

  const coveragePct = Math.round(coverageRatio * 100);
  const biggestExpense = items
    .filter((item) => !item.isPositive && !item.isCreditRecovery)
    .reduce(
      (top, item) => {
        const value = parseAmount(item.amount);
        return value > top.value ? { value, title: item.title } : top;
      },
      { value: 0, title: "" }
    );

  const recommendations = [];

  if (transactionCount < 10) {
    recommendations.push(
      `Only ${transactionCount} ${transactionCount === 1 ? "entry" : "entries"} recorded so far. Aim for at least one sale or expense a day so a lender can see 30 days of history.`
    );
  }
  if (expenses > 0 && income < expenses) {
    recommendations.push(
      `Expenses are ${100 - coveragePct}% higher than recorded income (₦${Math.round(income).toLocaleString()} in vs ₦${Math.round(expenses).toLocaleString()} out). Log every cash sale, not just the big ones.`
    );
  }
  if (cash <= 0) {
    recommendations.push(
      "Your ledger currently shows no available cash buffer. Keeping a positive balance is what lenders weigh most heavily."
    );
  }
  if (activeDays14 < 7) {
    recommendations.push(
      `You recorded on ${activeDays14} of the last 14 days. Regular daily entries raise both consistency and credit readiness.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Your ledger is consistent and cash-positive. Keep recording daily so the trail stays lender-ready."
    );
  }

  return {
    creditScore,
    tier,
    decision,
    consistencyPct,
    transactionCount,
    activeDays30,
    activeDays14,
    coverageRatio,
    coveragePct,
    cash,
    income,
    expenses,
    biggestExpense,
    recommendations,
    breakdown: { activityScore, coverageScore, consistencyScore, cashScore },
  };
};
