export type Role = "admin" | "manager" | "supervisor" | "consultant";
export type FollowUpStatus = "waiting" | "called" | "negotiating" | "closed" | "rejected";

export interface PropertyRange {
  id: string; name: string; type: string; hex: string;
  textCls: string; bgCls: string; borderCls: string;
}

export interface UserAccount {
  id: string; name: string; username: string; password: string;
  role: Role; initials: string;
  rangeId: string | null; supervisorId: string | null;
  phone?: string; bio?: string; avatarColor?: string;
}

export interface Client {
  id: string; consultantId: string; rangeId: string;
  name: string; phone: string; comment: string;
  followUpStatus: FollowUpStatus; createdAt: string;
  contractAmount: number; paymentAmount: number;
  budget: number; desiredRegion: string;
  propertyType: string; visitedCount: number; desiredSize: string;
}

export interface CalendarTask {
  id: string; userId: string; date: string; title: string; completed: boolean;
}

export interface ClientFormData {
  name: string; phone: string; comment: string; followUpStatus: FollowUpStatus;
  contractAmount: number; paymentAmount: number; budget: number;
  desiredRegion: string; propertyType: string; visitedCount: number; desiredSize: string;
}

export interface ExpenseItem {
  id: string; title: string; amount: number;
}

export interface AccountingState {
  totalBudget: number;
  expenses: ExpenseItem[];
  commissionRates: Record<string, number>;
}
