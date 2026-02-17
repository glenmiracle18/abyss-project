'use client';

import type { ReactNode } from 'react';

interface HUDLayoutProps {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  bottom: ReactNode;
}

export function HUDLayout({ left, center, right, bottom }: HUDLayoutProps) {
  return (
    <div
      className="flex-1 overflow-hidden"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(280px, 1fr) 2fr minmax(280px, 1fr)',
        gridTemplateRows: '1fr auto',
        gap: '16px',
        padding: '16px',
      }}
    >
      {/* Left column */}
      <div className="flex flex-col gap-3 overflow-y-auto">
        {left}
      </div>

      {/* Center column — pointer events pass through to map */}
      <div className="flex flex-col items-center justify-center gap-3 pointer-events-none">
        {center}
      </div>

      {/* Right column */}
      <div className="flex flex-col gap-3 overflow-y-auto">
        {right}
      </div>

      {/* Bottom timeline — spans all 3 columns */}
      <div style={{ gridColumn: '1 / -1' }}>
        {bottom}
      </div>
    </div>
  );
}
