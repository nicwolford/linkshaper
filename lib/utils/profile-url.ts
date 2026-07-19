export function buildProfileUrl(siteUrl: string, username: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/${username}`;
}
