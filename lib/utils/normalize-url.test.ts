import { describe, expect, it } from "vitest";
import { normalizeUrl } from "./normalize-url";

describe("normalizeUrl", () => {
  it("leaves an https:// URL unchanged", () => {
    expect(normalizeUrl("https://instagram.com/nicwolford")).toBe(
      "https://instagram.com/nicwolford",
    );
  });

  it("leaves an http:// URL unchanged", () => {
    expect(normalizeUrl("http://example.com")).toBe("http://example.com");
  });

  it("prepends https:// when no protocol is present", () => {
    expect(normalizeUrl("instagram.com/nicwolford")).toBe(
      "https://instagram.com/nicwolford",
    );
  });

  it("trims surrounding whitespace", () => {
    expect(normalizeUrl("  instagram.com/nicwolford  ")).toBe(
      "https://instagram.com/nicwolford",
    );
  });

  it("is case-insensitive when detecting an existing protocol", () => {
    expect(normalizeUrl("HTTPS://example.com")).toBe("HTTPS://example.com");
  });
});
