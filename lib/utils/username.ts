const USERNAME_PATTERN = /^[a-z0-9_-]{3,30}$/;

export const RESERVED_USERNAMES = [
  "admin", "api", "login", "logout", "signup", "dashboard", "settings",
  "pricing", "about", "contact", "terms", "privacy", "help", "support",
  "blog", "app", "www", "auth", "callback", "static", "public", "assets",
  "root", "superuser", "test", "null", "undefined",
];

export function isValidUsernameFormat(username: string): boolean {
  return USERNAME_PATTERN.test(username);
}

export function isReservedUsername(username: string): boolean {
  return RESERVED_USERNAMES.includes(username.toLowerCase());
}

export type UsernameValidationError = "invalid_format" | "reserved";

export function validateUsername(username: string): UsernameValidationError | null {
  if (!isValidUsernameFormat(username)) return "invalid_format";
  if (isReservedUsername(username)) return "reserved";
  return null;
}
