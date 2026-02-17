'use client';

import { useEffect, useState } from 'react';
import { GlowButton } from '@/components/ui/GlowButton';
import { useUIStore } from '@/stores/uiStore';
import { useAudioStore } from '@/stores/audioStore';
import { useAudio } from '@/hooks/useAudio';
import { formatUTCTime } from '@/lib/utils/format';
import { SearchOverlay } from '@/components/ui/SearchOverlay';

export function Header() {
  const [time, setTime] = useState('00:00:00');
  const isScanActive = useUIStore((s) => s.isScanActive);
  const toggleScan = useUIStore((s) => s.toggleScan);
  const audioEnabled = useAudioStore((s) => s.enabled);
  const toggleAudio = useAudioStore((s) => s.toggleAudio);
  const { playAlert } = useAudio();

  useEffect(() => {
    const update = () => setTime(formatUTCTime(new Date()));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header
      className="flex items-center justify-between px-4 py-2 border-b"
      style={{
        borderColor: '#00e5ff12',
        background: 'linear-gradient(to right, #05111a, #081820, #05111a)',
      }}
    >
      {/* Left: Logo */}
      <div className="flex items-center gap-3">
        <h1
          className="uppercase font-bold tracking-[6px]"
          style={{
            fontSize: '20px',
            color: '#00e5ff',
            animation: 'logo-glow 4s ease infinite',
          }}
        >
          ABYSS
        </h1>
        <span
          className="uppercase tracking-[2px]"
          style={{ fontSize: '7px', color: '#4a6670' }}
        >
          Global Wreckage Intelligence
        </span>
      </div>

      {/* Right: Status, Clock, Controls */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <SearchOverlay />

        {/* Audio toggle */}
        <button
          onClick={toggleAudio}
          className="uppercase tracking-[1.5px] transition-colors"
          style={{
            fontSize: '7px',
            color: audioEnabled ? '#44ff88' : '#4a6670',
          }}
        >
          {audioEnabled ? 'SND ON' : 'SND OFF'}
        </button>

        {/* System status */}
        <div className="flex items-center gap-1.5">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: '#44ff88',
              boxShadow: '0 0 6px #44ff88',
              animation: 'blink-dot 1s ease infinite',
            }}
          />
          <span
            className="uppercase tracking-[1.5px]"
            style={{ fontSize: '8px', color: '#44ff88' }}
          >
            Online
          </span>
        </div>

        {/* UTC Clock */}
        <span
          className="font-bold tracking-wider"
          style={{
            fontSize: '12px',
            color: '#e0f0f0',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {time}
        </span>

        {/* Scan button */}
        <GlowButton
          active={isScanActive}
          onClick={() => {
            playAlert();
            toggleScan();
          }}
        >
          {isScanActive ? 'SCANNING...' : 'START SCAN'}
        </GlowButton>
      </div>
    </header>
  );
}
