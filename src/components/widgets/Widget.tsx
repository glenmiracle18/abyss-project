'use client';

import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useStaggeredEntrance } from '@/hooks/useStaggeredEntrance';

interface WidgetProps {
  title: string;
  delay?: number;
  className?: string;
  refreshing?: boolean;
  children: ReactNode;
}

export function Widget({ title, delay = 0, className = '', refreshing = false, children }: WidgetProps) {
  const visible = useStaggeredEntrance(delay);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={
        visible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 15, scale: 0.95 }
      }
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`widget-panel scan-lines corner-accents corner-accents-bottom ${className}`}
    >
      {/* Title bar */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-1 h-1 rounded-full shrink-0"
          style={{
            background: 'var(--color-cyan)',
            boxShadow: 'var(--glow-md) var(--color-cyan)',
          }}
        />
        <span
          className="uppercase"
          style={{
            fontSize: 'var(--text-sm)',
            letterSpacing: 'var(--tracking-wide)',
            color: 'var(--color-cyan)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {title}
        </span>
        {refreshing && (
          <div
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{
              background: 'var(--color-status-ok)',
              boxShadow: 'var(--glow-sm) var(--color-status-ok)',
              animation: 'blink-dot 2s ease infinite',
            }}
          />
        )}
        <div
          className="flex-1 h-px"
          style={{
            background: 'linear-gradient(to right, var(--color-border-accent), transparent)',
          }}
        />
      </div>

      {/* Content */}
      {children}
    </motion.div>
  );
}
