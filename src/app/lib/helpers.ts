import { getDay } from "date-fns";
import { RANGES } from "./constants";
import type { PropertyRange } from "./types";

export function formatAmount(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} میلیارد`;
  if (n >= 1_000_000)     return `${(n / 1_000_000).toFixed(0)} میلیون`;
  return n.toLocaleString("fa-IR");
}

export function persianDayOfWeek(d: Date): number { return (getDay(d) + 1) % 7; }

export function toFaNum(n: number | string): string {
  return String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[+d]);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]} ${parts[parts.length - 1][0]}`;
  return parts[0].substring(0, 2);
}

export function getRangeById(id: string | null): PropertyRange | undefined {
  return RANGES.find(r => r.id === id);
}

export function uid(): string { return `u${Date.now()}${Math.random().toString(36).slice(2, 6)}`; }
