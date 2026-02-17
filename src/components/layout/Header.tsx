'use client';

import { useEffect, useState } from 'react';
import { GlowButton } from '@/components/ui/GlowButton';
import { SearchOverlay } from '@/components/ui/SearchOverlay';
import { useUIStore } from '@/stores/uiStore';
import { useAudioStore } from '@/stores/audioStore';
import { useAudio } from '@/hooks/useAudio';
import { useFilters } from '@/hooks/useFilters';
import { formatUTCTime } from '@/lib/utils/format';

const SCAN_LABELS: Record<string, string> = {
  idle: 'START SCAN',
  sweeping: 'SCANNING...',
  discovering: 'SCANNING...',
  complete: 'SCAN COMPLETE',
};

export function Header() {
  const [time, setTime] = useState('00:00:00');
  const scanPhase = useUIStore((s) => s.scanPhase);
  const isScanActive = useUIStore((s) => s.isScanActive);
  const toggleScan = useUIStore((s) => s.toggleScan);
  const isPaused = useUIStore((s) => s.isPaused);
  const togglePause = useUIStore((s) => s.togglePause);
  const audioEnabled = useAudioStore((s) => s.enabled);
  const toggleAudio = useAudioStore((s) => s.toggleAudio);
  const { playAlert, playClick } = useAudio();
  const { hasActiveFilters } = useFilters();

  // Spacebar to toggle pause
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [togglePause]);

  useEffect(() => {
    const update = () => setTime(formatUTCTime(new Date()));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const buttonLabel = scanPhase === 'idle'
    ? SCAN_LABELS.idle
    : isScanActive
      ? (SCAN_LABELS[scanPhase] ?? 'CANCEL SCAN')
      : 'START SCAN';

  return (
    <header
      className="flex items-center justify-between px-4 py-2 border-b pointer-events-auto"
      style={{
        borderColor: 'var(--color-border-glow)',
        background: 'linear-gradient(to right, #05111a, #081820, #05111a)',
      }}
    >
      {/* Left: Logo */}
      <div className="flex items-center gap-3">
        <h1
          className="uppercase font-bold tracking-[6px]"
          style={{
            fontSize: 'var(--text-3xl)',
            color: 'var(--color-cyan)',
            animation: 'logo-glow 4s ease infinite',
          }}
        >
          ABYSS
        </h1>
        <span
          className="uppercase"
          style={{
            fontSize: 'var(--text-2xs)',
            letterSpacing: 'var(--tracking-title)',
            color: 'var(--color-text-dim)',
          }}
        >
          Global Wreckage Intelligence
        </span>
      </div>

      {/* Right: Status, Clock, Controls */}
      <div className="flex items-center gap-4">
        <SearchOverlay />

        {hasActiveFilters && (
          <span
            className="uppercase px-2 py-0.5 rounded"
            style={{
              fontSize: 'var(--text-2xs)',
              letterSpacing: 'var(--tracking-label)',
              color: 'var(--color-status-warn)',
              border: '1px solid var(--color-status-warn)',
              background: '#ffaa0010',
            }}
          >
            Filtered
          </span>
        )}

        <button
          onClick={() => { playClick(); togglePause(); }}
          className="uppercase transition-colors"
          style={{
            fontSize: 'var(--text-2xs)',
            letterSpacing: 'var(--tracking-label)',
            color: isPaused ? 'var(--color-status-warn)' : 'var(--color-text-dim)',
          }}
          title="Pause globe rotation (Space)"
        >
          {isPaused ? 'PAUSED' : 'LIVE'}
        </button>

        <button
          onClick={toggleAudio}
          className="uppercase transition-colors"
          style={{
            fontSize: 'var(--text-2xs)',
            letterSpacing: 'var(--tracking-label)',
            color: audioEnabled ? 'var(--color-status-ok)' : 'var(--color-text-dim)',
          }}
        >
          {audioEnabled ? 'SND ON' : 'SND OFF'}
        </button>

        <div className="flex items-center gap-1.5">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: 'var(--color-status-ok)',
              boxShadow: 'var(--glow-md) var(--color-status-ok)',
              animation: 'blink-dot 2s ease infinite',
            }}
          />
          <span
            className="uppercase"
            style={{
              fontSize: 'var(--text-xs)',
              letterSpacing: 'var(--tracking-label)',
              color: 'var(--color-status-ok)',
            }}
          >
            Online
          </span>
        </div>

        <span
          className="font-bold tracking-wider"
          style={{
            fontSize: 'var(--text-lg)',
            color: 'var(--color-text-bright)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {time}
        </span>

        <GlowButton
          active={isScanActive}
          onClick={() => {
            playAlert();
            toggleScan();
          }}
        >
          {buttonLabel}
        </GlowButton>
      </div>
    </header>
  );
}
