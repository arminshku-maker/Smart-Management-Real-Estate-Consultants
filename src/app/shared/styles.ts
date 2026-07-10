// Shared Tailwind class strings and chart style objects.
// These were previously duplicated as inline literals across App.tsx.

/** White rounded panel used for every card/section. */
export const CARD = "bg-white rounded-2xl border border-[#1a2744]/8 shadow-sm p-5";

/** Standard form field input (used in modals and forms). */
export const INPUT =
  "w-full px-4 py-3 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm";

/** Search-style input with room for a leading icon. */
export const SEARCH_INPUT =
  "w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none text-sm";

/** Standalone select control used in filter bars. */
export const SELECT =
  "text-sm px-4 py-2.5 rounded-xl bg-[#f0f2f8] border border-transparent focus:border-[#1a2744] focus:outline-none";

/** Core styling for the primary (navy) button; compose with sizing/layout classes. */
export const PRIMARY_BUTTON =
  "bg-[#1a2744] text-white rounded-xl hover:bg-[#243560] transition-colors";

/** Label above a form field. */
export const FIELD_LABEL = "block text-xs font-medium text-[#1a2744] mb-1.5";

/** Small ghost icon button (e.g. modal close). */
export const ICON_BUTTON =
  "p-1.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors";

// ─── Recharts shared styling ──────────────────────────────────────────────────

export const CHART_TOOLTIP_STYLE = { fontFamily: "Vazirmatn", fontSize: 12 } as const;
export const CHART_LEGEND_STYLE = { fontFamily: "Vazirmatn", fontSize: 12 } as const;
export const CHART_AXIS_TICK = { fontSize: 11, fontFamily: "Vazirmatn" } as const;
