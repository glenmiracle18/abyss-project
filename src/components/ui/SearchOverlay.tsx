'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearch, type SearchResult } from '@/hooks/useSearch';
import { useAudio } from '@/hooks/useAudio';
import { useMapStore } from '@/stores/mapStore';

export function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const { query, setQuery, results, isLoading } = useSearch();
  const { playClick, playHover } = useAudio();
  const setFlyToTarget = useMapStore((s) => s.setFlyToTarget);
  const selectWreck = useMapStore((s) => s.selectWreck);
  const setPinnedWreck = useMapStore((s) => s.setPinnedWreck);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && !open && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        playClick();
        setOpen(true);
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
        setQuery('');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, playClick, setQuery]);

  return (
    <>
      <button
        onClick={() => { playClick(); setOpen(true); }}
        onMouseEnter={playHover}
        className="flex items-center gap-1.5 px-2 py-1 rounded border transition-colors"
        style={{
          borderColor: 'var(--color-border-glow)',
          background: 'var(--color-cyan-ghost)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-dim)',
        }}
      >
        <span style={{ fontSize: 'var(--text-base)' }}>/</span>
        <span className="uppercase" style={{ letterSpacing: 'var(--tracking-label)' }}>Search</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ background: '#020a0e88' }}
              onClick={() => { setOpen(false); setQuery(''); }}
            />

            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed top-12 left-1/2 -translate-x-1/2 z-50 w-[500px] max-w-[90vw]"
            >
              <div className="widget-panel scan-lines corner-accents" style={{ padding: '14px 16px' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span style={{ fontSize: 'var(--text-base)', color: 'var(--color-cyan)' }}>&#9655;</span>
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search wrecks, locations, vessels..."
                    className="flex-1 bg-transparent outline-none"
                    style={{
                      fontSize: 'var(--text-lg)',
                      color: 'var(--color-text-bright)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  />
                  {isLoading && (
                    <span className="animate-pulse uppercase" style={{ fontSize: 'var(--text-xs)', letterSpacing: 'var(--tracking-label)', color: 'var(--color-cyan)' }}>
                      Searching...
                    </span>
                  )}
                  <button onClick={() => { setOpen(false); setQuery(''); }} style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-dim)' }}>
                    ESC
                  </button>
                </div>

                {results.length > 0 && (
                  <div className="border-t pt-2 flex flex-col gap-1" style={{ borderColor: 'var(--color-border-glow)' }}>
                    {results.slice(0, 8).map((wreck) => (
                      <button
                        key={wreck.id}
                        onClick={() => {
                          playClick();
                          setPinnedWreck(wreck.id);
                          setFlyToTarget({ lng: wreck.longitude, lat: wreck.latitude, zoom: 6, cinematic: true });
                          selectWreck(wreck.id);
                          setOpen(false);
                          setQuery('');
                        }}
                        onMouseEnter={playHover}
                        className="flex items-center justify-between px-2 py-1.5 rounded text-left transition-colors hover:bg-[#00e5ff08]"
                        style={{ fontSize: 'var(--text-base)' }}
                      >
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span style={{ color: 'var(--color-text-bright)' }}>
                              {wreck.name ?? 'Unknown Wreck'}
                            </span>
                            {wreck.hasRoute && (
                              <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-cyan-dim)' }} title="Has voyage route">
                                &#8594;
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--color-text-dim)' }}>
                            {wreck.depthMeters != null ? `${wreck.depthMeters.toLocaleString()}m` : '—'}
                            {' \u00b7 '}
                            {wreck.nationality ?? '—'}
                            {' \u00b7 '}
                            {wreck.cause ?? '—'}
                          </span>
                        </div>
                        <span className="shrink-0 ml-2" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-dim)' }}>
                          {wreck.yearSunk ?? '—'} · {wreck.vesselType ?? 'unknown'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {query.length >= 2 && !isLoading && results.length === 0 && (
                  <div className="border-t pt-2 text-center" style={{ borderColor: 'var(--color-border-glow)' }}>
                    <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-dim)' }}>
                      No wrecks found for &quot;{query}&quot;
                    </span>
                  </div>
                )}

                {query.length < 2 && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-ghost)' }}>
                    Type at least 2 characters to search
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
