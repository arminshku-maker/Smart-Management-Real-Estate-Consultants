import { useState, useMemo, useEffect } from "react";
import {
  Building2, Users, UserCheck, LogOut, Plus, Phone, Search, FileText,
  DollarSign, X, Edit2, Trash2, Award, Crown, Eye, EyeOff, User,
  Calendar, ChevronLeft, ChevronRight, Star, LayoutDashboard, Layers,
  Check, Trash, MapPin, Ruler, Home, TrendingUp, ShieldCheck, Settings,
  Camera, Save, KeyRound, UserPlus, AlertCircle
} from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend, LineChart, Line, CartesianGrid, AreaChart, Area
} from "recharts";
import {
  startOfMonth, endOfMonth, eachDayOfInterval, getDay,
  isSameDay, isToday, addMonths, subMonths, format
} from "date-fns";

// ─── Types ────────────────────────────────────────────────────────────────────

type Role = "manager" | "supervisor" | "consultant";
type FollowUpStatus = "waiting" | "called" | "negotiating" | "closed" | "rejected";

interface PropertyRange {
  id: string; name: string; type: string; hex: string;
  textCls: string; bgCls: string; borderCls: string;
}

interface UserAccount {
  id: string; name: string; username: string; password: string;
  role: Role; initials: string;
  rangeId: string | null; supervisorId: string | null;
  phone?: string; bio?: string; avatarColor?: string;
}

interface Client {
  id: string; consultantId: string; rangeId: string;
  name: string; phone: string; comment: string;
  followUpStatus: FollowUpStatus; createdAt: string;
  contractAmount: number; paymentAmount: number;
  budget: number; desiredRegion: string;
  propertyType: string; visitedCount: number; desiredSize: string;
}

interface CalendarTask {
  id: string; userId: string; date: string; title: string; completed: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PROPERTY_TYPES = [
  "آپارتمان مسکونی", "ویلا", "زمین مسکونی", "زمین تجاری",
  "مغازه / دفتر", "مستغلات", "سوله / انبار", "پنت‌هاوس", "سایر",
];

const RANGES: PropertyRange[] = [
  { id: "r1", name: "رنج مسکونی ۱", type: "residential", hex: "#3b82f6", textCls: "text-blue-700",    bgCls: "bg-blue-50",    borderCls: "border-blue-200"   },
  { id: "r2", name: "رنج مسکونی ۲", type: "residential", hex: "#6366f1", textCls: "text-indigo-700",  bgCls: "bg-indigo-50",  borderCls: "border-indigo-200" },
  { id: "r3", name: "رنج اجاره",    type: "rental",      hex: "#f59e0b", textCls: "text-amber-700",   bgCls: "bg-amber-50",   borderCls: "border-amber-200"  },
  { id: "r4", name: "رنج تجاری",   type: "commercial",  hex: "#10b981", textCls: "text-emerald-700", bgCls: "bg-emerald-50", borderCls: "border-emerald-200"},
];

const AVATAR_COLORS = ["#1a2744","#c9a227","#6366f1","#10b981","#ef4444","#f59e0b","#8b5cf6","#ec4899","#0ea5e9"];

const PIE_COLORS = ["#1a2744","#c9a227","#3b82f6","#6366f1","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899"];

const STATUS_LABELS: Record<FollowUpStatus, string> = {
  waiting: "در انتظار تماس", called: "تماس گرفته شده",
  negotiating: "در حال مذاکره", closed: "قرارداد بسته شد", rejected: "عدم تمایل",
};
const STATUS_CLS: Record<FollowUpStatus, string> = {
  waiting: "bg-amber-50 text-amber-700 border border-amber-200",
  called: "bg-blue-50 text-blue-700 border border-blue-200",
  negotiating: "bg-purple-50 text-purple-700 border border-purple-200",
  closed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  rejected: "bg-red-50 text-red-700 border border-red-200",
};

const MONTHLY_MOCK = [
  { month: "بهمن",    clients: 3, contracts: 1, payment: 1.2 },
  { month: "اسفند",  clients: 5, contracts: 2, payment: 2.8 },
  { month: "فروردین", clients: 4, contracts: 1, payment: 1.5 },
  { month: "اردیبهشت",clients: 7, contracts: 2, payment: 3.4 },
  { month: "خرداد",  clients: 11, contracts: 4, payment: 5.1 },
  { month: "تیر",    clients: 8, contracts: 3, payment: 4.2 },
];

const INITIAL_USERS: UserAccount[] = [
  { id: "1",  name: "احمد رضایی",   username: "manager", password: "admin123", role: "manager",    initials: "ا ر", rangeId: null, supervisorId: null },
  { id: "s1", name: "ناصر قاسمی",   username: "naser",   password: "pass123",  role: "supervisor", initials: "ن ق", rangeId: "r1", supervisorId: null },
  { id: "s2", name: "لیلا نوری",    username: "leila",   password: "pass123",  role: "supervisor", initials: "ل ن", rangeId: "r2", supervisorId: null },
  { id: "s3", name: "فرهاد صادقی",  username: "farhad",  password: "pass123",  role: "supervisor", initials: "ف ص", rangeId: "r3", supervisorId: null },
  { id: "s4", name: "مژگان امیری",  username: "mojgan",  password: "pass123",  role: "supervisor", initials: "م ا", rangeId: "r4", supervisorId: null },
  { id: "2",  name: "مریم احمدی",   username: "maryam",  password: "pass123",  role: "consultant", initials: "م ا", rangeId: "r1", supervisorId: "s1" },
  { id: "3",  name: "علی محمدی",    username: "ali",     password: "pass123",  role: "consultant", initials: "ع م", rangeId: "r1", supervisorId: "s1" },
  { id: "4",  name: "سارا کریمی",   username: "sara",    password: "pass123",  role: "consultant", initials: "س ک", rangeId: "r2", supervisorId: "s2" },
  { id: "5",  name: "رضا حسینی",    username: "reza",    password: "pass123",  role: "consultant", initials: "ر ح", rangeId: "r4", supervisorId: "s4" },
  { id: "6",  name: "نگار طاهری",   username: "negar",   password: "pass123",  role: "consultant", initials: "ن ط", rangeId: "r3", supervisorId: "s3" },
];

const INITIAL_CLIENTS: Client[] = [
  { id:"c1",  consultantId:"2", rangeId:"r1", name:"حسین نجفی",     phone:"09123456789", comment:"آپارتمان ۱۲۰ متری، نیاوران",          followUpStatus:"negotiating", createdAt:"۱۴۰۳/۰۳/۱۵", contractAmount:0,           paymentAmount:0,          budget:8000,  desiredRegion:"نیاوران",       propertyType:"آپارتمان مسکونی", visitedCount:3, desiredSize:"۱۱۰-۱۳۰" },
  { id:"c2",  consultantId:"2", rangeId:"r1", name:"فاطمه صادقی",   phone:"09351234567", comment:"پنت‌هاوس، الهیه، تحویل فوری",         followUpStatus:"closed",      createdAt:"۱۴۰۳/۰۳/۱۰", contractAmount:4800000000,  paymentAmount:500000000,  budget:5000,  desiredRegion:"الهیه",         propertyType:"پنت‌هاوس",        visitedCount:7, desiredSize:"۱۸۰-۲۲۰" },
  { id:"c3",  consultantId:"2", rangeId:"r1", name:"بهرام کشاورز",  phone:"09219876543", comment:"دفتر ۱۰۰ متری، ونک",                 followUpStatus:"called",      createdAt:"۱۴۰۳/۰۳/۲۲", contractAmount:0,           paymentAmount:0,          budget:3500,  desiredRegion:"ونک",           propertyType:"مغازه / دفتر",    visitedCount:1, desiredSize:"۹۰-۱۱۰" },
  { id:"c4",  consultantId:"3", rangeId:"r1", name:"محمد قاسمی",    phone:"09214567890", comment:"ویلا در شمال، بودجه باز",             followUpStatus:"called",      createdAt:"۱۴۰۳/۰۳/۱۸", contractAmount:0,           paymentAmount:0,          budget:15000, desiredRegion:"رامسر",         propertyType:"ویلا",            visitedCount:2, desiredSize:"۳۰۰+" },
  { id:"c5",  consultantId:"3", rangeId:"r1", name:"زهرا موسوی",    phone:"09167890123", comment:"دفتر تجاری، شهرک غرب",               followUpStatus:"closed",      createdAt:"۱۴۰۳/۰۲/۲۸", contractAmount:7200000000,  paymentAmount:720000000,  budget:8000,  desiredRegion:"شهرک غرب",     propertyType:"مغازه / دفتر",    visitedCount:5, desiredSize:"۱۴۰-۱۶۰" },
  { id:"c6",  consultantId:"3", rangeId:"r1", name:"امیر تهرانی",   phone:"09305551234", comment:"سرمایه‌گذاری مسکونی",                followUpStatus:"rejected",    createdAt:"۱۴۰۳/۰۳/۰۲", contractAmount:0,           paymentAmount:0,          budget:20000, desiredRegion:"سعادت‌آباد",    propertyType:"زمین مسکونی",     visitedCount:0, desiredSize:"۵۰۰+" },
  { id:"c7",  consultantId:"4", rangeId:"r2", name:"کاظم رحیمی",    phone:"09109876543", comment:"آپارتمان ۸۰ متری، منطقه ۵",          followUpStatus:"waiting",     createdAt:"۱۴۰۳/۰۳/۲۰", contractAmount:0,           paymentAmount:0,          budget:3000,  desiredRegion:"منطقه ۵",      propertyType:"آپارتمان مسکونی", visitedCount:0, desiredSize:"۷۵-۹۰" },
  { id:"c8",  consultantId:"4", rangeId:"r2", name:"شیرین ملکی",    phone:"09378901234", comment:"خانه ویلایی، لواسان",               followUpStatus:"negotiating", createdAt:"۱۴۰۳/۰۳/۱۴", contractAmount:0,           paymentAmount:0,          budget:12000, desiredRegion:"لواسان",        propertyType:"ویلا",            visitedCount:4, desiredSize:"۲۵۰-۳۵۰" },
  { id:"c9",  consultantId:"6", rangeId:"r3", name:"نرگس جعفری",    phone:"09385678901", comment:"اجاره دفتر ۸۰ متری",               followUpStatus:"negotiating", createdAt:"۱۴۰۳/۰۳/۱۲", contractAmount:0,           paymentAmount:0,          budget:120,   desiredRegion:"آرژانتین",      propertyType:"مغازه / دفتر",    visitedCount:3, desiredSize:"۷۰-۹۰" },
  { id:"c10", consultantId:"6", rangeId:"r3", name:"مسعود فرهانی",  phone:"09021112233", comment:"اجاره آپارتمان، خانواده‌دار",       followUpStatus:"closed",      createdAt:"۱۴۰۳/۰۲/۱۰", contractAmount:0,           paymentAmount:85000000,   budget:80,    desiredRegion:"پونک",          propertyType:"آپارتمان مسکونی", visitedCount:6, desiredSize:"۱۰۰-۱۲۰" },
  { id:"c11", consultantId:"5", rangeId:"r4", name:"سعید ابراهیمی", phone:"09012345678", comment:"مجتمع ۲۰ واحدی، سرمایه‌گذاری",     followUpStatus:"closed",      createdAt:"۱۴۰۳/۰۳/۰۵", contractAmount:12500000000, paymentAmount:1250000000, budget:50000, desiredRegion:"مشهد",          propertyType:"زمین تجاری",      visitedCount:8, desiredSize:"۲۰۰۰+" },
  { id:"c12", consultantId:"5", rangeId:"r4", name:"پریسا حیدری",   phone:"09154321098", comment:"پنت‌هاوس ۲۰۰ متری لوکس",           followUpStatus:"closed",      createdAt:"۱۴۰۳/۰۲/۱۵", contractAmount:9800000000,  paymentAmount:980000000,  budget:11000, desiredRegion:"الهیه",         propertyType:"پنت‌هاوس",        visitedCount:5, desiredSize:"۱۸۰-۲۵۰" },
];

const INITIAL_TASKS: CalendarTask[] = [
  { id:"t1", userId:"2",  date:format(new Date(),"yyyy-MM-dd"), title:"پیگیری تماس حسین نجفی",        completed:false },
  { id:"t2", userId:"2",  date:format(new Date(),"yyyy-MM-dd"), title:"ارسال مدارک قرارداد فاطمه",     completed:true  },
  { id:"t3", userId:"s1", date:format(new Date(),"yyyy-MM-dd"), title:"جلسه هفتگی رنج مسکونی ۱",     completed:false },
  { id:"t4", userId:"1",  date:format(new Date(),"yyyy-MM-dd"), title:"بررسی عملکرد ماهانه مشاوران",  completed:false },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatAmount(n: number): string {
  if (n >= 1_000_000_000) return `${(n/1_000_000_000).toFixed(1)} میلیارد`;
  if (n >= 1_000_000)     return `${(n/1_000_000).toFixed(0)} میلیون`;
  return n.toLocaleString("fa-IR");
}

function persianDayOfWeek(d: Date): number { return (getDay(d)+1)%7; }

const PERSIAN_DAY_NAMES = ["ش","ی","د","س","چ","پ","ج"];

function toFaNum(n: number|string): string {
  return String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[+d]);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]} ${parts[parts.length-1][0]}`;
  return parts[0].substring(0,2);
}

function getRangeById(id: string|null): PropertyRange|undefined {
  return RANGES.find(r => r.id === id);
}

function uid(): string { return `u${Date.now()}${Math.random().toString(36).slice(2,6)}`; }

// ─── Small components ─────────────────────────────────────────────────────────

function Avatar({ initials, size="md", color="#1a2744" }: { initials:string; size?:"sm"|"md"|"lg"; color?:string }) {
  const s = { sm:"w-7 h-7 text-xs", md:"w-9 h-9 text-xs", lg:"w-12 h-12 text-sm" }[size];
  return (
    <div className={`${s} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`} style={{ background: color }}>
      {initials}
    </div>
  );
}

function RangeBadge({ rangeId }: { rangeId: string }) {
  const r = getRangeById(rangeId);
  if (!r) return null;
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${r.textCls} ${r.bgCls} ${r.borderCls}`}>{r.name}</span>;
}

function StatusBadge({ status }: { status: FollowUpStatus }) {
  return <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_CLS[status]}`}>{STATUS_LABELS[status]}</span>;
}

function StatCard({ icon: Icon, label, value, iconBg, iconColor }: {
  icon: React.ElementType; label: string; value: string|number; iconBg: string; iconColor: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-[#1a2744]/8 shadow-sm">
      <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div className="text-xl font-bold text-[#1a2744]">{value}</div>
      <div className="text-xs text-gray-400 mt-0.5">{label}</div>
    </div>
  );
}

// ─── App Header ───────────────────────────────────────────────────────────────

function AppHeader({ user, onLogout, subtitle, onProfileClick }: {
  user: UserAccount; onLogout: ()=>void; subtitle: string; onProfileClick: ()=>void;
}) {
  return (
    <header className="bg-[#1a2744] text-white sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#c9a227] rounded-lg flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm leading-none">املاک ایوان</div>
            <div className="text-xs text-white/50 mt-0.5">{subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onProfileClick} className="flex items-center gap-2 hover:bg-white/10 px-2 py-1.5 rounded-xl transition-colors">
            <Avatar initials={user.initials} size="sm" color={user.avatarColor ?? "#c9a227"} />
            <span className="text-sm text-white/80 hidden sm:inline">{user.name}</span>
          </button>
          <button onClick={onLogout} className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Profile Modal ────────────────────────────────────────────────────────────

function ProfileModal({ user, onSave, onClose }: {
  user: UserAccount; onSave: (u: UserAccount)=>void; onClose: ()=>void;
}) {
  const [form, setForm] = useState({ ...user });
  const f = (patch: Partial<UserAccount>) => setForm(p => ({ ...p, ...patch }));
  const inp = "w-full px-4 py-3 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl mx-4" dir="rtl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-[#1a2744]">پروفایل کاربری</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"><X className="w-5 h-5" /></button>
        </div>

        {/* Avatar color picker */}
        <div className="flex justify-center mb-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold" style={{ background: form.avatarColor ?? "#1a2744" }}>
              {getInitials(form.name)}
            </div>
            <div className="absolute -bottom-1 -left-1 p-1 bg-white rounded-full shadow border border-gray-100">
              <Camera className="w-3.5 h-3.5 text-gray-500" />
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-center mb-5 flex-wrap">
          {AVATAR_COLORS.map(c => (
            <button key={c} onClick={() => f({ avatarColor: c })}
              className={`w-7 h-7 rounded-full transition-all ${(form.avatarColor ?? "#1a2744") === c ? "ring-2 ring-offset-2 ring-[#1a2744] scale-110" : "hover:scale-105"}`}
              style={{ background: c }} />
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#1a2744] mb-1.5">نام و نام‌خانوادگی</label>
            <input value={form.name} onChange={e => f({ name: e.target.value, initials: getInitials(e.target.value) })} className={inp} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1a2744] mb-1.5">شماره تماس</label>
            <input value={form.phone ?? ""} onChange={e => f({ phone: e.target.value })} placeholder="09..." className={inp} dir="ltr" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1a2744] mb-1.5">درباره من</label>
            <textarea value={form.bio ?? ""} onChange={e => f({ bio: e.target.value })} rows={2} placeholder="یک جمله درباره خودتان..." className={`${inp} resize-none`} />
          </div>
          <div className="pt-2 bg-[#f0f2f8] rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <KeyRound className="w-3.5 h-3.5" />
              <span>نام کاربری: <span className="font-mono font-bold text-[#1a2744]">{user.username}</span></span>
            </div>
          </div>
        </div>

        <button onClick={() => onSave(form)} className="w-full mt-4 bg-[#1a2744] text-white font-semibold py-3 rounded-xl hover:bg-[#243560] transition-colors flex items-center justify-center gap-2">
          <Save className="w-4 h-4" />ذخیره پروفایل
        </button>
      </div>
    </div>
  );
}

// ─── User Management ──────────────────────────────────────────────────────────

const EMPTY_USER_FORM = { name:"", username:"", password:"", role:"consultant" as Role, rangeId:"", supervisorId:"", phone:"", bio:"", avatarColor:"#1a2744" };

function UserManagementTab({ users, setUsers }: { users: UserAccount[]; setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>> }) {
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<UserAccount|null>(null);
  const [form, setForm] = useState({ ...EMPTY_USER_FORM });
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role|"all">("all");

  const f = (patch: Partial<typeof EMPTY_USER_FORM>) => setForm(p => ({ ...p, ...patch }));

  const supervisors = users.filter(u => u.role === "supervisor");
  const consultants = users.filter(u => u.role === "consultant");
  const managers = users.filter(u => u.role === "manager");

  const filtered = users.filter(u =>
    (u.name.includes(search) || u.username.includes(search)) &&
    (roleFilter === "all" || u.role === roleFilter)
  );

  const openAdd = () => { setForm({ ...EMPTY_USER_FORM }); setEditUser(null); setError(""); setShowForm(true); };
  const openEdit = (u: UserAccount) => {
    setForm({ name: u.name, username: u.username, password: u.password, role: u.role,
      rangeId: u.rangeId ?? "", supervisorId: u.supervisorId ?? "",
      phone: u.phone ?? "", bio: u.bio ?? "", avatarColor: u.avatarColor ?? "#1a2744" });
    setEditUser(u); setError(""); setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.username.trim() || !form.password.trim()) { setError("نام، نام کاربری و رمز عبور الزامی است"); return; }
    const dup = users.find(u => u.username === form.username && u.id !== editUser?.id);
    if (dup) { setError("این نام کاربری قبلاً استفاده شده"); return; }

    if (editUser) {
      setUsers(prev => prev.map(u => u.id === editUser.id ? {
        ...u, name: form.name, username: form.username, password: form.password,
        role: form.role, rangeId: form.rangeId || null, supervisorId: form.supervisorId || null,
        phone: form.phone, bio: form.bio, avatarColor: form.avatarColor,
        initials: getInitials(form.name),
      } : u));
    } else {
      setUsers(prev => [...prev, {
        id: uid(), name: form.name, username: form.username, password: form.password,
        role: form.role, rangeId: form.rangeId || null, supervisorId: form.supervisorId || null,
        phone: form.phone, bio: form.bio, avatarColor: form.avatarColor,
        initials: getInitials(form.name),
      }]);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (id === "1") return; // protect primary manager
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const roleLabel: Record<Role,string> = { manager: "مدیر", supervisor: "سرپرست", consultant: "مشاور" };
  const roleBg: Record<Role,string> = { manager: "bg-[#1a2744]", supervisor: "bg-purple-600", consultant: "bg-[#c9a227]" };

  const inp = "w-full px-4 py-3 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm";

  return (
    <>
      <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label:"مدیران", count: managers.length, color:"bg-[#1a2744]" },
            { label:"سرپرستان", count: supervisors.length, color:"bg-purple-600" },
            { label:"مشاوران", count: consultants.length, color:"bg-[#c9a227]" },
          ].map(s => (
            <div key={s.label} className="text-center p-3 rounded-xl bg-[#f5f6fa]">
              <div className={`text-xl font-bold text-[#1a2744]`}>{toFaNum(s.count)}</div>
              <div className="text-xs text-gray-400">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="جستجو..." className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm" />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value as any)} className="text-sm px-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none">
            <option value="all">همه نقش‌ها</option>
            <option value="manager">مدیران</option>
            <option value="supervisor">سرپرستان</option>
            <option value="consultant">مشاوران</option>
          </select>
          <button onClick={openAdd} className="flex items-center gap-2 bg-[#1a2744] text-white text-sm px-4 py-2.5 rounded-xl hover:bg-[#243560] transition-colors flex-shrink-0">
            <UserPlus className="w-4 h-4" />افزودن کاربر
          </button>
        </div>

        <div className="space-y-2">
          {filtered.map(u => {
            const range = getRangeById(u.rangeId);
            const sup = users.find(s => s.id === u.supervisorId);
            return (
              <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#1a2744]/20 transition-colors group">
                <Avatar initials={u.initials} size="md" color={u.avatarColor ?? "#1a2744"} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[#1a2744] text-sm">{u.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-md text-white font-medium ${roleBg[u.role]}`}>{roleLabel[u.role]}</span>
                    {range && <RangeBadge rangeId={range.id} />}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-2 flex-wrap">
                    <span>@{u.username}</span>
                    {sup && <span>· سرپرست: {sup.name}</span>}
                    {u.phone && <span>· {u.phone}</span>}
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(u)} className="p-1.5 text-gray-400 hover:text-[#1a2744] hover:bg-[#f0f2f8] rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                  {u.id !== "1" && (
                    <button onClick={() => handleDelete(u.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">کاربری یافت نشد</div>}
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl mx-4 max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#1a2744]">{editUser ? "ویرایش کاربر" : "افزودن کاربر جدید"}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"><X className="w-5 h-5" /></button>
            </div>

            {/* Avatar color */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {AVATAR_COLORS.map(c => (
                <button key={c} onClick={() => f({ avatarColor: c })}
                  className={`w-8 h-8 rounded-full transition-all ${form.avatarColor === c ? "ring-2 ring-offset-2 ring-[#1a2744] scale-110" : "hover:scale-105"}`}
                  style={{ background: c }} />
              ))}
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1a2744] mb-1.5">نام کامل *</label>
                  <input value={form.name} onChange={e => f({ name: e.target.value })} placeholder="محمد رضایی" className={inp} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1a2744] mb-1.5">نقش *</label>
                  <select value={form.role} onChange={e => f({ role: e.target.value as Role, rangeId:"", supervisorId:"" })} className={inp}>
                    <option value="consultant">مشاور</option>
                    <option value="supervisor">سرپرست</option>
                    <option value="manager">مدیر</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1a2744] mb-1.5">نام کاربری *</label>
                  <input value={form.username} onChange={e => f({ username: e.target.value })} placeholder="username" className={inp} dir="ltr" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1a2744] mb-1.5">رمز عبور *</label>
                  <input type="text" value={form.password} onChange={e => f({ password: e.target.value })} placeholder="password" className={inp} dir="ltr" />
                </div>
              </div>

              {(form.role === "supervisor" || form.role === "consultant") && (
                <div>
                  <label className="block text-xs font-medium text-[#1a2744] mb-1.5">رنج مربوطه</label>
                  <select value={form.rangeId} onChange={e => f({ rangeId: e.target.value })} className={inp}>
                    <option value="">انتخاب رنج</option>
                    {RANGES.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
              )}

              {form.role === "consultant" && (
                <div>
                  <label className="block text-xs font-medium text-[#1a2744] mb-1.5">سرپرست</label>
                  <select value={form.supervisorId} onChange={e => f({ supervisorId: e.target.value })} className={inp}>
                    <option value="">انتخاب سرپرست</option>
                    {supervisors.filter(s => !form.rangeId || s.rangeId === form.rangeId).map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#1a2744] mb-1.5">شماره تماس</label>
                <input value={form.phone} onChange={e => f({ phone: e.target.value })} placeholder="09..." className={inp} dir="ltr" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1a2744] mb-1.5">توضیحات</label>
                <input value={form.bio} onChange={e => f({ bio: e.target.value })} placeholder="تخصص یا توضیح کوتاه" className={inp} />
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                </div>
              )}

              <button onClick={handleSave} className="w-full bg-[#1a2744] text-white font-semibold py-3 rounded-xl hover:bg-[#243560] transition-colors">
                {editUser ? "ذخیره تغییرات" : "افزودن کاربر"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Charts ───────────────────────────────────────────────────────────────────

function MonthlyTrendChart({ clients }: { clients: Client[] }) {
  return (
    <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
      <h4 className="font-bold text-[#1a2744] text-sm mb-4">روند ماهانه آژانس</h4>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={MONTHLY_MOCK} margin={{ right:10, left:0 }}>
          <defs>
            <linearGradient id="cg1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1a2744" stopOpacity={0.15}/>
              <stop offset="95%" stopColor="#1a2744" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#c9a227" stopOpacity={0.15}/>
              <stop offset="95%" stopColor="#c9a227" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize:11, fontFamily:"Vazirmatn" }} />
          <YAxis tick={{ fontSize:11 }} />
          <Tooltip contentStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Legend wrapperStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Area type="monotone" dataKey="clients" name="مشتریان" stroke="#1a2744" fill="url(#cg1)" strokeWidth={2} dot={{ r:3 }} />
          <Area type="monotone" dataKey="contracts" name="قراردادها" stroke="#c9a227" fill="url(#cg2)" strokeWidth={2} dot={{ r:3 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatusDistributionChart({ clients }: { clients: Client[] }) {
  const data = Object.entries(STATUS_LABELS).map(([k, v]) => ({
    name: v.replace("در انتظار تماس","در انتظار").replace("تماس گرفته شده","تماس شد").replace("در حال مذاکره","مذاکره").replace("قرارداد بسته شد","بسته شد").replace("عدم تمایل","انصراف"),
    value: clients.filter(c => c.followUpStatus === k).length,
  })).filter(d => d.value > 0);

  return (
    <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
      <h4 className="font-bold text-[#1a2744] text-sm mb-4">توزیع وضعیت مشتریان</h4>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
            {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function BudgetDistributionChart({ clients }: { clients: Client[] }) {
  const buckets = [
    { name:"زیر ۱ م",   min:0,     max:1000   },
    { name:"۱-۵ م",    min:1000,  max:5000   },
    { name:"۵-۱۰ م",   min:5000,  max:10000  },
    { name:"۱۰-۵۰ م",  min:10000, max:50000  },
    { name:"بالای ۵۰",  min:50000, max:Infinity },
  ];
  const data = buckets.map(b => ({
    name: b.name,
    مشتریان: clients.filter(c => c.budget >= b.min && c.budget < b.max).length,
  })).filter(d => d.مشتریان > 0);

  return (
    <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
      <h4 className="font-bold text-[#1a2744] text-sm mb-4">توزیع بودجه مشتریان (میلیون تومان)</h4>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ right:10, left:0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:"Vazirmatn" }} />
          <YAxis tick={{ fontSize:11 }} />
          <Tooltip contentStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Bar dataKey="مشتریان" fill="#6366f1" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function RangePerformanceChart({ clients }: { clients: Client[] }) {
  const data = RANGES.map(r => {
    const rc = clients.filter(c => c.rangeId === r.id);
    return { name: r.name.replace("رنج ",""), مشتریان: rc.length, قراردادها: rc.filter(c=>c.followUpStatus==="closed").length };
  });
  return (
    <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
      <h4 className="font-bold text-[#1a2744] text-sm mb-4">عملکرد رنج‌ها</h4>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical" margin={{ right:20, left:10 }}>
          <XAxis type="number" tick={{ fontSize:11 }} />
          <YAxis dataKey="name" type="category" tick={{ fontSize:11, fontFamily:"Vazirmatn" }} width={75} />
          <Tooltip contentStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Legend wrapperStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Bar dataKey="مشتریان" fill="#1a2744" radius={[0,4,4,0]} barSize={12} />
          <Bar dataKey="قراردادها" fill="#c9a227" radius={[0,4,4,0]} barSize={12} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function PropertyTypePieChart({ clients }: { clients: Client[] }) {
  const raw = PROPERTY_TYPES.map(t => ({ name: t, value: clients.filter(c=>c.propertyType===t).length })).filter(d=>d.value>0);
  return (
    <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
      <h4 className="font-bold text-[#1a2744] text-sm mb-4">نوع ملک درخواستی</h4>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={raw} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
            {raw.map((_,i) => <Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Legend iconSize={10} wrapperStyle={{ fontFamily:"Vazirmatn", fontSize:11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function ConsultantBarChart({ data }: { data:{name:string;قراردادها:number;مشتریان:number}[] }) {
  return (
    <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
      <h4 className="font-bold text-[#1a2744] text-sm mb-4">برترین مشاوران</h4>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ right:10, left:0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:"Vazirmatn" }} />
          <YAxis tick={{ fontSize:11 }} />
          <Tooltip contentStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Legend wrapperStyle={{ fontFamily:"Vazirmatn", fontSize:12 }} />
          <Bar dataKey="مشتریان" fill="#1a2744" radius={[4,4,0,0]} />
          <Bar dataKey="قراردادها" fill="#c9a227" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Calendar ─────────────────────────────────────────────────────────────────

function CalendarView({ userId, tasks, setTasks }: { userId:string; tasks:CalendarTask[]; setTasks:React.Dispatch<React.SetStateAction<CalendarTask[]>> }) {
  const [month, setMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date|null>(new Date());
  const [newTitle, setNewTitle] = useState("");

  const days = eachDayOfInterval({ start:startOfMonth(month), end:endOfMonth(month) });
  const firstOffset = persianDayOfWeek(startOfMonth(month));
  const dayTasks = (d:Date) => tasks.filter(t => t.userId===userId && t.date===format(d,"yyyy-MM-dd"));
  const selectedTasks = selectedDay ? dayTasks(selectedDay) : [];

  const addTask = () => {
    if (!newTitle.trim() || !selectedDay) return;
    setTasks(prev => [...prev, { id:`task-${Date.now()}`, userId, date:format(selectedDay,"yyyy-MM-dd"), title:newTitle, completed:false }]);
    setNewTitle("");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5 flex-1">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setMonth(m => subMonths(m,1))} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><ChevronRight className="w-5 h-5 text-[#1a2744]" /></button>
          <span className="font-bold text-[#1a2744]">{month.toLocaleDateString("fa-IR",{month:"long",year:"numeric"})}</span>
          <button onClick={() => setMonth(m => addMonths(m,1))} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><ChevronLeft className="w-5 h-5 text-[#1a2744]" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {PERSIAN_DAY_NAMES.map(d => <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({length:firstOffset}).map((_,i) => <div key={`e${i}`} />)}
          {days.map(day => {
            const dt = dayTasks(day);
            const sel = selectedDay && isSameDay(day,selectedDay);
            const tod = isToday(day);
            return (
              <button key={day.toISOString()} onClick={() => setSelectedDay(day)}
                className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-medium transition-all ${sel?"bg-[#1a2744] text-white":tod?"bg-[#1a2744]/10 text-[#1a2744] font-bold":"hover:bg-gray-50 text-gray-700"}`}>
                {toFaNum(day.getDate())}
                {dt.length>0 && <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#c9a227]" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5 lg:w-72">
        {selectedDay ? (
          <>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-[#c9a227]" />
              <span className="font-bold text-[#1a2744] text-sm">{selectedDay.toLocaleDateString("fa-IR",{weekday:"long",day:"numeric",month:"long"})}</span>
            </div>
            <div className="space-y-2 mb-4 max-h-56 overflow-y-auto">
              {selectedTasks.length===0 && <p className="text-xs text-gray-400 text-center py-6">کاری ثبت نشده</p>}
              {selectedTasks.map(task => (
                <div key={task.id} className="flex items-center gap-2 group">
                  <button onClick={() => setTasks(prev=>prev.map(t=>t.id===task.id?{...t,completed:!t.completed}:t))} className="flex-shrink-0">
                    {task.completed ? <Check className="w-4 h-4 text-emerald-500" /> : <div className="w-4 h-4 rounded border-2 border-gray-300" />}
                  </button>
                  <span className={`flex-1 text-sm leading-relaxed ${task.completed?"line-through text-gray-300":"text-gray-700"}`}>{task.title}</span>
                  <button onClick={() => setTasks(prev=>prev.filter(t=>t.id!==task.id))} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash className="w-3.5 h-3.5 text-red-400 hover:text-red-600" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newTitle} onChange={e=>setNewTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder="افزودن کار..." className="flex-1 text-sm px-3 py-2 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none" />
              <button onClick={addTask} className="bg-[#1a2744] text-white p-2 rounded-xl hover:bg-[#243560] transition-colors"><Plus className="w-4 h-4" /></button>
            </div>
          </>
        ) : <p className="text-sm text-gray-400 text-center py-8">یک روز را انتخاب کنید</p>}
      </div>
    </div>
  );
}

// ─── Client Form & Card ───────────────────────────────────────────────────────

interface ClientFormData {
  name:string; phone:string; comment:string; followUpStatus:FollowUpStatus;
  contractAmount:number; paymentAmount:number; budget:number;
  desiredRegion:string; propertyType:string; visitedCount:number; desiredSize:string;
}

function ClientForm({ data, onChange, onSubmit, onCancel, submitLabel }: {
  data:ClientFormData; onChange:(d:ClientFormData)=>void;
  onSubmit:()=>void; onCancel:()=>void; submitLabel:string;
}) {
  const f = (patch:Partial<ClientFormData>) => onChange({...data,...patch});
  const inp = "w-full px-4 py-3 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm";
  return (
    <div className="space-y-3 overflow-y-auto max-h-[65vh] pl-1">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">نام *</label><input value={data.name} onChange={e=>f({name:e.target.value})} placeholder="محمد رضایی" className={inp} /></div>
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">موبایل *</label><input value={data.phone} onChange={e=>f({phone:e.target.value})} placeholder="09..." className={inp} dir="ltr" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">نوع ملک</label>
          <select value={data.propertyType} onChange={e=>f({propertyType:e.target.value})} className={inp}>
            <option value="">انتخاب کنید</option>
            {PROPERTY_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">منطقه</label><input value={data.desiredRegion} onChange={e=>f({desiredRegion:e.target.value})} placeholder="سعادت‌آباد" className={inp} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">بودجه (میلیون)</label><input type="number" value={data.budget||""} onChange={e=>f({budget:Number(e.target.value)})} placeholder="5000" className={inp} dir="ltr" /></div>
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">متراژ (متر)</label><input value={data.desiredSize} onChange={e=>f({desiredSize:e.target.value})} placeholder="۱۰۰-۱۵۰" className={inp} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">وضعیت پیگیری</label>
          <select value={data.followUpStatus} onChange={e=>f({followUpStatus:e.target.value as FollowUpStatus})} className={inp}>
            {Object.entries(STATUS_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">بازدید از ملک</label><input type="number" value={data.visitedCount||""} onChange={e=>f({visitedCount:Number(e.target.value)})} placeholder="۰" className={inp} dir="ltr" /></div>
      </div>
      <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">توضیحات</label><textarea value={data.comment} onChange={e=>f({comment:e.target.value})} rows={3} placeholder="جزئیات..." className={`${inp} resize-none leading-relaxed`} /></div>
      {data.followUpStatus==="closed" && (
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">مبلغ قرارداد (ت)</label><input type="number" value={data.contractAmount||""} onChange={e=>f({contractAmount:Number(e.target.value)})} className={inp} dir="ltr" /></div>
          <div><label className="block text-xs font-medium text-[#1a2744] mb-1.5">مبلغ واریزی (ت)</label><input type="number" value={data.paymentAmount||""} onChange={e=>f({paymentAmount:Number(e.target.value)})} className={inp} dir="ltr" /></div>
        </div>
      )}
      <div className="flex gap-3 pt-2">
        <button onClick={onSubmit} disabled={!data.name.trim()||!data.phone.trim()} className="flex-1 bg-[#1a2744] text-white font-semibold py-3 rounded-xl hover:bg-[#243560] transition-colors disabled:opacity-40 disabled:cursor-not-allowed">{submitLabel}</button>
        <button onClick={onCancel} className="px-5 bg-gray-100 text-gray-600 font-medium py-3 rounded-xl hover:bg-gray-200 transition-colors">انصراف</button>
      </div>
    </div>
  );
}

function ClientCard({ client, users, onEdit, onDelete, onStatusChange, showConsultant=false }: {
  client:Client; users:UserAccount[];
  onEdit?:()=>void; onDelete?:()=>void; onStatusChange?:(s:FollowUpStatus)=>void;
  showConsultant?:boolean;
}) {
  const consultant = showConsultant ? users.find(u=>u.id===client.consultantId) : null;
  return (
    <div className="p-4 rounded-xl border border-gray-100 hover:border-[#1a2744]/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 bg-[#f0f2f8] rounded-full flex items-center justify-center flex-shrink-0"><User className="w-4 h-4 text-[#1a2744]" /></div>
          <div className="min-w-0">
            <div className="font-semibold text-[#1a2744] text-sm">{client.name}</div>
            <a href={`tel:${client.phone}`} className="text-xs text-gray-400 flex items-center gap-1 hover:text-[#1a2744] transition-colors"><Phone className="w-3 h-3" />{client.phone}</a>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <StatusBadge status={client.followUpStatus} />
          {onEdit && <button onClick={onEdit} className="p-1.5 text-gray-400 hover:text-[#1a2744] hover:bg-[#f0f2f8] rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>}
          {onDelete && <button onClick={onDelete} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>}
        </div>
      </div>
      {(client.propertyType||client.desiredRegion||client.desiredSize) && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {client.propertyType && <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 rounded-lg px-2 py-1.5"><Home className="w-3 h-3 text-[#1a2744]" />{client.propertyType}</span>}
          {client.desiredRegion && <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 rounded-lg px-2 py-1.5"><MapPin className="w-3 h-3 text-[#c9a227]" />{client.desiredRegion}</span>}
          {client.desiredSize && <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 rounded-lg px-2 py-1.5"><Ruler className="w-3 h-3 text-emerald-600" />{client.desiredSize} م²</span>}
        </div>
      )}
      {(client.budget>0||client.visitedCount>0||consultant) && (
        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500 flex-wrap">
          {client.budget>0 && <span>بودجه: <span className="font-semibold text-[#1a2744]">{toFaNum(client.budget)} م.ت</span></span>}
          {client.visitedCount>0 && <span>بازدید: <span className="font-semibold text-[#1a2744]">{toFaNum(client.visitedCount)} ملک</span></span>}
          {consultant && <span className="mr-auto bg-gray-50 px-2 py-0.5 rounded-md">{consultant.name}</span>}
        </div>
      )}
      {client.comment && <p className="text-xs text-gray-500 mt-2 bg-gray-50 rounded-lg px-3 py-2 leading-relaxed">{client.comment}</p>}
      {client.contractAmount>0 && (
        <div className="flex gap-4 mt-2 pt-2 border-t border-gray-100">
          <div className="text-xs text-gray-500">قرارداد: <span className="font-semibold text-[#1a2744]">{formatAmount(client.contractAmount)}</span></div>
          <div className="text-xs text-gray-500">واریز: <span className="font-semibold text-[#c9a227]">{formatAmount(client.paymentAmount)}</span></div>
        </div>
      )}
      {onStatusChange && (
        <div className="mt-3">
          <select value={client.followUpStatus} onChange={e=>onStatusChange(e.target.value as FollowUpStatus)} className="text-xs bg-[#f0f2f8] border-none rounded-lg px-3 py-1.5 text-gray-600 focus:outline-none focus:ring-1 focus:ring-[#1a2744] cursor-pointer">
            {Object.entries(STATUS_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}

// ─── Consultant View ──────────────────────────────────────────────────────────

function ConsultantView({ currentUser, users, clients, setClients, tasks, setTasks, onLogout, onProfileSave }: {
  currentUser:UserAccount; users:UserAccount[];
  clients:Client[]; setClients:React.Dispatch<React.SetStateAction<Client[]>>;
  tasks:CalendarTask[]; setTasks:React.Dispatch<React.SetStateAction<CalendarTask[]>>;
  onLogout:()=>void; onProfileSave:(u:UserAccount)=>void;
}) {
  const [tab, setTab] = useState<"clients"|"calendar">("clients");
  const [search, setSearch] = useState(""); const [statusFilter, setStatusFilter] = useState<FollowUpStatus|"all">("all");
  const [showAdd, setShowAdd] = useState(false); const [editingClient, setEditingClient] = useState<Client|null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const emptyForm: ClientFormData = { name:"",phone:"",comment:"",followUpStatus:"waiting",contractAmount:0,paymentAmount:0,budget:0,desiredRegion:"",propertyType:"",visitedCount:0,desiredSize:"" };
  const [newClient, setNewClient] = useState<ClientFormData>(emptyForm);

  const myClients = clients.filter(c=>c.consultantId===currentUser.id);
  const filtered = myClients.filter(c=>(c.name.includes(search)||c.phone.includes(search))&&(statusFilter==="all"||c.followUpStatus===statusFilter));
  const stats = { total:myClients.length, closed:myClients.filter(c=>c.followUpStatus==="closed").length, negotiating:myClients.filter(c=>c.followUpStatus==="negotiating").length, payment:myClients.reduce((s,c)=>s+c.paymentAmount,0) };

  const handleAdd = () => {
    if (!newClient.name.trim()||!newClient.phone.trim()) return;
    setClients(prev=>[...prev,{id:`c${Date.now()}`,consultantId:currentUser.id,rangeId:currentUser.rangeId!,...newClient,createdAt:new Date().toLocaleDateString("fa-IR")}]);
    setNewClient(emptyForm); setShowAdd(false);
  };
  const handleSaveEdit = () => {
    if (!editingClient) return;
    setClients(prev=>prev.map(c=>c.id===editingClient.id?editingClient:c)); setEditingClient(null);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa]" style={{fontFamily:"Vazirmatn, sans-serif"}}>
      <AppHeader user={currentUser} onLogout={onLogout} subtitle="پنل مشاور" onProfileClick={()=>setShowProfile(true)} />
      <div className="bg-white border-b border-gray-100 sticky top-[57px] z-30">
        <div className="max-w-2xl mx-auto flex">
          {([{key:"clients",label:"مشتریان",icon:Users},{key:"calendar",label:"تقویم کاری",icon:Calendar}] as const).map(t=>(
            <button key={t.key} onClick={()=>setTab(t.key)} className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium border-b-2 transition-colors ${tab===t.key?"border-[#1a2744] text-[#1a2744]":"border-transparent text-gray-400 hover:text-gray-600"}`}>
              <t.icon className="w-4 h-4" />{t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-5">
        {tab==="clients" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <StatCard icon={Users} label="کل مشتریان" value={stats.total} iconBg="bg-[#1a2744]/10" iconColor="text-[#1a2744]" />
              <StatCard icon={FileText} label="قراردادها" value={stats.closed} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
              <StatCard icon={TrendingUp} label="مذاکره" value={stats.negotiating} iconBg="bg-purple-50" iconColor="text-purple-600" />
              <StatCard icon={DollarSign} label="واریزی" value={formatAmount(stats.payment)} iconBg="bg-[#c9a227]/10" iconColor="text-[#c9a227]" />
            </div>
            <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#1a2744]">مشتریان من</h2>
                <button onClick={()=>setShowAdd(true)} className="flex items-center gap-2 bg-[#1a2744] text-white text-sm px-4 py-2 rounded-xl hover:bg-[#243560] transition-colors"><Plus className="w-4 h-4" />افزودن</button>
              </div>
              <div className="relative mb-3">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="جستجو..." className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm" />
              </div>
              <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                {([["all","همه"],["waiting","انتظار"],["called","تماس"],["negotiating","مذاکره"],["closed","بسته شد"],["rejected","انصراف"]] as const).map(([k,l])=>(
                  <button key={k} onClick={()=>setStatusFilter(k as any)} className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full transition-colors font-medium ${statusFilter===k?"bg-[#1a2744] text-white":"bg-[#f0f2f8] text-gray-500 hover:bg-gray-200"}`}>
                    {l}{k!=="all"&&` (${myClients.filter(c=>c.followUpStatus===k).length})`}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                {filtered.map(c=>(
                  <ClientCard key={c.id} client={c} users={users}
                    onEdit={()=>setEditingClient({...c})}
                    onDelete={()=>setClients(prev=>prev.filter(cl=>cl.id!==c.id))}
                    onStatusChange={s=>setClients(prev=>prev.map(cl=>cl.id===c.id?{...cl,followUpStatus:s}:cl))} />
                ))}
                {filtered.length===0 && <div className="text-center py-10 text-gray-400 text-sm"><UserCheck className="w-10 h-10 mx-auto mb-2 text-gray-200" />{myClients.length===0?"هنوز مشتری اضافه نکرده‌اید":"موردی یافت نشد"}</div>}
              </div>
            </div>
          </>
        )}
        {tab==="calendar" && <CalendarView userId={currentUser.id} tasks={tasks} setTasks={setTasks} />}
      </div>
      {(showAdd||editingClient) && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={()=>{setShowAdd(false);setEditingClient(null);}} />
          <div className="relative bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl" dir="rtl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-[#1a2744]">{showAdd?"افزودن مشتری":"ویرایش مشتری"}</h3>
              <button onClick={()=>{setShowAdd(false);setEditingClient(null);}} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"><X className="w-5 h-5" /></button>
            </div>
            {showAdd
              ? <ClientForm data={newClient} onChange={setNewClient} onSubmit={handleAdd} onCancel={()=>setShowAdd(false)} submitLabel="افزودن" />
              : editingClient && <ClientForm data={editingClient} onChange={d=>setEditingClient(p=>p?{...p,...d}:null)} onSubmit={handleSaveEdit} onCancel={()=>setEditingClient(null)} submitLabel="ذخیره" />
            }
          </div>
        </div>
      )}
      {showProfile && <ProfileModal user={currentUser} onSave={u=>{onProfileSave(u);setShowProfile(false);}} onClose={()=>setShowProfile(false)} />}
    </div>
  );
}

// ─── Supervisor View ──────────────────────────────────────────────────────────

function SupervisorView({ currentUser, users, clients, tasks, setTasks, onLogout, onProfileSave }: {
  currentUser:UserAccount; users:UserAccount[];
  clients:Client[]; tasks:CalendarTask[]; setTasks:React.Dispatch<React.SetStateAction<CalendarTask[]>>;
  onLogout:()=>void; onProfileSave:(u:UserAccount)=>void;
}) {
  const [tab, setTab] = useState<"dashboard"|"consultants"|"clients"|"calendar">("dashboard");
  const [search, setSearch] = useState(""); const [showProfile, setShowProfile] = useState(false);

  const myConsultants = users.filter(u=>u.supervisorId===currentUser.id);
  const myClients = clients.filter(c=>myConsultants.some(u=>u.id===c.consultantId));
  const range = getRangeById(currentUser.rangeId);
  const filtered = myClients.filter(c=>c.name.includes(search)||c.phone.includes(search));
  const stats = { consultants:myConsultants.length, clients:myClients.length, closed:myClients.filter(c=>c.followUpStatus==="closed").length, payment:myClients.reduce((s,c)=>s+c.paymentAmount,0) };

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa]" style={{fontFamily:"Vazirmatn, sans-serif"}}>
      <AppHeader user={currentUser} onLogout={onLogout} subtitle={`سرپرست — ${range?.name??""}`} onProfileClick={()=>setShowProfile(true)} />
      <div className="bg-white border-b border-gray-100 sticky top-[57px] z-30">
        <div className="max-w-3xl mx-auto flex overflow-x-auto">
          {([{key:"dashboard",label:"داشبورد",icon:LayoutDashboard},{key:"consultants",label:"مشاوران",icon:Users},{key:"clients",label:"مشتریان",icon:UserCheck},{key:"calendar",label:"تقویم",icon:Calendar}] as const).map(t=>(
            <button key={t.key} onClick={()=>setTab(t.key)} className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab===t.key?"border-[#1a2744] text-[#1a2744]":"border-transparent text-gray-400 hover:text-gray-600"}`}>
              <t.icon className="w-4 h-4" />{t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 py-5">
        {tab==="dashboard" && (
          <>
            {range && <div className={`${range.bgCls} ${range.borderCls} border rounded-2xl p-4 mb-5 flex items-center gap-3`}><Layers className={`w-6 h-6 ${range.textCls}`} /><div><div className={`font-bold ${range.textCls}`}>{range.name}</div><div className="text-xs text-gray-500 mt-0.5">{myConsultants.length} مشاور زیرمجموعه</div></div></div>}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <StatCard icon={Users} label="مشاوران" value={stats.consultants} iconBg="bg-[#1a2744]/10" iconColor="text-[#1a2744]" />
              <StatCard icon={UserCheck} label="مشتریان" value={stats.clients} iconBg="bg-blue-50" iconColor="text-blue-600" />
              <StatCard icon={FileText} label="قراردادها" value={stats.closed} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
              <StatCard icon={DollarSign} label="واریزی" value={formatAmount(stats.payment)} iconBg="bg-[#c9a227]/10" iconColor="text-[#c9a227]" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <StatusDistributionChart clients={myClients} />
              <PropertyTypePieChart clients={myClients} />
            </div>
          </>
        )}
        {tab==="consultants" && (
          <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5 space-y-3">
            <h2 className="font-bold text-[#1a2744] mb-4">مشاوران رنج من</h2>
            {myConsultants.map(c=>{
              const cc=clients.filter(cl=>cl.consultantId===c.id);
              return (
                <div key={c.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-[#1a2744]/20 transition-colors">
                  <Avatar initials={c.initials} color={c.avatarColor??"#1a2744"} />
                  <div className="flex-1"><div className="font-semibold text-[#1a2744] text-sm">{c.name}</div><div className="text-xs text-gray-400">@{c.username}{c.phone&&` · ${c.phone}`}</div></div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div><div className="text-sm font-bold text-[#1a2744]">{cc.length}</div><div className="text-xs text-gray-400">مشتری</div></div>
                    <div><div className="text-sm font-bold text-emerald-600">{cc.filter(cl=>cl.followUpStatus==="closed").length}</div><div className="text-xs text-gray-400">قرارداد</div></div>
                    <div><div className="text-sm font-bold text-[#c9a227]">{formatAmount(cc.reduce((s,cl)=>s+cl.paymentAmount,0))}</div><div className="text-xs text-gray-400">واریزی</div></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {tab==="clients" && (
          <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4"><h2 className="font-bold text-[#1a2744]">مشتریان رنج من</h2><span className="text-xs text-gray-400">{myClients.length} مشتری</span></div>
            <div className="relative mb-4"><Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="جستجو..." className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm" /></div>
            <div className="space-y-3">{filtered.map(c=><ClientCard key={c.id} client={c} users={users} showConsultant />)}{filtered.length===0&&<div className="text-center py-10 text-gray-400 text-sm">موردی یافت نشد</div>}</div>
          </div>
        )}
        {tab==="calendar" && <CalendarView userId={currentUser.id} tasks={tasks} setTasks={setTasks} />}
      </div>
      {showProfile && <ProfileModal user={currentUser} onSave={u=>{onProfileSave(u);setShowProfile(false);}} onClose={()=>setShowProfile(false)} />}
    </div>
  );
}

// ─── Manager View ─────────────────────────────────────────────────────────────

function ManagerView({ currentUser, users, setUsers, clients, tasks, setTasks, onLogout, onProfileSave }: {
  currentUser:UserAccount; users:UserAccount[]; setUsers:React.Dispatch<React.SetStateAction<UserAccount[]>>;
  clients:Client[]; tasks:CalendarTask[]; setTasks:React.Dispatch<React.SetStateAction<CalendarTask[]>>;
  onLogout:()=>void; onProfileSave:(u:UserAccount)=>void;
}) {
  const [tab, setTab] = useState<"dashboard"|"ranges"|"consultants"|"clients"|"ranking"|"users"|"calendar">("dashboard");
  const [search, setSearch] = useState(""); const [rangeFilter, setRangeFilter] = useState("all");
  const [showProfile, setShowProfile] = useState(false);

  const allConsultants = users.filter(u=>u.role==="consultant");
  const allSupervisors = users.filter(u=>u.role==="supervisor");
  const rankingData = useMemo(()=>
    allConsultants.map(c=>{
      const cc=clients.filter(cl=>cl.consultantId===c.id);
      return {...c,clientCount:cc.length,closedCount:cc.filter(cl=>cl.followUpStatus==="closed").length,totalPayment:cc.reduce((s,cl)=>s+cl.paymentAmount,0),totalContract:cc.reduce((s,cl)=>s+cl.contractAmount,0)};
    }).sort((a,b)=>b.closedCount-a.closedCount||b.totalPayment-a.totalPayment),
  [clients,users]);

  const chartData = rankingData.slice(0,5).map(c=>({name:c.name.split(" ")[0],مشتریان:c.clientCount,قراردادها:c.closedCount}));
  const filteredClients = clients.filter(c=>(c.name.includes(search)||c.phone.includes(search))&&(rangeFilter==="all"||c.rangeId===rangeFilter));
  const total = { supervisors:allSupervisors.length, consultants:allConsultants.length, clients:clients.length, closed:clients.filter(c=>c.followUpStatus==="closed").length, payment:clients.reduce((s,c)=>s+c.paymentAmount,0), contract:clients.reduce((s,c)=>s+c.contractAmount,0) };

  const TABS = [
    {key:"dashboard",label:"داشبورد",icon:LayoutDashboard},
    {key:"ranges",label:"رنج‌ها",icon:Layers},
    {key:"consultants",label:"مشاوران",icon:Users},
    {key:"clients",label:"مشتریان",icon:UserCheck},
    {key:"ranking",label:"رنکینگ",icon:Award},
    {key:"users",label:"کاربران",icon:Settings},
    {key:"calendar",label:"تقویم",icon:Calendar},
  ] as const;

  return (
    <div dir="rtl" className="min-h-screen bg-[#f5f6fa]" style={{fontFamily:"Vazirmatn, sans-serif"}}>
      <AppHeader user={currentUser} onLogout={onLogout} subtitle="پنل مدیریت" onProfileClick={()=>setShowProfile(true)} />
      <div className="bg-white border-b border-gray-100 sticky top-[57px] z-30 overflow-x-auto">
        <div className="max-w-5xl mx-auto flex">
          {TABS.map(t=>(
            <button key={t.key} onClick={()=>{setTab(t.key);setSearch("");}} className={`flex-shrink-0 flex items-center gap-1.5 px-3 sm:px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors ${tab===t.key?"border-[#1a2744] text-[#1a2744]":"border-transparent text-gray-400 hover:text-gray-600"}`}>
              <t.icon className="w-3.5 h-3.5" />{t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-5">
        {/* ── Dashboard ── */}
        {tab==="dashboard" && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
              <StatCard icon={ShieldCheck} label="سرپرستان"  value={total.supervisors}       iconBg="bg-purple-50"     iconColor="text-purple-600" />
              <StatCard icon={Users}      label="مشاوران"    value={total.consultants}        iconBg="bg-[#1a2744]/10" iconColor="text-[#1a2744]" />
              <StatCard icon={UserCheck}  label="مشتریان"    value={total.clients}            iconBg="bg-blue-50"      iconColor="text-blue-600" />
              <StatCard icon={FileText}   label="قراردادها"  value={total.closed}             iconBg="bg-emerald-50"   iconColor="text-emerald-600" />
              <StatCard icon={DollarSign} label="واریز کل"   value={formatAmount(total.payment)}   iconBg="bg-[#c9a227]/10" iconColor="text-[#c9a227]" />
              <StatCard icon={TrendingUp} label="ارزش قرار." value={formatAmount(total.contract)}  iconBg="bg-red-50"       iconColor="text-red-500" />
            </div>
            <div className="mb-4"><MonthlyTrendChart clients={clients} /></div>
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <RangePerformanceChart clients={clients} />
              <StatusDistributionChart clients={clients} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <PropertyTypePieChart clients={clients} />
              <BudgetDistributionChart clients={clients} />
            </div>
          </>
        )}

        {/* ── Ranges ── */}
        {tab==="ranges" && (
          <div className="grid sm:grid-cols-2 gap-4">
            {RANGES.map(range=>{
              const sup=allSupervisors.find(u=>u.rangeId===range.id);
              const rc=clients.filter(c=>c.rangeId===range.id);
              const rconsultants=allConsultants.filter(u=>u.rangeId===range.id);
              return (
                <div key={range.id} className={`bg-white rounded-2xl border ${range.borderCls} shadow-sm p-5`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 ${range.bgCls} rounded-xl flex items-center justify-center`}><Layers className={`w-5 h-5 ${range.textCls}`} /></div>
                    <div><div className={`font-bold ${range.textCls}`}>{range.name}</div>{sup&&<div className="text-xs text-gray-400 mt-0.5">سرپرست: {sup.name}</div>}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {[{label:"مشاور",val:rconsultants.length,color:"text-[#1a2744]"},{label:"مشتری",val:rc.length,color:"text-[#1a2744]"},{label:"قرارداد",val:rc.filter(c=>c.followUpStatus==="closed").length,color:"text-emerald-600"}].map(s=>(
                      <div key={s.label} className="text-center bg-gray-50 rounded-xl p-3"><div className={`text-lg font-bold ${s.color}`}>{s.val}</div><div className="text-xs text-gray-400">{s.label}</div></div>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    {rconsultants.map(c=>{
                      const cc=clients.filter(cl=>cl.consultantId===c.id);
                      return (
                        <div key={c.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 text-sm">
                          <div className="flex items-center gap-2"><Avatar initials={c.initials} size="sm" color={c.avatarColor??"#1a2744"} /><span className="text-[#1a2744] font-medium text-xs">{c.name}</span></div>
                          <div className="flex gap-3 text-xs text-gray-500"><span>{cc.length} م</span><span className="text-emerald-600">{cc.filter(cl=>cl.followUpStatus==="closed").length} ق</span></div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                    واریزی: <span className="font-bold text-[#c9a227]">{formatAmount(rc.reduce((s,c)=>s+c.paymentAmount,0))}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Consultants ── */}
        {tab==="consultants" && (
          <div className="space-y-4">
            {allSupervisors.map(sup=>{
              const supConsultants=allConsultants.filter(c=>c.supervisorId===sup.id);
              const range=getRangeById(sup.rangeId);
              return (
                <div key={sup.id} className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar initials={sup.initials} color={sup.avatarColor??"#c9a227"} />
                    <div><div className="font-bold text-[#1a2744]">{sup.name}</div><div className="flex items-center gap-2 mt-0.5"><span className="text-xs text-gray-400">سرپرست</span>{range&&<RangeBadge rangeId={range.id} />}</div></div>
                  </div>
                  <div className="space-y-2">
                    {supConsultants.map(c=>{
                      const cc=clients.filter(cl=>cl.consultantId===c.id);
                      return (
                        <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-[#1a2744]/20 transition-colors">
                          <Avatar initials={c.initials} size="sm" color={c.avatarColor??"#1a2744"} />
                          <div className="flex-1"><div className="font-medium text-[#1a2744] text-sm">{c.name}</div><div className="text-xs text-gray-400">@{c.username}</div></div>
                          <div className="grid grid-cols-3 gap-3 text-center">
                            <div><div className="text-sm font-bold text-[#1a2744]">{cc.length}</div><div className="text-xs text-gray-400">مشتری</div></div>
                            <div><div className="text-sm font-bold text-emerald-600">{cc.filter(cl=>cl.followUpStatus==="closed").length}</div><div className="text-xs text-gray-400">قرارداد</div></div>
                            <div><div className="text-xs font-bold text-[#c9a227]">{formatAmount(cc.reduce((s,cl)=>s+cl.paymentAmount,0))}</div><div className="text-xs text-gray-400">واریزی</div></div>
                          </div>
                        </div>
                      );
                    })}
                    {supConsultants.length===0&&<div className="text-center py-4 text-gray-400 text-sm">مشاوری تخصیص نیافته</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Clients ── */}
        {tab==="clients" && (
          <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1"><Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="جستجو..." className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm" /></div>
              <select value={rangeFilter} onChange={e=>setRangeFilter(e.target.value)} className="text-sm px-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none">
                <option value="all">همه رنج‌ها</option>
                {RANGES.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              {filteredClients.map(c=><ClientCard key={c.id} client={c} users={users} showConsultant />)}
              {filteredClients.length===0&&<div className="text-center py-10 text-gray-400 text-sm">موردی یافت نشد</div>}
            </div>
          </div>
        )}

        {/* ── Ranking ── */}
        {tab==="ranking" && (
          <div className="space-y-4">
            <ConsultantBarChart data={chartData} />
            <div className="bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5">
              <h3 className="font-bold text-[#1a2744] mb-4">رتبه‌بندی کامل مشاوران</h3>
              <div className="space-y-3">
                {rankingData.map((c,idx)=>(
                  <div key={c.id} className={`p-4 rounded-xl border transition-colors ${idx===0?"border-[#c9a227]/40 bg-[#c9a227]/5":"border-gray-100"}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${idx===0?"bg-[#c9a227] text-white":idx===1?"bg-gray-300 text-gray-700":idx===2?"bg-amber-700/20 text-amber-800":"bg-gray-100 text-gray-500 text-sm"}`}>
                        {idx===0?<Crown className="w-5 h-5" />:toFaNum(idx+1)}
                      </div>
                      <Avatar initials={c.initials} color={c.avatarColor??"#1a2744"} />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-[#1a2744] text-sm">{c.name}</div>
                        <div className="flex items-center gap-2 mt-0.5">{c.rangeId&&<RangeBadge rangeId={c.rangeId} />}<span className="text-xs text-gray-400">{c.clientCount} مشتری</span></div>
                      </div>
                      <div className="grid grid-cols-3 gap-3 sm:gap-5 text-center flex-shrink-0">
                        <div><div className="text-base font-bold text-emerald-600">{c.closedCount}</div><div className="text-xs text-gray-400">قرارداد</div></div>
                        <div><div className="text-sm font-bold text-[#c9a227]">{formatAmount(c.totalPayment)}</div><div className="text-xs text-gray-400">واریزی</div></div>
                        <div><div className="text-sm font-bold text-[#1a2744]">{formatAmount(c.totalContract)}</div><div className="text-xs text-gray-400">ارزش قرار.</div></div>
                      </div>
                    </div>
                    {idx===0&&<div className="mt-3 pt-3 border-t border-[#c9a227]/20 flex items-center gap-2 text-xs text-[#c9a227] font-medium"><Star className="w-3.5 h-3.5 fill-[#c9a227]" />مشاور برتر این دوره</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab==="users" && <UserManagementTab users={users} setUsers={setUsers} />}
        {tab==="calendar" && <CalendarView userId={currentUser.id} tasks={tasks} setTasks={setTasks} />}
      </div>
      {showProfile && <ProfileModal user={currentUser} onSave={u=>{onProfileSave(u);setShowProfile(false);}} onClose={()=>setShowProfile(false)} />}
    </div>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────

function LoginPage({ users, onLogin }: { users:UserAccount[]; onLogin:(u:UserAccount)=>void }) {
  const [username, setUsername] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [showPw, setShowPw] = useState(false);
  const submit = () => { const u=users.find(u=>u.username===username&&u.password===password); if(u)onLogin(u); else setError("نام کاربری یا رمز عبور اشتباه است"); };
  const demos = [
    {label:"مدیر",user:"manager",pass:"admin123",color:"bg-[#1a2744]"},
    {label:"سرپرست",user:"naser",pass:"pass123",color:"bg-purple-600"},
    {label:"مشاور",user:"maryam",pass:"pass123",color:"bg-[#c9a227]"},
  ];
  return (
    <div dir="rtl" className="min-h-screen flex" style={{fontFamily:"Vazirmatn, sans-serif"}}>
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=900&h=1200&fit=crop&auto=format" alt="ساختمان" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a2744]/90 via-[#1a2744]/70 to-[#1a2744]/40" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3"><div className="w-10 h-10 bg-[#c9a227] rounded-lg flex items-center justify-center"><Building2 className="w-6 h-6 text-white" /></div><span className="text-xl font-bold">املاک ایوان</span></div>
          <div>
            <h1 className="text-4xl font-bold leading-relaxed mb-3">مدیریت هوشمند<br />مشاوران املاک</h1>
            <p className="text-white/70 leading-relaxed mb-8">پیگیری مشتریان، مدیریت رنج‌ها و رتبه‌بندی مشاوران</p>
            <div className="grid grid-cols-2 gap-4">
              {RANGES.map(r=>(
                <div key={r.id} className="border border-white/20 rounded-xl p-4 backdrop-blur-sm bg-white/5">
                  <div className="text-sm font-bold text-[#c9a227]">{r.name}</div>
                  <div className="text-xs text-white/50 mt-1">{users.filter(u=>u.role==="consultant"&&u.rangeId===r.id).length} مشاور</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-[#f5f6fa] p-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8 lg:hidden"><div className="w-10 h-10 bg-[#1a2744] rounded-lg flex items-center justify-center"><Building2 className="w-6 h-6 text-white" /></div><span className="text-xl font-bold text-[#1a2744]">املاک ایوان</span></div>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#1a2744]/10">
            <h2 className="text-2xl font-bold text-[#1a2744] mb-1">ورود به سیستم</h2>
            <p className="text-gray-400 text-sm mb-7">اطلاعات حساب کاربری خود را وارد کنید</p>
            <div className="space-y-4 mb-5">
              <div><label className="block text-sm font-medium text-[#1a2744] mb-2">نام کاربری</label><input value={username} onChange={e=>setUsername(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="نام کاربری" className="w-full px-4 py-3 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm" /></div>
              <div><label className="block text-sm font-medium text-[#1a2744] mb-2">رمز عبور</label>
                <div className="relative"><input type={showPw?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="رمز عبور" className="w-full px-4 py-3 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm pl-12" />
                  <button onClick={()=>setShowPw(!showPw)} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1a2744] transition-colors">{showPw?<EyeOff className="w-5 h-5" />:<Eye className="w-5 h-5" />}</button>
                </div>
              </div>
              {error&&<div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}
              <button onClick={submit} className="w-full bg-[#1a2744] hover:bg-[#243560] text-white font-semibold py-3 rounded-xl transition-colors">ورود به سیستم</button>
            </div>
            <div className="border-t border-gray-100 pt-5">
              <p className="text-xs text-gray-400 mb-3 text-center">حساب‌های آزمایشی:</p>
              <div className="space-y-2">
                {demos.map(a=>(
                  <button key={a.user} onClick={()=>{setUsername(a.user);setPassword(a.pass);}} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors text-right">
                    <span className={`${a.color} text-white text-xs px-2.5 py-1 rounded-md font-medium`}>{a.label}</span>
                    <span className="text-sm text-gray-400">{a.user} / {a.pass}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount|null>(null);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [tasks, setTasks] = useState<CalendarTask[]>(INITIAL_TASKS);

  // Register service worker for PWA
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(()=>{});
    }
  }, []);

  const handleProfileSave = (updated: UserAccount) => {
    setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
    setCurrentUser(updated);
  };

  const handleLogout = () => setCurrentUser(null);

  if (!currentUser) return <LoginPage users={users} onLogin={setCurrentUser} />;

  if (currentUser.role==="manager")
    return <ManagerView currentUser={currentUser} users={users} setUsers={setUsers} clients={clients} tasks={tasks} setTasks={setTasks} onLogout={handleLogout} onProfileSave={handleProfileSave} />;

  if (currentUser.role==="supervisor")
    return <SupervisorView currentUser={currentUser} users={users} clients={clients} tasks={tasks} setTasks={setTasks} onLogout={handleLogout} onProfileSave={handleProfileSave} />;

  return <ConsultantView currentUser={currentUser} users={users} clients={clients} setClients={setClients} tasks={tasks} setTasks={setTasks} onLogout={handleLogout} onProfileSave={handleProfileSave} />;
}
