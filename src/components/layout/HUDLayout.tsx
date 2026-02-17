'use client';

import type { ReactNode } from 'react';

interface HUDLayoutProps {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
}

export function HUDLayout({ left, center, right }: HUDLayoutProps) {
  return (
    <div
      className="flex-1"
      style={{
        overflow: 'visible',
        display: 'grid',
        gridTemplateColumns: 'minmax(280px, 1fr) 2fr minmax(280px, 1fr)',
        gridTemplateRows: '1fr',
        gap: 16,
        padding: 16,
        paddingBottom: 80,
      }}
    >
      <div className="flex flex-col gap-4 overflow-y-auto pointer-events-auto" style={{ touchAction: 'pan-y' }}>
        {left}
      </div>

      <div className="flex flex-col items-center justify-end gap-4">
        {center}
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto pointer-events-auto" style={{ touchAction: 'pan-y' }}>
        {right}
      </div>
    </div>
  );
}
