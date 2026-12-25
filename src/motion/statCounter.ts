export const COUNT_DURATION_MS = 1050;

export function statRange(value: string, isYear: boolean) {
  // Leave unverified, decorated and non-numeric values exactly as supplied.
  if (!/^[1-9]\d*$/.test(value)) return null;
  const end = Number(value);
  if (!Number.isSafeInteger(end)) return null;
  const start = isYear ? Math.floor(end / 100) * 100 : 0;
  return start < end ? { start, end } : null;
}

export function statAtTime(start: number, end: number, elapsedMs: number) {
  const progress = Math.min(1, Math.max(0, elapsedMs / COUNT_DURATION_MS));
  return Math.round(start + (end - start) * progress);
}
