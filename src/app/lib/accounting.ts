import type { AccountingState, Client, Role, UserAccount } from "./types";

export const EMPTY_ACCOUNTING: AccountingState = {
  totalBudget: 0,
  expenses: [],
  commissionRates: {},
};

export interface CommissionRow {
  id: string;
  name: string;
  role: Role;
  revenue: number;
  ratePct: number;
  commission: number;
}

/** Total paid amount attributable to each consultant, keyed by consultant id. */
export function paymentByConsultant(clients: Client[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const c of clients) {
    map.set(c.consultantId, (map.get(c.consultantId) ?? 0) + c.paymentAmount);
  }
  return map;
}

/**
 * Revenue attributed to a user:
 * - consultant: sum of their own clients' payments.
 * - supervisor: sum of payments from every consultant under them.
 * Anyone else contributes no attributable revenue.
 */
export function userRevenue(
  user: UserAccount,
  users: UserAccount[],
  paid: Map<string, number>,
): number {
  if (user.role === "consultant") return paid.get(user.id) ?? 0;
  if (user.role === "supervisor") {
    return users
      .filter(u => u.role === "consultant" && u.supervisorId === user.id)
      .reduce((sum, u) => sum + (paid.get(u.id) ?? 0), 0);
  }
  return 0;
}

/** Per-consultant/supervisor commission based on rate% of their attributed revenue. */
export function commissionReport(
  users: UserAccount[],
  clients: Client[],
  rates: Record<string, number>,
): CommissionRow[] {
  const paid = paymentByConsultant(clients);
  return users
    .filter(u => u.role === "consultant" || u.role === "supervisor")
    .map(u => {
      const revenue = userRevenue(u, users, paid);
      const ratePct = rates[u.id] ?? 0;
      return {
        id: u.id,
        name: u.name,
        role: u.role,
        revenue,
        ratePct,
        commission: Math.round((revenue * ratePct) / 100),
      };
    });
}

export interface AccountingSummary {
  totalRevenue: number;
  totalCommission: number;
  totalExpenses: number;
  netProfit: number;
  remainingBudget: number;
}

export function accountingSummary(
  settings: AccountingState,
  clients: Client[],
  rows: CommissionRow[],
): AccountingSummary {
  const totalRevenue = clients.reduce((s, c) => s + c.paymentAmount, 0);
  const totalCommission = rows.reduce((s, r) => s + r.commission, 0);
  const totalExpenses = settings.expenses.reduce((s, e) => s + e.amount, 0);
  return {
    totalRevenue,
    totalCommission,
    totalExpenses,
    netProfit: totalRevenue - totalCommission - totalExpenses,
    remainingBudget: settings.totalBudget - totalExpenses,
  };
}
