import { describe, expect, it } from "vitest";
import { detectPlatform } from "./detect-platform";

describe("detectPlatform", () => {
  it("detects instagram", () => {
    expect(detectPlatform("https://www.instagram.com/nicwolford")).toBe("instagram");
  });

  it("detects x.com", () => {
    expect(detectPlatform("https://x.com/nicwolford")).toBe("x");
  });

  it("detects legacy twitter.com as x", () => {
    expect(detectPlatform("https://twitter.com/nicwolford")).toBe("x");
  });

  it("detects youtube.com", () => {
    expect(detectPlatform("https://www.youtube.com/@nicwolford")).toBe("youtube");
  });

  it("detects youtu.be short links", () => {
    expect(detectPlatform("https://youtu.be/dQw4w9WgXcQ")).toBe("youtube");
  });

  it("detects tiktok", () => {
    expect(detectPlatform("https://www.tiktok.com/@nicwolford")).toBe("tiktok");
  });

  it("detects linkedin", () => {
    expect(detectPlatform("https://www.linkedin.com/in/nicwolford")).toBe("linkedin");
  });

  it("detects github", () => {
    expect(detectPlatform("https://github.com/nicwolford")).toBe("github");
  });

  it("falls back to generic for unrecognized domains", () => {
    expect(detectPlatform("https://example.com/nicwolford")).toBe("generic");
  });

  it("handles URLs missing a protocol", () => {
    expect(detectPlatform("instagram.com/nicwolford")).toBe("instagram");
  });

  it("falls back to generic for malformed URLs instead of throwing", () => {
    expect(detectPlatform("not a url!!")).toBe("generic");
  });

  it("falls back to generic for an empty string", () => {
    expect(detectPlatform("")).toBe("generic");
  });
});
