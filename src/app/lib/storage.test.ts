import { describe, it, expect, beforeEach } from "vitest";
import { loadState, saveState } from "./storage";

describe("storage", () => {
  beforeEach(() => window.localStorage.clear());

  it("returns the fallback when nothing is stored", () => {
    expect(loadState("missing", { a: 1 })).toEqual({ a: 1 });
  });

  it("round-trips values through save/load", () => {
    saveState("users", [{ id: "1" }]);
    expect(loadState<{ id: string }[]>("users", [])).toEqual([{ id: "1" }]);
  });

  it("namespaces keys under the smre: prefix", () => {
    saveState("clients", 42);
    expect(window.localStorage.getItem("smre:clients")).toBe("42");
  });

  it("returns the fallback when stored JSON is corrupt", () => {
    window.localStorage.setItem("smre:broken", "{not json");
    expect(loadState("broken", "safe")).toBe("safe");
  });
});
