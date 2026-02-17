'use client';

import { useAudio } from '@/hooks/useAudio';

interface WreckTypeCardProps {
  type: string;
  label: string;
  count: number;
  icon: string;
  active: boolean;
  onClick: () => void;
}

export function WreckTypeCard({
  label,
  count,
  icon,
  active,
  onClick,
}: WreckTypeCardProps) {
  const { playClick, playHover } = useAudio();

  return (
    <button
      onClick={() => {
        playClick();
        onClick();
      }}
      onMouseEnter={playHover}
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
    </button>
  );
}
