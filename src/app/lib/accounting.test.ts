import { describe, it, expect } from "vitest";
import type { Client, UserAccount } from "./types";
import {
  EMPTY_ACCOUNTING, paymentByConsultant, userRevenue,
  commissionReport, accountingSummary,
} from "./accounting";

function user(p: Partial<UserAccount> & { id: string; role: UserAccount["role"] }): UserAccount {
  return {
    name: p.id, username: p.id, password: "x", initials: "x x",
    rangeId: null, supervisorId: null, ...p,
  };
}

function client(p: Partial<Client> & { id: string; consultantId: string }): Client {
  return {
    rangeId: "r1", name: p.id, phone: "0", comment: "", followUpStatus: "closed",
    createdAt: "", contractAmount: 0, paymentAmount: 0, budget: 0,
    desiredRegion: "", propertyType: "", visitedCount: 0, desiredSize: "", ...p,
  };
}

const users: UserAccount[] = [
  user({ id: "sup1", role: "supervisor" }),
  user({ id: "c1", role: "consultant", supervisorId: "sup1" }),
  user({ id: "c2", role: "consultant", supervisorId: "sup1" }),
  user({ id: "c3", role: "consultant", supervisorId: null }),
  user({ id: "m1", role: "manager" }),
];

const clients: Client[] = [
  client({ id: "a", consultantId: "c1", paymentAmount: 100 }),
  client({ id: "b", consultantId: "c1", paymentAmount: 50 }),
  client({ id: "c", consultantId: "c2", paymentAmount: 200 }),
  client({ id: "d", consultantId: "c3", paymentAmount: 25 }),
];

describe("paymentByConsultant", () => {
  it("sums payments per consultant", () => {
    const map = paymentByConsultant(clients);
    expect(map.get("c1")).toBe(150);
    expect(map.get("c2")).toBe(200);
    expect(map.get("c3")).toBe(25);
  });
});

describe("userRevenue", () => {
  const paid = paymentByConsultant(clients);
  it("returns a consultant's own payments", () => {
    expect(userRevenue(users[1], users, paid)).toBe(150);
  });
  it("aggregates a supervisor's consultants' payments", () => {
    expect(userRevenue(users[0], users, paid)).toBe(350); // c1(150)+c2(200)
  });
  it("returns 0 for managers/admins", () => {
    expect(userRevenue(users[4], users, paid)).toBe(0);
  });
});

describe("commissionReport", () => {
  it("computes commission = rate% of attributed revenue, rounded", () => {
    const rates = { c1: 10, c2: 5, sup1: 2 };
    const rows = commissionReport(users, clients, rates);
    const byId = Object.fromEntries(rows.map(r => [r.id, r]));
    expect(byId.c1.commission).toBe(15); // 10% of 150
    expect(byId.c2.commission).toBe(10); // 5% of 200
    expect(byId.sup1.commission).toBe(7); // 2% of 350 = 7
    expect(byId.c3.commission).toBe(0); // no rate
  });
  it("excludes managers and admins", () => {
    const rows = commissionReport(users, clients, {});
    expect(rows.some(r => r.role === "manager")).toBe(false);
    expect(rows.map(r => r.id).sort()).toEqual(["c1", "c2", "c3", "sup1"]);
  });
});

describe("accountingSummary", () => {
  it("derives revenue, commissions, expenses, net profit and remaining budget", () => {
    const rates = { c1: 10, c2: 5 };
    const rows = commissionReport(users, clients, rates);
    const settings = {
      ...EMPTY_ACCOUNTING,
      totalBudget: 1000,
      expenses: [
        { id: "e1", title: "rent", amount: 100 },
        { id: "e2", title: "ads", amount: 40 },
      ],
      commissionRates: rates,
    };
    const s = accountingSummary(settings, clients, rows);
    expect(s.totalRevenue).toBe(375);      // 100+50+200+25
    expect(s.totalCommission).toBe(25);    // 15 + 10
    expect(s.totalExpenses).toBe(140);
    expect(s.netProfit).toBe(210);         // 375 - 25 - 140
    expect(s.remainingBudget).toBe(860);   // 1000 - 140
  });
  it("allows negative net profit", () => {
    const settings = { ...EMPTY_ACCOUNTING, expenses: [{ id: "e", title: "big", amount: 1000 }] };
    const s = accountingSummary(settings, clients, []);
    expect(s.netProfit).toBe(-625); // 375 - 0 - 1000
  });
});
