export function canAddLink(linkLimit: number | null, currentCount: number): boolean {
  if (linkLimit === null) return true;
  return currentCount < linkLimit;
}

export function remainingLinks(linkLimit: number | null, currentCount: number): number | null {
  if (linkLimit === null) return null;
  return Math.max(0, linkLimit - currentCount);
}
