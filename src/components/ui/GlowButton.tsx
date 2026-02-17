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
      className={`
        px-3 py-1 rounded-md uppercase tracking-[2px] transition-all duration-200
        ${className}
      `}
      style={{
        fontSize: '8px',
        fontFamily: 'var(--font-mono)',
        background: active ? '#00e5ff15' : 'transparent',
        border: `1px solid ${active ? '#00e5ff55' : '#00e5ff22'}`,
        color: active ? '#00e5ff' : '#7a9a9a',
        boxShadow: active ? '0 0 12px #00e5ff22, inset 0 0 12px #00e5ff08' : 'none',
      }}
    >
      {children}
    </button>
  );
}
