export type CountdownStatus = 'active' | 'pending' | 'invalid' | 'expired';

export interface CountdownState {
  status: CountdownStatus;
  days: string | null;
  hours: string | null;
  minutes: string | null;
  seconds: string | null;
}

const pad2 = (value: number): string => String(value).padStart(2, '0');

/**
 * Computes remaining time to an ISO-8601 timestamp (including explicit timezone offsets).
 * Returns honest non-active states for null, invalid, or expired dates.
 */
export function getCountdownState(
  dateISO: string | null | undefined,
  nowMs: number = Date.now()
): CountdownState {
  if (!dateISO || dateISO.trim().length === 0) {
    return {
      status: 'pending',
      days: null,
      hours: null,
      minutes: null,
      seconds: null,
    };
  }

  const targetMs = Date.parse(dateISO);
  if (Number.isNaN(targetMs)) {
    return {
      status: 'invalid',
      days: null,
      hours: null,
      minutes: null,
      seconds: null,
    };
  }

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return {
      status: 'expired',
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    status: 'active',
    days: pad2(days),
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
  };
}
