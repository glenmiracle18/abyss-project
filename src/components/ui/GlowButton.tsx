'use client';

import { type ReactNode } from 'react';
import { useAudio } from '@/hooks/useAudio';

interface GlowButtonProps {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export function GlowButton({
  children,
  active = false,
  onClick,
  className = '',
}: GlowButtonProps) {
  const { playClick, playHover } = useAudio();

  return (
    <button
      onClick={() => {
        playClick();
        onClick?.();
      }}
      onMouseEnter={playHover}
      className={`px-3 py-1 rounded-md uppercase transition-all duration-200 ${className}`}
      style={{
        fontSize: 'var(--text-xs)',
        letterSpacing: 'var(--tracking-title)',
        fontFamily: 'var(--font-mono)',
        background: active ? 'var(--color-panel-hover)' : 'transparent',
        border: `1px solid ${active ? 'var(--color-border-active)' : 'var(--color-border-glow)'}`,
        color: active ? 'var(--color-cyan)' : 'var(--color-text-muted)',
        boxShadow: active ? '0 0 12px #00e5ff22, inset 0 0 12px #00e5ff08' : 'none',
      }}
    >
      {children}
    </button>
  );
}
