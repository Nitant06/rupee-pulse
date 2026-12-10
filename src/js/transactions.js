const inFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  return inFormatter.format(amount);
}

export function formatDisplayDate(isoDate) {
  return new Date(isoDate + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function calculateKPIs(transactions) {
  let income = 0;
  let expenses = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;

    if (tx.type === "income") {
      income += amount;
    } else if (tx.type === "expense") {
      expenses += amount;
    }
  }

  const balance = income - expenses;

  const savingsRate =
    income === 0 ? 0 : Number(((balance / income) * 100).toFixed(1));

  return {
    income,
    expenses,
    balance,
    savingsRate,
  };
}

export function filterTransactions(
  transactions,
  searchTerm = "",
  category = "All",
) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  return transactions
    .filter((tx) => {
      const matchesCategory = category === "All" || tx.category === category;
      const matchesSearch =
        normalizedSearch === "" ||
        tx.title.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getCategoryBreakdown(transactions) {
  const categoryTotals = {};
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (tx.type !== "expense") continue;

    const amount = Number(tx.amount) || 0;
    const category = tx.category || "Uncategorized";

    categoryTotals[category] = (categoryTotals[category] || 0) + amount;
    totalExpenses += amount;
  }

  if (totalExpenses === 0) {
    return [];
  }

  return Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: Math.round((amount / totalExpenses) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}
