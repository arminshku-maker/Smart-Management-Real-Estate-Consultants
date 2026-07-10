import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useIsMobile } from "./use-mobile";

type Listener = () => void;

function mockMatchMedia(): { setWidth: (w: number) => void } {
  let listeners: Listener[] = [];

  const setWidth = (w: number) => {
    window.innerWidth = w;
    act(() => listeners.forEach(l => l()));
  };

  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: (_: string, cb: Listener) => { listeners.push(cb); },
    removeEventListener: (_: string, cb: Listener) => {
      listeners = listeners.filter(l => l !== cb);
    },
  })) as unknown as typeof window.matchMedia;

  return { setWidth };
}

describe("useIsMobile", () => {
  const original = window.innerWidth;

  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: original });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns true below the 768px breakpoint", () => {
    const { setWidth } = mockMatchMedia();
    window.innerWidth = 500;
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
    setWidth(500);
    expect(result.current).toBe(true);
  });

  it("returns false at or above the 768px breakpoint", () => {
    mockMatchMedia();
    window.innerWidth = 1024;
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
  });

  it("updates when the viewport crosses the breakpoint", () => {
    const { setWidth } = mockMatchMedia();
    window.innerWidth = 1024;
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    setWidth(600);
    expect(result.current).toBe(true);

    setWidth(900);
    expect(result.current).toBe(false);
  });

  it("treats exactly 768px as not mobile", () => {
    mockMatchMedia();
    window.innerWidth = 768;
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
  });
});
