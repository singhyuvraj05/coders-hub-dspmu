import { useEffect, useState } from 'react';
import { getCountdownState, type CountdownState } from '@/utils/countdown';

export function useCountdown(dateISO: string | null | undefined): CountdownState {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const state = getCountdownState(dateISO, nowMs);
  const isActive = state.status === 'active';

  useEffect(() => {
    if (!isActive || !dateISO) return;

    const timerId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isActive, dateISO]);

  return state;
}
