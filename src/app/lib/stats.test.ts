import { describe, it, expect } from "vitest";
import {
  authenticate, isUsernameTaken, filterUsers, filterClients, filterClientsByStatus,
  consultantStats, agencyTotals, supervisorStats, rankConsultants,
  statusDistribution, budgetDistribution, rangePerformance, propertyTypeDistribution, pieColor,
} from "./stats";
import { PIE_COLORS } from "./constants";
import type { Client, UserAccount } from "./types";

function user(over: Partial<UserAccount> & Pick<UserAccount, "id">): UserAccount {
  return {
    name: "", username: "", password: "", role: "consultant", initials: "",
    rangeId: null, supervisorId: null, ...over,
  };
}

function client(over: Partial<Client> & Pick<Client, "id">): Client {
  return {
    consultantId: "c", rangeId: "r1", name: "", phone: "", comment: "",
    followUpStatus: "waiting", createdAt: "", contractAmount: 0, paymentAmount: 0,
    budget: 0, desiredRegion: "", propertyType: "آپارتمان مسکونی", visitedCount: 0,
    desiredSize: "", ...over,
  };
}

const users: UserAccount[] = [
  user({ id: "m1", name: "احمد رضایی", username: "manager", password: "admin123", role: "manager" }),
  user({ id: "s1", name: "ناصر قاسمی", username: "naser", password: "pass123", role: "supervisor", rangeId: "r1" }),
  user({ id: "u2", name: "مریم احمدی", username: "maryam", password: "pass123", role: "consultant", rangeId: "r1", supervisorId: "s1" }),
  user({ id: "u3", name: "علی محمدی", username: "ali", password: "pass123", role: "consultant", rangeId: "r1", supervisorId: "s1" }),
];

const clients: Client[] = [
  client({ id: "c1", consultantId: "u2", rangeId: "r1", name: "حسین", phone: "09120000001", followUpStatus: "closed", paymentAmount: 500, contractAmount: 4800, budget: 8000, propertyType: "آپارتمان مسکونی" }),
  client({ id: "c2", consultantId: "u2", rangeId: "r1", name: "فاطمه", phone: "09120000002", followUpStatus: "negotiating", budget: 3000, propertyType: "ویلا" }),
  client({ id: "c3", consultantId: "u3", rangeId: "r1", name: "بهرام", phone: "09120000003", followUpStatus: "closed", paymentAmount: 200, contractAmount: 1000, budget: 60000, propertyType: "آپارتمان مسکونی" }),
];

describe("authenticate", () => {
  it("returns the matching user for correct credentials", () => {
    expect(authenticate(users, "manager", "admin123")?.id).toBe("m1");
  });
  it("returns undefined for a wrong password", () => {
    expect(authenticate(users, "manager", "wrong")).toBeUndefined();
  });
  it("returns undefined for an unknown username", () => {
    expect(authenticate(users, "ghost", "admin123")).toBeUndefined();
  });
});

describe("isUsernameTaken", () => {
  it("detects an existing username", () => {
    expect(isUsernameTaken(users, "naser")).toBe(true);
  });
  it("returns false for a free username", () => {
    expect(isUsernameTaken(users, "brandnew")).toBe(false);
  });
  it("excludes the user being edited", () => {
    expect(isUsernameTaken(users, "naser", "s1")).toBe(false);
    expect(isUsernameTaken(users, "naser", "u2")).toBe(true);
  });
});

describe("filterUsers", () => {
  it("filters by name or username substring", () => {
    expect(filterUsers(users, "احمد", "all").map(u => u.id)).toEqual(["m1", "u2"]);
    expect(filterUsers(users, "ali", "all").map(u => u.id)).toEqual(["u3"]);
  });
  it("filters by role", () => {
    expect(filterUsers(users, "", "consultant").map(u => u.id)).toEqual(["u2", "u3"]);
    expect(filterUsers(users, "", "manager").map(u => u.id)).toEqual(["m1"]);
  });
  it("combines search and role", () => {
    expect(filterUsers(users, "احمد", "consultant").map(u => u.id)).toEqual(["u2"]);
  });
  it("returns all with empty search and 'all'", () => {
    expect(filterUsers(users, "", "all")).toHaveLength(4);
  });
});

describe("filterClients", () => {
  it("matches on name or phone", () => {
    expect(filterClients(clients, "حسین", "all").map(c => c.id)).toEqual(["c1"]);
    expect(filterClients(clients, "0000002", "all").map(c => c.id)).toEqual(["c2"]);
  });
  it("filters by range", () => {
    expect(filterClients(clients, "", "r1")).toHaveLength(3);
    expect(filterClients(clients, "", "r2")).toHaveLength(0);
  });
});

describe("filterClientsByStatus", () => {
  it("filters by status", () => {
    expect(filterClientsByStatus(clients, "", "closed").map(c => c.id)).toEqual(["c1", "c3"]);
    expect(filterClientsByStatus(clients, "", "negotiating").map(c => c.id)).toEqual(["c2"]);
  });
  it("respects the search term too", () => {
    expect(filterClientsByStatus(clients, "حسین", "closed").map(c => c.id)).toEqual(["c1"]);
    expect(filterClientsByStatus(clients, "حسین", "negotiating")).toHaveLength(0);
  });
});

describe("consultantStats", () => {
  it("aggregates totals for a consultant's clients", () => {
    const mine = clients.filter(c => c.consultantId === "u2");
    expect(consultantStats(mine)).toEqual({ total: 2, closed: 1, negotiating: 1, payment: 500 });
  });
  it("handles an empty list", () => {
    expect(consultantStats([])).toEqual({ total: 0, closed: 0, negotiating: 0, payment: 0 });
  });
});

describe("agencyTotals", () => {
  it("computes agency-wide totals", () => {
    expect(agencyTotals(users, clients)).toEqual({
      supervisors: 1, consultants: 2, clients: 3, closed: 2, payment: 700, contract: 5800,
    });
  });
});

describe("supervisorStats", () => {
  it("aggregates supervised consultants and their clients", () => {
    const myConsultants = users.filter(u => u.supervisorId === "s1");
    expect(supervisorStats(myConsultants, clients)).toEqual({
      consultants: 2, clients: 3, closed: 2, payment: 700,
    });
  });
});

describe("rankConsultants", () => {
  const consultants = users.filter(u => u.role === "consultant");

  it("sorts by closed count then total payment", () => {
    const ranked = rankConsultants(consultants, clients);
    // u2: 1 closed, payment 500; u3: 1 closed, payment 200 -> u2 first
    expect(ranked.map(c => c.id)).toEqual(["u2", "u3"]);
  });

  it("attaches per-consultant aggregates", () => {
    const ranked = rankConsultants(consultants, clients);
    const u2 = ranked.find(c => c.id === "u2")!;
    expect(u2.clientCount).toBe(2);
    expect(u2.closedCount).toBe(1);
    expect(u2.totalPayment).toBe(500);
    expect(u2.totalContract).toBe(4800);
  });

  it("uses payment as tie-breaker when closed counts equal", () => {
    const tie: Client[] = [
      client({ id: "a", consultantId: "u3", followUpStatus: "closed", paymentAmount: 999 }),
      client({ id: "b", consultantId: "u2", followUpStatus: "closed", paymentAmount: 100 }),
    ];
    expect(rankConsultants(consultants, tie).map(c => c.id)).toEqual(["u3", "u2"]);
  });
});

describe("statusDistribution", () => {
  it("counts statuses and drops empty buckets with shortened labels", () => {
    expect(statusDistribution(clients)).toEqual([
      { name: "مذاکره", value: 1 },
      { name: "بسته شد", value: 2 },
    ]);
  });
  it("returns an empty array for no clients", () => {
    expect(statusDistribution([])).toEqual([]);
  });
});

describe("budgetDistribution", () => {
  it("buckets budgets and drops empty buckets", () => {
    expect(budgetDistribution(clients)).toEqual([
      { name: "۱-۵ م", مشتریان: 1 },
      { name: "۵-۱۰ م", مشتریان: 1 },
      { name: "بالای ۵۰", مشتریان: 1 },
    ]);
  });
  it("treats bucket max as exclusive", () => {
    const edge = [client({ id: "e", budget: 1000 })];
    expect(budgetDistribution(edge)).toEqual([{ name: "۱-۵ م", مشتریان: 1 }]);
  });
});

describe("rangePerformance", () => {
  it("returns a row per range with counts", () => {
    const rows = rangePerformance(clients);
    expect(rows).toHaveLength(4);
    const r1 = rows.find(r => r.name === "مسکونی ۱")!;
    expect(r1).toEqual({ name: "مسکونی ۱", مشتریان: 3, قراردادها: 2 });
    expect(rows.find(r => r.name === "تجاری")).toEqual({ name: "تجاری", مشتریان: 0, قراردادها: 0 });
  });
});

describe("propertyTypeDistribution", () => {
  it("counts property types and drops empties", () => {
    expect(propertyTypeDistribution(clients)).toEqual([
      { name: "آپارتمان مسکونی", value: 2 },
      { name: "ویلا", value: 1 },
    ]);
  });
});

describe("pieColor", () => {
  it("indexes the palette and wraps around", () => {
    expect(pieColor(0)).toBe(PIE_COLORS[0]);
    expect(pieColor(PIE_COLORS.length)).toBe(PIE_COLORS[0]);
    expect(pieColor(PIE_COLORS.length + 1)).toBe(PIE_COLORS[1]);
  });
});
