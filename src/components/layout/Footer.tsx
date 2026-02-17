'use client';

import { useEffect, useState } from 'react';

export function Footer() {
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setUptime((u) => u + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const hh = Math.floor(uptime / 3600).toString().padStart(2, '0');
  const mm = Math.floor((uptime % 3600) / 60).toString().padStart(2, '0');
  const ss = (uptime % 60).toString().padStart(2, '0');

  return (
    <footer
      className="flex items-center justify-between px-4 py-1.5 border-t"
      style={{
        borderColor: '#00e5ff08',
        background: '#05111a',
      }}
    >
      <div className="flex items-center gap-4">
        <span style={{ fontSize: '7px', color: '#1a3a44' }}>
          DATA:{' '}
          <span style={{ color: '#44ff88' }}>LIVE</span> /{' '}
          <span style={{ color: '#4a6670' }}>SAT</span> /{' '}
          <span style={{ color: '#44ff88' }}>AIS</span>
        </span>
        <span style={{ fontSize: '7px', color: '#1a3a44' }}>
          FEEDS: <span style={{ color: '#44ff88' }}>3/3</span>
        </span>
      </div>

      <div className="flex items-center gap-6">
        <span style={{ fontSize: '7px', color: '#1a3a44' }}>
          SESSION: <span style={{ color: '#4a6670' }}>{hh}:{mm}:{ss}</span>
        </span>
        <span style={{ fontSize: '7px', color: '#1a3a44' }}>
          LATENCY: <span style={{ color: '#44ff88' }}>12ms</span>
        </span>
        <span style={{ fontSize: '7px', color: '#1a3a44' }}>v1.0.0</span>
      </div>
    </footer>
  );
}
