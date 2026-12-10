# RupeePulse — Personal Finance & Loan Prepayment Dashboard

A clean, responsive personal finance web application built for Indian users to track monthly cash flow (₹) and simulate how extra monthly loan prepayments reduce total interest and loan tenure.

Built from scratch using **HTML5, Tailwind CSS, and Vanilla JavaScript**—without frameworks or AI code-completion—to focus on core frontend fundamentals, clean UI architecture, and modular state management.

🔗 **Live Demo:** [https://rupee-pulse.nitant-dev.workers.dev](https://rupee-pulse.nitant-dev.workers.dev) _(updating live as milestones ship)_

---

## Tech Stack

- **Markup:** Semantic HTML5
- **Styling:** Tailwind CSS (responsive mobile-first layout)
- **Scripting:** Vanilla JavaScript (ES6 Modules)
- **Deployment:** Cloudflare Pages (auto-deployed from GitHub `main`)

---

## Project Roadmap

- [x] **Milestone 1 — Responsive UI & Navigation Shell**
  - Sticky top navigation bar with live tab switching between _Expense Tracker_ and _Loan Prepayment Simulator_
  - 4-card KPI summary header (Net Balance, Monthly Income, Monthly Expenses, Savings Rate)
  - Transaction entry form and searchable/filterable transactions workspace
  - Loan prepayment parameter sliders (Principal, Interest Rate, Tenure, Extra Monthly Prepayment) and impact comparison layout
  - Live deployment on Cloudflare Pages
- [x] **Milestone 2 — Expense State, INR Formatting & Persistence**
  - Add, delete, search, and filter transactions dynamically
  - Indian Rupee (`en-IN`) formatting and live KPI recalculation
  - Client-side persistence using `localStorage`
  - Visual category spending breakdown chart
- [ ] **Milestone 3 — Loan Prepayment Math Engine & CSV Export**
  - Accurate EMI & month-by-month amortization calculation with extra prepayment impact
  - Synchronized range sliders and numeric inputs
  - 1-click CSV export for transaction records
  - Final Lighthouse performance & accessibility optimization

---

## Project Structure

```text
rupee-pulse/
├── index.html          # Main dashboard layout & view sections
├── README.md           # Project documentation
├── .gitignore          # Ignored local/editor files
└── src/
    ├── css/
    │   └── style.css   # Custom styles
    └── js/
        └── app.js      # Entry point & tab-switching logic
```
