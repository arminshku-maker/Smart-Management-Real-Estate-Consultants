import type { FollowUpStatus, PropertyRange, Role } from "./types";

export const PROPERTY_TYPES = [
  "آپارتمان مسکونی", "ویلا", "زمین مسکونی", "زمین تجاری",
  "مغازه / دفتر", "مستغلات", "سوله / انبار", "پنت‌هاوس", "سایر",
];

export const RANGES: PropertyRange[] = [
  { id: "r1", name: "رنج مسکونی ۱", type: "residential", hex: "#3b82f6", textCls: "text-blue-700",    bgCls: "bg-blue-50",    borderCls: "border-blue-200"   },
  { id: "r2", name: "رنج مسکونی ۲", type: "residential", hex: "#6366f1", textCls: "text-indigo-700",  bgCls: "bg-indigo-50",  borderCls: "border-indigo-200" },
  { id: "r3", name: "رنج اجاره",    type: "rental",      hex: "#f59e0b", textCls: "text-amber-700",   bgCls: "bg-amber-50",   borderCls: "border-amber-200"  },
  { id: "r4", name: "رنج تجاری",   type: "commercial",  hex: "#10b981", textCls: "text-emerald-700", bgCls: "bg-emerald-50", borderCls: "border-emerald-200"},
];

export const AVATAR_COLORS = ["#1a2744","#c9a227","#6366f1","#10b981","#ef4444","#f59e0b","#8b5cf6","#ec4899","#0ea5e9"];

export const PIE_COLORS = ["#1a2744","#c9a227","#3b82f6","#6366f1","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899"];

export const STATUS_LABELS: Record<FollowUpStatus, string> = {
  waiting: "در انتظار تماس", called: "تماس گرفته شده",
  negotiating: "در حال مذاکره", closed: "قرارداد بسته شد", rejected: "عدم تمایل",
};

export const STATUS_CLS: Record<FollowUpStatus, string> = {
  waiting: "bg-amber-50 text-amber-700 border border-amber-200",
  called: "bg-blue-50 text-blue-700 border border-blue-200",
  negotiating: "bg-purple-50 text-purple-700 border border-purple-200",
  closed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  rejected: "bg-red-50 text-red-700 border border-red-200",
};

export const MONTHLY_MOCK = [
  { month: "بهمن",    clients: 3, contracts: 1, payment: 1.2 },
  { month: "اسفند",  clients: 5, contracts: 2, payment: 2.8 },
  { month: "فروردین", clients: 4, contracts: 1, payment: 1.5 },
  { month: "اردیبهشت",clients: 7, contracts: 2, payment: 3.4 },
  { month: "خرداد",  clients: 11, contracts: 4, payment: 5.1 },
  { month: "تیر",    clients: 8, contracts: 3, payment: 4.2 },
];

export const PERSIAN_DAY_NAMES = ["ش","ی","د","س","چ","پ","ج"];

export const EMPTY_USER_FORM = {
  name:"", username:"", password:"", role:"consultant" as Role,
  rangeId:"", supervisorId:"", phone:"", bio:"", avatarColor:"#1a2744",
};

export const ROLE_LABEL: Record<Role, string> = { admin: "ادمین", manager: "مدیر", supervisor: "سرپرست", consultant: "مشاور" };
export const ROLE_BG: Record<Role, string> = { admin: "bg-rose-600", manager: "bg-[#1a2744]", supervisor: "bg-purple-600", consultant: "bg-[#c9a227]" };
