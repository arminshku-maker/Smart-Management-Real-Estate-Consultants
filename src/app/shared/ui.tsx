import React from "react";
import { ResponsiveContainer } from "recharts";
import { Search, X, AlertCircle } from "lucide-react";
import { CARD, SEARCH_INPUT, ICON_BUTTON, FIELD_LABEL } from "./styles";

// Presentational building blocks shared across the app. None of these depend on
// domain types/data, so they can be reused freely.

/** Full-screen modal with a backdrop, title row and close button. */
export function Modal({
  title,
  onClose,
  children,
  align = "center",
  panelClassName = "max-w-md rounded-2xl mx-4",
  headerClassName = "mb-5",
}: {
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  align?: "center" | "bottom";
  panelClassName?: string;
  headerClassName?: string;
}) {
  return (
    <div className={`fixed inset-0 z-50 flex justify-center ${align === "bottom" ? "items-end sm:items-center" : "items-center"}`}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white w-full p-6 shadow-2xl ${panelClassName}`} dir="rtl">
        <div className={`flex items-center justify-between ${headerClassName}`}>
          <h3 className="font-bold text-[#1a2744]">{title}</h3>
          <button onClick={onClose} className={ICON_BUTTON}><X className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Search text input with a leading magnifier icon. */
export function SearchInput({
  value,
  onChange,
  placeholder = "جستجو...",
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={SEARCH_INPUT} />
    </div>
  );
}

/** Card wrapper with a title and a responsive Recharts container. */
export function ChartCard({
  title,
  children,
  height = 200,
}: {
  title: string;
  children: React.ReactElement;
  height?: number;
}) {
  return (
    <div className={CARD}>
      <h4 className="font-bold text-[#1a2744] text-sm mb-4">{title}</h4>
      <ResponsiveContainer width="100%" height={height}>{children}</ResponsiveContainer>
    </div>
  );
}

/** Labelled form field wrapper. */
export function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className={FIELD_LABEL}>{label}</label>
      {children}
    </div>
  );
}

/** Inline error banner. */
export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
      <AlertCircle className="w-4 h-4 flex-shrink-0" />{message}
    </div>
  );
}

/** Row of circular color swatches for picking an avatar color. */
export function AvatarColorPicker({
  colors,
  value,
  onChange,
  swatch = "w-7 h-7",
  className = "",
}: {
  colors: string[];
  value: string;
  onChange: (c: string) => void;
  swatch?: string;
  className?: string;
}) {
  return (
    <div className={`flex gap-2 flex-wrap ${className}`}>
      {colors.map(c => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`${swatch} rounded-full transition-all ${value === c ? "ring-2 ring-offset-2 ring-[#1a2744] scale-110" : "hover:scale-105"}`}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

/** Underline-style tab navigation. Container styling is left to the caller. */
export function NavTabs<K extends string>({
  tabs,
  active,
  onChange,
  buttonClassName = "",
  iconClassName = "w-4 h-4",
}: {
  tabs: readonly { key: K; label: string; icon: React.ElementType }[];
  active: K;
  onChange: (key: K) => void;
  buttonClassName?: string;
  iconClassName?: string;
}) {
  return (
    <>
      {tabs.map(t => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`font-medium border-b-2 transition-colors ${buttonClassName} ${active === t.key ? "border-[#1a2744] text-[#1a2744]" : "border-transparent text-gray-400 hover:text-gray-600"}`}
        >
          <t.icon className={iconClassName} />{t.label}
        </button>
      ))}
    </>
  );
}
