import { describe, it, expect } from "vitest";
import {
  formatAmount, persianDayOfWeek, toFaNum, getInitials, getRangeById, uid,
} from "./helpers";

describe("formatAmount", () => {
  it("formats billions with one decimal", () => {
    expect(formatAmount(4_800_000_000)).toBe("4.8 میلیارد");
    expect(formatAmount(1_000_000_000)).toBe("1.0 میلیارد");
  });

  it("formats millions with no decimals", () => {
    expect(formatAmount(85_000_000)).toBe("85 میلیون");
    expect(formatAmount(1_000_000)).toBe("1 میلیون");
  });

  it("uses fa-IR locale digits below one million", () => {
    expect(formatAmount(0)).toBe("۰");
    expect(formatAmount(999_999)).toBe(
      (999_999).toLocaleString("fa-IR"),
    );
  });

  it("prefers billions over millions at the boundary", () => {
    expect(formatAmount(1_500_000_000)).toBe("1.5 میلیارد");
  });
});

describe("persianDayOfWeek", () => {
  // date-fns getDay: Sunday=0 ... Saturday=6. Persian week starts Saturday.
  it("maps Saturday to 0 (first Persian weekday)", () => {
    expect(persianDayOfWeek(new Date("2024-06-01T00:00:00"))).toBe(0); // Saturday
  });

  it("maps Friday to 6 (last Persian weekday)", () => {
    expect(persianDayOfWeek(new Date("2024-05-31T00:00:00"))).toBe(6); // Friday
  });

  it("maps Sunday to 1", () => {
    expect(persianDayOfWeek(new Date("2024-06-02T00:00:00"))).toBe(1); // Sunday
  });

  it("always returns a value in 0..6", () => {
    for (let d = 1; d <= 7; d++) {
      const v = persianDayOfWeek(new Date(2024, 5, d));
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(6);
    }
  });
});

describe("toFaNum", () => {
  it("converts ASCII digits to Persian digits", () => {
    expect(toFaNum(1234567890)).toBe("۱۲۳۴۵۶۷۸۹۰");
  });

  it("accepts strings and leaves non-digits untouched", () => {
    expect(toFaNum("09123456789")).toBe("۰۹۱۲۳۴۵۶۷۸۹");
    expect(toFaNum("2024/06")).toBe("۲۰۲۴/۰۶");
  });

  it("returns empty string unchanged", () => {
    expect(toFaNum("")).toBe("");
  });
});

describe("getInitials", () => {
  it("uses first letter of first and last name", () => {
    expect(getInitials("احمد رضایی")).toBe("ا ر");
  });

  it("uses first and last of three-part names", () => {
    expect(getInitials("علی محمد حسینی")).toBe("ع ح");
  });

  it("returns first two chars for single-word names", () => {
    expect(getInitials("Madonna")).toBe("Ma");
  });

  it("trims and collapses surrounding whitespace", () => {
    expect(getInitials("  احمد   رضایی  ")).toBe("ا ر");
  });
});

describe("getRangeById", () => {
  it("returns the matching range", () => {
    expect(getRangeById("r1")?.name).toBe("رنج مسکونی ۱");
    expect(getRangeById("r4")?.type).toBe("commercial");
  });

  it("returns undefined for unknown or null ids", () => {
    expect(getRangeById("nope")).toBeUndefined();
    expect(getRangeById(null)).toBeUndefined();
  });
});

describe("uid", () => {
  it("starts with 'u' and is reasonably unique", () => {
    const a = uid();
    const b = uid();
    expect(a.startsWith("u")).toBe(true);
    expect(a).not.toBe(b);
  });
});
