import { useEffect, useState } from 'react';

const fmt = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Manila',
});

/** Lawrence's local time (GMT+8). Updates on the minute: never per frame. */
export function useLocalTime() {
  const [time, setTime] = useState(() => fmt.format(new Date()));
  useEffect(() => {
    let interval: number | undefined;
    const sync = () => setTime(fmt.format(new Date()));
    const msToNextMinute = 60_000 - (Date.now() % 60_000);
    const timeout = window.setTimeout(() => {
      sync();
      interval = window.setInterval(sync, 60_000);
    }, msToNextMinute);
    return () => {
      window.clearTimeout(timeout);
      if (interval) window.clearInterval(interval);
    };
  }, []);
  return time;
}
