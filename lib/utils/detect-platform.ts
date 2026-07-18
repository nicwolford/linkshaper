export type Platform =
  | "instagram"
  | "x"
  | "youtube"
  | "tiktok"
  | "linkedin"
  | "github"
  | "generic";

const PLATFORM_HOSTS: Array<[Platform, RegExp]> = [
  ["instagram", /^instagram\.com$/],
  ["x", /^(x\.com|twitter\.com)$/],
  ["youtube", /^(youtube\.com|youtu\.be)$/],
  ["tiktok", /^tiktok\.com$/],
  ["linkedin", /^linkedin\.com$/],
  ["github", /^github\.com$/],
];

function extractHostname(url: string): string | null {
  for (const candidate of [url, `https://${url}`]) {
    try {
      return new URL(candidate).hostname.toLowerCase().replace(/^www\./, "");
    } catch {
      continue;
    }
  }
  return null;
}

export function detectPlatform(url: string): Platform {
  const hostname = extractHostname(url);
  if (!hostname) return "generic";

  for (const [platform, pattern] of PLATFORM_HOSTS) {
    if (pattern.test(hostname)) return platform;
  }

  return "generic";
}
