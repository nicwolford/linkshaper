import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, mergeTheme } from "./theme";

describe("mergeTheme", () => {
  it("returns full defaults for undefined input", () => {
    expect(mergeTheme(undefined)).toEqual(DEFAULT_THEME);
  });

  it("returns full defaults for null input", () => {
    expect(mergeTheme(null)).toEqual(DEFAULT_THEME);
  });

  it("returns full defaults for an empty object", () => {
    expect(mergeTheme({})).toEqual(DEFAULT_THEME);
  });

  it("keeps a fully valid override as-is", () => {
    const override = {
      accent_color: "#3b82f6",
      background: "gradient" as const,
      button_style: "pill" as const,
    };
    expect(mergeTheme(override)).toEqual(override);
  });

  it("falls back to the default accent color for an invalid hex value", () => {
    expect(mergeTheme({ accent_color: "not-a-color" })).toEqual(DEFAULT_THEME);
  });

  it("falls back to the default background for an invalid value", () => {
    // @ts-expect-error intentionally invalid input
    expect(mergeTheme({ background: "starfield" })).toEqual(DEFAULT_THEME);
  });

  it("falls back to the default button style for an invalid value", () => {
    // @ts-expect-error intentionally invalid input
    expect(mergeTheme({ button_style: "hexagon" })).toEqual(DEFAULT_THEME);
  });

  it("merges valid partial fields with defaults for the rest", () => {
    expect(mergeTheme({ accent_color: "#10b981" })).toEqual({
      ...DEFAULT_THEME,
      accent_color: "#10b981",
    });
  });

  it("accepts uppercase hex colors", () => {
    expect(mergeTheme({ accent_color: "#3B82F6" })).toEqual({
      ...DEFAULT_THEME,
      accent_color: "#3B82F6",
    });
  });
});
