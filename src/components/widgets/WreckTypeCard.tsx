'use client';

import { useAudio } from '@/hooks/useAudio';
import { useFilterStore } from '@/stores/filterStore';

interface WreckTypeCardProps {
  type: string;
  label: string;
  count: number;
  icon: string;
  active: boolean;
  total?: number;
  onClick: () => void;
}

export function WreckTypeCard({
  type,
  label,
  count,
  icon,
  active,
  total,
  onClick,
}: WreckTypeCardProps) {
  const { playClick, playHover } = useAudio();
  const setHoveredType = useFilterStore((s) => s.setHoveredType);

  const percentage = total && total > 0 ? Math.round((count / total) * 100) : null;

  return (
    <button
      onClick={() => {
        playClick();
        onClick();
      }}
      onMouseEnter={() => {
        playHover();
        setHoveredType(type);
      }}
      onMouseLeave={() => setHoveredType(null)}
      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-left"
      style={{
        background: active ? 'var(--color-panel-hover)' : 'transparent',
        border: `1px solid ${active ? 'var(--color-border-active)' : 'var(--color-border-glow)'}`,
        boxShadow: active ? 'inset 0 0 20px #00e5ff08, var(--glow-lg) #00e5ff11' : 'none',
      }}
    >
      <span style={{ fontSize: 'var(--text-lg)' }}>{icon}</span>
      <div className="flex-1">
        <span
          className="uppercase"
          style={{
            fontSize: 'var(--text-sm)',
            letterSpacing: 'var(--tracking-label)',
            color: active ? 'var(--color-cyan)' : 'var(--color-text-muted)',
          }}
        >
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span
          className="font-bold"
          style={{
            fontSize: 'var(--text-xl)',
            color: 'var(--color-text-bright)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {count.toLocaleString()}
        </span>
        {percentage !== null && (
          <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dim)' }}>
            ({percentage}%)
          </span>
        )}
      </div>
    </button>
  );
}
