import { describe, expect, it } from "vitest";
import { isReservedUsername, isValidUsernameFormat, validateUsername } from "./username";

describe("isValidUsernameFormat", () => {
  it("accepts a typical lowercase username", () => {
    expect(isValidUsernameFormat("nic_wolford")).toBe(true);
  });

  it("accepts hyphens and digits", () => {
    expect(isValidUsernameFormat("nic-123")).toBe(true);
  });

  it("rejects usernames shorter than 3 chars", () => {
    expect(isValidUsernameFormat("ab")).toBe(false);
  });

  it("rejects usernames longer than 30 chars", () => {
    expect(isValidUsernameFormat("a".repeat(31))).toBe(false);
  });

  it("accepts exactly 30 chars", () => {
    expect(isValidUsernameFormat("a".repeat(30))).toBe(true);
  });

  it("rejects uppercase letters", () => {
    expect(isValidUsernameFormat("Nicholas")).toBe(false);
  });

  it("rejects spaces and symbols", () => {
    expect(isValidUsernameFormat("nic wolford!")).toBe(false);
  });

  it("rejects empty string", () => {
    expect(isValidUsernameFormat("")).toBe(false);
  });
});

describe("isReservedUsername", () => {
  it("flags reserved words", () => {
    expect(isReservedUsername("admin")).toBe(true);
    expect(isReservedUsername("dashboard")).toBe(true);
  });

  it("is case-insensitive", () => {
    expect(isReservedUsername("Admin")).toBe(true);
  });

  it("allows non-reserved words", () => {
    expect(isReservedUsername("nicwolford")).toBe(false);
  });
});

describe("validateUsername", () => {
  it("returns null for a valid, non-reserved username", () => {
    expect(validateUsername("nicwolford")).toBeNull();
  });

  it("returns invalid_format for malformed usernames", () => {
    expect(validateUsername("ab")).toBe("invalid_format");
  });

  it("returns reserved for reserved words even if format is valid", () => {
    expect(validateUsername("settings")).toBe("reserved");
  });
});
