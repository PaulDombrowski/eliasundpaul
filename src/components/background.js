import { useEffect, useState } from 'react';
import Snowfall from 'react-snowfall';

// The same canvas snowfall used by the earlier Christmas website.
export default function SnowEffect() {
  const [enabled, setEnabled] = useState(() => !document.hidden && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(!document.hidden && !reduced?.matches);
    reduced?.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      reduced?.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return <div className="archive-snow" aria-hidden="true">{enabled && <Snowfall color="#fffaf3" snowflakeCount={150} wind={[1.5, 3.5]} speed={[0.6, 1.4]}/>}</div>;
}
