'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/stores/uiStore';
import { useAudio } from '@/hooks/useAudio';

const BOOT_LINES = [
  { text: 'ABYSS v1.0.0 — Maritime Intelligence System', delay: 0 },
  { text: 'Initializing subsystems...', delay: 300 },
  { text: '  [OK] Spatial database connected', delay: 600 },
  { text: '  [OK] AIS stream online', delay: 850 },
  { text: '  [OK] 87,432 wreck records loaded', delay: 1100 },
  { text: '  [OK] Environmental hazard layer active', delay: 1350 },
  { text: '  [OK] Sonar detection module ready', delay: 1550 },
  { text: 'All systems nominal. Launching interface...', delay: 1900 },
];

const TOTAL_BOOT_TIME = 2800;

export function BootSequence({ children }: { children: React.ReactNode }) {
  const isBooted = useUIStore((s) => s.isBooted);
  const setBoot = useUIStore((s) => s.setBoot);
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [fadeOut, setFadeOut] = useState(false);
  const { playClick } = useAudio();
  const bootedRef = useRef(false);

  useEffect(() => {
    if (isBooted || bootedRef.current) return;
    bootedRef.current = true;

    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => {
        setVisibleLines(i + 1);
        playClick();
      }, line.delay);
    });

    setTimeout(() => setFadeOut(true), TOTAL_BOOT_TIME);
    setTimeout(() => setBoot(true), TOTAL_BOOT_TIME + 600);
  }, [isBooted, setBoot, playClick]);

  if (isBooted) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Dashboard hidden behind boot screen */}
      <div style={{ visibility: 'hidden', position: 'fixed', inset: 0 }}>
        {children}
      </div>

      {/* Boot overlay */}
      <AnimatePresence>
        {!fadeOut ? (
          <motion.div
            key="boot"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center"
            style={{ background: '#020a0e' }}
          >
            {/* ABYSS logo */}
            <motion.h1
              initial={{ opacity: 0, letterSpacing: '20px' }}
              animate={{ opacity: 1, letterSpacing: '12px' }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="font-bold uppercase mb-8"
              style={{
                fontSize: '48px',
                color: '#00e5ff',
                textShadow: '0 0 30px #00e5ff44, 0 0 60px #00e5ff22',
              }}
            >
              ABYSS
            </motion.h1>

            {/* Terminal output */}
            <div
              className="w-[480px] max-w-[90vw] font-mono"
              style={{ fontSize: '11px' }}
            >
              {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    color: line.text.includes('[OK]') ? '#44ff88' : '#4a6670',
                    marginBottom: 4,
                  }}
                >
                  {line.text}
                </motion.div>
              ))}

              {/* Blinking cursor */}
              {visibleLines < BOOT_LINES.length && (
                <span
                  style={{
                    color: '#00e5ff',
                    animation: 'blink-dot 0.8s step-end infinite',
                  }}
                >
                  _
                </span>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
