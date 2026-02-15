/**
 * useSessionTimer - Live session duration (mm:ss)
 * Uses useRef to avoid reset on re-render, cleans up on unmount
 */

import { useEffect, useRef, useState } from 'react';

export function useSessionTimer(startTime: number) {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const tick = () => {
      const ms = Date.now() - startTime;
      setElapsed(Math.floor(ms / 1000));
    };

    tick();
    intervalRef.current = setInterval(tick, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [startTime]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return { elapsed, formatted };
}
