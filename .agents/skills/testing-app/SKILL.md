---
name: testing-app
description: Test the Smart-Management Real-Estate Consultants SPA end-to-end (login, manager dashboard, ranking, consultant client filters). Use when verifying UI or business-logic changes.
---

# Testing the Real-Estate Consultants app

RTL Persian, frontend-only SPA (Vite + React). No backend, no secrets — demo accounts and
seed data are hardcoded in `src/app/App.tsx` (`INITIAL_USERS`, `INITIAL_CLIENTS`).
Business logic lives in `src/app/lib/` (auth, filtering, ranking, stats, chart data).

## Setup
- Package manager is **pnpm** (`sudo npm i -g pnpm` if missing, then `pnpm install`).
- Run dev server: `pnpm dev` → http://localhost:5173 (background it, log to a file).
- Unit tests: `pnpm test`; coverage: `pnpm coverage`.
- Maximize browser before recording: `wmctrl -r :ACTIVE: -b add,maximized_vert,maximized_horz`
  (this shifts the login form layout — re-locate the username field via a screenshot after maximizing).

## Demo accounts (click the demo rows on the login page to auto-fill)
- Admin: `admin` / `admin123` → پنل ادمین (user management for all roles + credentials).
- Manager: `manager` / `admin123` → پنل مدیریت (dashboard, ranking, حسابداری, users, calendar tabs).
- Supervisor: `naser` / `pass123` → پنل سرپرست.
- Consultant: `maryam` / `pass123` → پنل مشاور (client list + status filter chips).

## Persistence (localStorage)
- App state (users/clients/tasks/accounting) is persisted to `localStorage` under the `smre:` prefix
  via `usePersistentState` (`src/app/lib/storage.ts`). To test seed values, clear it first:
  `Object.keys(localStorage).filter(k=>k.startsWith('smre:')).forEach(k=>localStorage.removeItem(k))` then reload.
- The logged-in session (`currentUser`) is intentionally NOT persisted — a reload returns to login,
  but all entered data survives. That is expected behavior, not a bug.

## Accounting tab (manager → حسابداری), logic in `src/app/lib/accounting.ts`
- Commission per person = `rate% × that person's own واریزی (paymentAmount)`, rounded.
  - consultant واریزی = sum of their clients' payments; supervisor واریزی = sum across their consultants.
- Summary: درآمد کل = Σ all payments; سود خالص = درآمد − کمیسیون − هزینه; باقی‌مانده = بودجه − هزینه.
- Example assertions (fresh seed): رضا حسینی واریزی 2.2 میلیارد, مژگان امیری (supervisor of رضا) واریزی 2.2 میلیارد.
  At 10% each → 223 میلیون commission each. Budget 5B + expense 300م → سود خالص 2.8 میلیارد, باقی‌مانده 4.7 میلیارد.

## Known-good seed expectations (useful as adversarial assertions)
- Manager dashboard totals: سرپرستان 4, مشاوران 5, مشتریان 12, قراردادها 5, واریز کل 3.5 میلیارد, ارزش قرار 34.3 میلیارد.
- Ranking order (closed contracts desc, then payment desc):
  رضا حسینی(2) > علی محمدی(1,720M) > مریم احمدی(1,500M) > نگار طاهری(1,85M) > سارا کریمی(0).
- Consultant maryam: 3 clients, 1 contract, 1 negotiating, 500M; filter chips انتظار(0) تماس(1) مذاکره(1) بسته شد(1) انصراف(0).
- Invalid login shows banner "نام کاربری یا رمز عبور اشتباه است" and stays on login page.

## Tips
- Logout icon is the arrow icon top-left of the header; returns to the login page.
- The stripped DOM returned with each screenshot is reliable for reading Persian text/counts.
- No CI is configured on the repo — nothing to wait on.
- **Persian text cannot be typed via the automation harness (xdotool drops non-ASCII).** When a
  form requires a text field (e.g. new user's name), use Latin text for the value — the app itself
  accepts Persian fine; it's only a test-tooling limitation. Latin usernames/passwords type fine.
- The admin/primary-manager accounts are protected from deletion (no trash icon).

## Devin Secrets Needed
None — the app is entirely client-side with hardcoded demo data.
