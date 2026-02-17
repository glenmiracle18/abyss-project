'use client';

import { useEffect, useState } from 'react';

export function Footer() {
  const [uptime, setUptime] = useState(0);
  const [latency, setLatency] = useState(12);

  useEffect(() => {
    const interval = setInterval(() => setUptime((u) => u + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(Math.round(8 + Math.random() * 20));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const hh = Math.floor(uptime / 3600).toString().padStart(2, '0');
  const mm = Math.floor((uptime % 3600) / 60).toString().padStart(2, '0');
  const ss = (uptime % 60).toString().padStart(2, '0');

  const latencyColor = latency > 20 ? 'var(--color-status-warn)' : 'var(--color-status-ok)';

  return (
    <footer
      className="flex items-center justify-between px-4 py-1.5 border-t pointer-events-auto"
      style={{
        borderColor: 'var(--color-border-glow)',
        background: '#05111a',
      }}
    >
      <div className="flex items-center gap-4">
        <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dead)' }}>
          DATA:{' '}
          <span style={{ color: 'var(--color-status-ok)' }}>LIVE</span> /{' '}
          <span style={{ color: 'var(--color-text-dim)' }}>SAT</span> /{' '}
          <span style={{ color: 'var(--color-status-ok)' }}>AIS</span>
        </span>
        <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dead)' }}>
          FEEDS: <span style={{ color: 'var(--color-status-ok)' }}>3/3</span>
        </span>
      </div>

      <div className="flex items-center gap-6">
        <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dead)' }}>
          SESSION: <span style={{ color: 'var(--color-text-dim)' }}>{hh}:{mm}:{ss}</span>
        </span>
        <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dead)' }}>
          LATENCY: <span style={{ color: latencyColor }}>{latency}ms</span>
        </span>
        <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dead)' }}>v1.0.0</span>
      </div>
    </footer>
  );
}
