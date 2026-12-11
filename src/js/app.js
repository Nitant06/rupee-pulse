import { loadTransactions, saveTransactions } from "./storage.js";
import {
  formatINR,
  formatDisplayDate,
  calculateKPIs,
  filterTransactions,
  getCategoryBreakdown,
  exportTransactionsCSV,
} from "./transactions.js";
import { calculateLoanPrepayment } from "./loan.js";

const CATEGORY_COLORS = {
  Rent: "#10B981",
  Food: "#F97316",
  Transport: "#3B82F6",
  Utilities: "#EAB308",
  Freelance: "#06B6D4",
  Salary: "#14B8A6",
  Other: "#64748B",
};

document.addEventListener("DOMContentLoaded", () => {
  const expenseTabBtn = document.getElementById("tab-expense");
  const loanTabBtn = document.getElementById("tab-loan");
  const expenseView = document.getElementById("expense-view");
  const loanView = document.getElementById("loan-view");

  let transactions = loadTransactions();

  const getTodayISO = () => new Date().toLocaleDateString("en-CA");

  const kpiBalance = document.getElementById("kpi-balance");
  const kpiIncome = document.getElementById("kpi-income");
  const kpiExpenses = document.getElementById("kpi-expenses");
  const kpiSavings = document.getElementById("kpi-savings");

  const txForm = document.getElementById("tx-form");
  const txTitleInput = document.getElementById("tx-title");
  const txAmountInput = document.getElementById("tx-amount");
  const txCategoryInput = document.getElementById("tx-category");
  const txDateInput = document.getElementById("tx-date");
  const txError = document.getElementById("tx-error");

  const searchInput = document.getElementById("search-input");
  const filterCategory = document.getElementById("filter-category");
  const txList = document.getElementById("tx-list");
  const spendingChart = document.getElementById("spending-chart");

  txDateInput.value = getTodayISO();

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  const activeClasses = ["bg-emerald-600", "text-white", "shadow-sm"];
  const inactiveClasses = [
    "bg-slate-100",
    "text-slate-600",
    "hover:bg-slate-200",
  ];

  function switchTab(activeTab) {
    if (activeTab === "expense") {
      expenseView.classList.remove("hidden");
      loanView.classList.add("hidden");

      expenseTabBtn.classList.add(...activeClasses);
      expenseTabBtn.classList.remove(...inactiveClasses);

      loanTabBtn.classList.add(...inactiveClasses);
      loanTabBtn.classList.remove(...activeClasses);
    } else {
      loanView.classList.remove("hidden");
      expenseView.classList.add("hidden");

      loanTabBtn.classList.add(...activeClasses);
      loanTabBtn.classList.remove(...inactiveClasses);

      expenseTabBtn.classList.add(...inactiveClasses);
      expenseTabBtn.classList.remove(...activeClasses);
    }
  }

  function renderKPIs() {
    const { income, expenses, balance, savingsRate } =
      calculateKPIs(transactions);

    kpiBalance.textContent = formatINR(balance);
    kpiIncome.textContent = formatINR(income);
    kpiExpenses.textContent = formatINR(expenses);
    kpiSavings.textContent = `${savingsRate}%`;

    // Toggle negative vs. positive/zero balance color
    kpiBalance.classList.toggle("text-rose-600", balance < 0);
    kpiBalance.classList.toggle("text-slate-900", balance >= 0);
  }

  function renderSpendingChart() {
    const rawBreakdown = getCategoryBreakdown(transactions);

    // Support an array of category objects or an object of category totals.
    const breakdown = (
      Array.isArray(rawBreakdown)
        ? rawBreakdown
        : Object.entries(rawBreakdown || {}).map(([category, amount]) => ({
            category,
            amount,
          }))
    )
      .map((item) => ({
        category: item.category || item.name || "Other",
        amount: Number(item.amount ?? item.total ?? item.value ?? 0),
      }))
      .filter((item) => item.amount > 0);

    // Show a message when there are no expenses.
    if (breakdown.length === 0) {
      spendingChart.innerHTML = `
      <p class="py-8 text-center text-sm text-slate-400">
        No spending data yet.
      </p>
    `;
      return;
    }

    const total = breakdown.reduce((sum, item) => sum + item.amount, 0);

    const fallbackColors = [
      "#06B6D4",
      "#8B5CF6",
      "#F43F5E",
      "#84CC16",
      "#F59E0B",
    ];

    // Calculate percentage and assign a colour to each category.
    const chartData = breakdown.map((item, index) => ({
      ...item,
      percentage: (item.amount / total) * 100,
      color:
        CATEGORY_COLORS[item.category] ||
        fallbackColors[index % fallbackColors.length],
    }));

    // Generate the conic-gradient segments.
    let currentAngle = 0;

    const gradientStops = chartData.map((item) => {
      const startAngle = currentAngle;
      currentAngle += item.percentage * 3.6;

      return `${item.color} ${startAngle}deg ${currentAngle}deg`;
    });

    // Render chart and side-by-side legend.
    spendingChart.innerHTML = `
    <div class="flex flex-col sm:flex-row items-center gap-6">

      <!-- Donut Chart -->
      <div
        class="relative h-40 w-40 shrink-0 rounded-full"
        style="background: conic-gradient(${gradientStops.join(", ")})"
      >
        <div class="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-white">
          <span class="text-xs text-slate-400">
            Total Spent
          </span>

          <span class="text-sm font-bold text-slate-900">
            ${formatINR(total)}
          </span>
        </div>
      </div>

      <!-- Category Legend -->
      <div class="flex w-full flex-1 flex-col gap-3">
        ${chartData
          .map(
            (item) => `
              <div class="flex items-center justify-between gap-3">

                <div class="flex min-w-0 items-center gap-2">
                  <span
                    class="h-3 w-3 shrink-0 rounded-full"
                    style="background-color: ${item.color}"
                  ></span>

                  <span class="truncate text-sm text-slate-600">
                    ${escapeHTML(item.category)}
                  </span>
                </div>

                <div class="flex shrink-0 items-center gap-2">
                  <span class="text-sm font-medium text-slate-900">
                    ${formatINR(item.amount)}
                  </span>

                  <span class="text-xs text-slate-400">
                    ${item.percentage.toFixed(1)}%
                  </span>
                </div>

              </div>
            `,
          )
          .join("")}
      </div>

    </div>
  `;
  }

  function renderTransactionList() {
    const filtered = filterTransactions(
      transactions,
      searchInput.value,
      filterCategory.value,
    );

    if (filtered.length === 0) {
      txList.innerHTML = `
      <p class="py-8 text-center text-sm text-slate-400">
        No transactions found.
      </p>
    `;
      return;
    }

    txList.innerHTML = filtered
      .map((tx) => {
        const isIncome = tx.type === "income";
        const badgeClasses = isIncome
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700";
        const amountClasses = isIncome ? "text-emerald-600" : "text-rose-600";
        const sign = isIncome ? "+" : "-";

        return `
        <div class="flex items-center justify-between py-3.5 px-2 hover:bg-slate-50 rounded-lg transition-colors">
          <div class="min-w-0 pr-4">
            <p class="text-sm font-semibold text-slate-900 truncate">
              ${escapeHTML(tx.title)}
            </p>
            <div class="flex items-center gap-2 mt-1">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${badgeClasses}">
                ${escapeHTML(tx.category)}
              </span>
              <span class="text-xs text-slate-400">
                ${formatDisplayDate(tx.date)}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-3 shrink-0">
            <span class="text-sm font-semibold ${amountClasses}">
              ${sign}${formatINR(tx.amount)}
            </span>
            <button
              type="button"
              data-id="${tx.id}"
              aria-label="Delete transaction"
              class="delete-tx-btn p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
            >
              <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      `;
      })
      .join("");
  }

  function renderDashboard() {
    renderKPIs();
    renderTransactionList();
    renderSpendingChart();
  }

  function bindSliderAndInput(sliderEl, inputEl, min, max, onUpdate) {
    if (!sliderEl || !inputEl) return;

    sliderEl.addEventListener("input", () => {
      inputEl.value = sliderEl.value;
      onUpdate();
    });

    inputEl.addEventListener("input", () => {
      const val = parseFloat(inputEl.value);
      if (isNaN(val)) return;

      const clamped = Math.min(Math.max(val, min), max);
      sliderEl.value = clamped;
      onUpdate();
    });

    inputEl.addEventListener("blur", () => {
      const val = parseFloat(inputEl.value);
      const clamped = isNaN(val) ? min : Math.min(Math.max(val, min), max);
      inputEl.value = clamped;
      sliderEl.value = clamped;
      onUpdate();
    });
  }

  function renderLoanSummary() {
    const principal =
      parseFloat(document.getElementById("loan-principal-input")?.value) || 0;
    const annualRate =
      parseFloat(document.getElementById("loan-rate-input")?.value) || 0;
    const tenureYears =
      parseFloat(document.getElementById("loan-tenure-input")?.value) || 1;
    const extraMonthly =
      parseFloat(document.getElementById("loan-prepay-input")?.value) || 0;

    const {
      standardEMI,
      standardTotalInterest,
      prepayMonthlyOutflow,
      prepayTotalInterest,
      interestSaved,
      timeSavedText,
    } = calculateLoanPrepayment({
      principal,
      annualRate,
      tenureYears,
      extraMonthly,
    });

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText("loan-interest-saved", formatINR(interestSaved));
    setText("loan-time-saved", `Time Saved: ${timeSavedText}`);
    setText("loan-standard-emi", formatINR(standardEMI));
    setText("loan-standard-interest", formatINR(standardTotalInterest));
    setText("loan-prepay-outflow", formatINR(prepayMonthlyOutflow));
    setText("loan-prepay-interest", formatINR(prepayTotalInterest));
  }

  bindSliderAndInput(
    document.getElementById("loan-principal-slider"),
    document.getElementById("loan-principal-input"),
    100000,
    10000000,
    renderLoanSummary,
  );

  bindSliderAndInput(
    document.getElementById("loan-rate-slider"),
    document.getElementById("loan-rate-input"),
    5,
    18,
    renderLoanSummary,
  );

  bindSliderAndInput(
    document.getElementById("loan-tenure-slider"),
    document.getElementById("loan-tenure-input"),
    1,
    30,
    renderLoanSummary,
  );

  bindSliderAndInput(
    document.getElementById("loan-prepay-slider"),
    document.getElementById("loan-prepay-input"),
    0,
    100000,
    renderLoanSummary,
  );

  const exportCsvBtn = document.getElementById("export-csv-btn");
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", () =>
      exportTransactionsCSV(transactions),
    );
  }

  // Run immediately on load so default ₹25,00,000 math displays right away
  renderLoanSummary();

  // 1. Form Submit: Validate & Add New Transaction
  txForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = txTitleInput.value.trim();
    const amount = Number(txAmountInput.value);
    const type = document.querySelector('input[name="tx-type"]:checked').value;
    const category = txCategoryInput.value;
    const date = txDateInput.value;

    // Validate inputs
    if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
      txError.textContent =
        "Please enter a valid title, positive amount, and date.";
      txError.classList.remove("hidden");
      return;
    }

    // Hide error if valid
    txError.textContent = "";
    txError.classList.add("hidden");

    // Build new transaction object
    const newTx = {
      id: crypto.randomUUID ? crypto.randomUUID() : "tx_" + Date.now(),
      title,
      amount,
      type,
      category,
      date,
    };

    // Prepend to state, persist, reset form, and re-render
    transactions.unshift(newTx);
    saveTransactions(transactions);

    txForm.reset();
    txDateInput.value = getTodayISO();
    renderDashboard();
  });

  // 2. Delete Transaction via Event Delegation
  txList.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest("button[data-id]");
    if (!deleteBtn) return;

    const id = deleteBtn.dataset.id;
    transactions = transactions.filter((tx) => tx.id !== id);

    saveTransactions(transactions);
    renderDashboard();
  });

  // 3. Live Search & Category Filter
  searchInput.addEventListener("input", renderTransactionList);
  filterCategory.addEventListener("change", renderTransactionList);

  // Initial render on page load
  renderDashboard();

  expenseTabBtn.addEventListener("click", () => switchTab("expense"));
  loanTabBtn.addEventListener("click", () => switchTab("loan"));
});
