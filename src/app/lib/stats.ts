import { PIE_COLORS, PROPERTY_TYPES, RANGES, STATUS_LABELS } from "./constants";
import type { Client, FollowUpStatus, Role, UserAccount } from "./types";

// ─── Authentication & user validation ──────────────────────────────────────────

export function authenticate(
  users: UserAccount[], username: string, password: string,
): UserAccount | undefined {
  return users.find(u => u.username === username && u.password === password);
}

export function isUsernameTaken(
  users: UserAccount[], username: string, excludeId?: string,
): boolean {
  return users.some(u => u.username === username && u.id !== excludeId);
}

// ─── Filtering ──────────────────────────────────────────────────────────────────

export function filterUsers(
  users: UserAccount[], search: string, roleFilter: Role | "all",
): UserAccount[] {
  return users.filter(u =>
    (u.name.includes(search) || u.username.includes(search)) &&
    (roleFilter === "all" || u.role === roleFilter)
  );
}

export function filterClients(
  clients: Client[], search: string, rangeFilter: string | "all",
): Client[] {
  return clients.filter(c =>
    (c.name.includes(search) || c.phone.includes(search)) &&
    (rangeFilter === "all" || c.rangeId === rangeFilter)
  );
}

export function filterClientsByStatus(
  clients: Client[], search: string, statusFilter: FollowUpStatus | "all",
): Client[] {
  return clients.filter(c =>
    (c.name.includes(search) || c.phone.includes(search)) &&
    (statusFilter === "all" || c.followUpStatus === statusFilter)
  );
}

// ─── Aggregate stats ────────────────────────────────────────────────────────────

export interface ConsultantStats {
  total: number; closed: number; negotiating: number; payment: number;
}

export function consultantStats(clients: Client[]): ConsultantStats {
  return {
    total: clients.length,
    closed: clients.filter(c => c.followUpStatus === "closed").length,
    negotiating: clients.filter(c => c.followUpStatus === "negotiating").length,
    payment: clients.reduce((s, c) => s + c.paymentAmount, 0),
  };
}

export interface AgencyTotals {
  supervisors: number; consultants: number; clients: number;
  closed: number; payment: number; contract: number;
}

export function agencyTotals(users: UserAccount[], clients: Client[]): AgencyTotals {
  return {
    supervisors: users.filter(u => u.role === "supervisor").length,
    consultants: users.filter(u => u.role === "consultant").length,
    clients: clients.length,
    closed: clients.filter(c => c.followUpStatus === "closed").length,
    payment: clients.reduce((s, c) => s + c.paymentAmount, 0),
    contract: clients.reduce((s, c) => s + c.contractAmount, 0),
  };
}

export interface SupervisorStats {
  consultants: number; clients: number; closed: number; payment: number;
}

export function supervisorStats(
  consultants: UserAccount[], clients: Client[],
): SupervisorStats {
  return {
    consultants: consultants.length,
    clients: clients.length,
    closed: clients.filter(c => c.followUpStatus === "closed").length,
    payment: clients.reduce((s, c) => s + c.paymentAmount, 0),
  };
}

// ─── Ranking ──────────────────────────────────────────────────────────────────

export interface RankedConsultant extends UserAccount {
  clientCount: number; closedCount: number; totalPayment: number; totalContract: number;
}

export function rankConsultants(
  consultants: UserAccount[], clients: Client[],
): RankedConsultant[] {
  return consultants
    .map(c => {
      const cc = clients.filter(cl => cl.consultantId === c.id);
      return {
        ...c,
        clientCount: cc.length,
        closedCount: cc.filter(cl => cl.followUpStatus === "closed").length,
        totalPayment: cc.reduce((s, cl) => s + cl.paymentAmount, 0),
        totalContract: cc.reduce((s, cl) => s + cl.contractAmount, 0),
      };
    })
    .sort((a, b) => b.closedCount - a.closedCount || b.totalPayment - a.totalPayment);
}

// ─── Chart data derivations ─────────────────────────────────────────────────────

export function statusDistribution(clients: Client[]): { name: string; value: number }[] {
  return Object.entries(STATUS_LABELS)
    .map(([k, v]) => ({
      name: v
        .replace("در انتظار تماس", "در انتظار")
        .replace("تماس گرفته شده", "تماس شد")
        .replace("در حال مذاکره", "مذاکره")
        .replace("قرارداد بسته شد", "بسته شد")
        .replace("عدم تمایل", "انصراف"),
      value: clients.filter(c => c.followUpStatus === (k as FollowUpStatus)).length,
    }))
    .filter(d => d.value > 0);
}

export const BUDGET_BUCKETS = [
  { name: "زیر ۱ م",  min: 0,     max: 1000 },
  { name: "۱-۵ م",   min: 1000,  max: 5000 },
  { name: "۵-۱۰ م",  min: 5000,  max: 10000 },
  { name: "۱۰-۵۰ م", min: 10000, max: 50000 },
  { name: "بالای ۵۰", min: 50000, max: Infinity },
];

export function budgetDistribution(clients: Client[]): { name: string; مشتریان: number }[] {
  return BUDGET_BUCKETS
    .map(b => ({
      name: b.name,
      مشتریان: clients.filter(c => c.budget >= b.min && c.budget < b.max).length,
    }))
    .filter(d => d.مشتریان > 0);
}

export function rangePerformance(
  clients: Client[],
): { name: string; مشتریان: number; قراردادها: number }[] {
  return RANGES.map(r => {
    const rc = clients.filter(c => c.rangeId === r.id);
    return {
      name: r.name.replace("رنج ", ""),
      مشتریان: rc.length,
      قراردادها: rc.filter(c => c.followUpStatus === "closed").length,
    };
  });
}

export function propertyTypeDistribution(clients: Client[]): { name: string; value: number }[] {
  return PROPERTY_TYPES
    .map(t => ({ name: t, value: clients.filter(c => c.propertyType === t).length }))
    .filter(d => d.value > 0);
}

export function pieColor(index: number): string {
  return PIE_COLORS[index % PIE_COLORS.length];
}
