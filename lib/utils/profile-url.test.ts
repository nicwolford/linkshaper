import { describe, expect, it } from "vitest";
import { buildProfileUrl } from "./profile-url";

describe("buildProfileUrl", () => {
  it("joins a site URL without a trailing slash to the username", () => {
    expect(buildProfileUrl("https://linkshaper.com", "nicwolford")).toBe(
      "https://linkshaper.com/nicwolford",
    );
  });

  it("strips a trailing slash from the site URL to avoid a double slash", () => {
    expect(buildProfileUrl("https://linkshaper.com/", "nicwolford")).toBe(
      "https://linkshaper.com/nicwolford",
    );
  });

  it("strips multiple trailing slashes", () => {
    expect(buildProfileUrl("https://linkshaper.com///", "nicwolford")).toBe(
      "https://linkshaper.com/nicwolford",
    );
  });

  it("works with a local dev URL", () => {
    expect(buildProfileUrl("http://localhost:3000", "nicwolford")).toBe(
      "http://localhost:3000/nicwolford",
    );
  });
});
