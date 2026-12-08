document.addEventListener("DOMContentLoaded", () => {
  const expenseTabBtn = document.getElementById("tab-expense");
  const loanTabBtn = document.getElementById("tab-loan");
  const expenseView = document.getElementById("expense-view");
  const loanView = document.getElementById("loan-view");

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

  expenseTabBtn.addEventListener("click", () => switchTab("expense"));
  loanTabBtn.addEventListener("click", () => switchTab("loan"));
});
