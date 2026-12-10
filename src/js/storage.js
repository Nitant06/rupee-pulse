const STORAGE_KEY = "rupeePulse_transactions_v1";

const DEFAULT_TRANSACTIONS = [
  {
    id: "tx_1733740800000",
    title: "Monthly Salary",
    amount: 45000,
    type: "income",
    category: "Salary",
    date: "2026-12-01",
  },
  {
    id: "tx_1733740800001",
    title: "PG Rent",
    amount: 12000,
    type: "expense",
    category: "Rent",
    date: "2026-12-03",
  },
  {
    id: "tx_1733740800002",
    title: "Weekly Groceries",
    amount: 2450,
    type: "expense",
    category: "Food",
    date: "2026-12-06",
  },
];

export function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return [...DEFAULT_TRANSACTIONS];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_TRANSACTIONS];
  } catch (error) {
    return [...DEFAULT_TRANSACTIONS];
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error("Failed to save transactions:", error);
  }
}
