import { describe, expect, it } from "vitest";
import { canAddLink, remainingLinks } from "./link-limits";

describe("canAddLink", () => {
  it("allows adding when under the limit", () => {
    expect(canAddLink(10, 5)).toBe(true);
  });

  it("blocks adding when at the limit", () => {
    expect(canAddLink(10, 10)).toBe(false);
  });

  it("blocks adding when over the limit", () => {
    expect(canAddLink(10, 11)).toBe(false);
  });

  it("allows adding at zero links", () => {
    expect(canAddLink(10, 0)).toBe(true);
  });

  it("always allows adding when the limit is null (unlimited)", () => {
    expect(canAddLink(null, 9999)).toBe(true);
  });
});

describe("remainingLinks", () => {
  it("returns the difference under the limit", () => {
    expect(remainingLinks(10, 4)).toBe(6);
  });

  it("returns 0 instead of negative when over the limit", () => {
    expect(remainingLinks(10, 12)).toBe(0);
  });

  it("returns null when the limit is null (unlimited)", () => {
    expect(remainingLinks(null, 4)).toBeNull();
  });
});
