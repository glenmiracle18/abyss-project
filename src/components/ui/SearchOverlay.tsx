'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearch } from '@/hooks/useSearch';
import { useAudio } from '@/hooks/useAudio';

export function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const { query, setQuery, results, isLoading } = useSearch();
  const { playClick, playHover } = useAudio();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Keyboard shortcut: / to open search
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
      {/* Search trigger */}
      <button
        onClick={() => {
          playClick();
          setOpen(true);
        }}
        onMouseEnter={playHover}
        className="flex items-center gap-1.5 px-2 py-1 rounded border transition-colors"
        style={{
          borderColor: '#00e5ff15',
          background: '#00e5ff06',
          fontSize: '8px',
          color: '#4a6670',
        }}
      >
        <span style={{ fontSize: '10px' }}>/</span>
        <span className="uppercase tracking-wider">Search</span>
      </button>

      {/* Overlay */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ background: '#020a0e88' }}
              onClick={() => {
                setOpen(false);
                setQuery('');
              }}
            />

            {/* Search panel */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed top-12 left-1/2 -translate-x-1/2 z-50 w-[500px] max-w-[90vw]"
            >
              <div
                className="widget-panel scan-lines corner-accents"
                style={{ padding: '12px 16px' }}
              >
                {/* Input */}
                <div className="flex items-center gap-2 mb-2">
                  <span style={{ fontSize: '10px', color: '#00e5ff' }}>&#9655;</span>
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search wrecks, locations, vessels..."
                    className="flex-1 bg-transparent outline-none"
                    style={{
                      fontSize: '12px',
                      color: '#e0f0f0',
                      fontFamily: 'var(--font-mono)',
                    }}
                  />
                  {isLoading && (
                    <span
                      className="animate-pulse"
                      style={{ fontSize: '8px', color: '#00e5ff' }}
                    >
                      SEARCHING...
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setOpen(false);
                      setQuery('');
                    }}
                    style={{ fontSize: '8px', color: '#4a6670' }}
                  >
                    ESC
                  </button>
                </div>

                {/* Results */}
                {results.length > 0 && (
                  <div
                    className="border-t pt-2 flex flex-col gap-1"
                    style={{ borderColor: '#00e5ff12' }}
                  >
                    {results.slice(0, 8).map((wreck) => (
                      <button
                        key={wreck.id}
                        onClick={() => {
                          playClick();
                          setOpen(false);
                          setQuery('');
                        }}
                        onMouseEnter={playHover}
                        className="flex items-center justify-between px-2 py-1.5 rounded text-left transition-colors hover:bg-[#00e5ff08]"
                      >
                        <span style={{ fontSize: '10px', color: '#e0f0f0' }}>
                          {wreck.name ?? 'Unknown Wreck'}
                        </span>
                        <span style={{ fontSize: '8px', color: '#4a6670' }}>
                          {wreck.yearSunk ?? '—'} · {wreck.vesselType ?? 'unknown'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Empty state */}
                {query.length >= 2 && !isLoading && results.length === 0 && (
                  <div
                    className="border-t pt-2 text-center"
                    style={{ borderColor: '#00e5ff12' }}
                  >
                    <span style={{ fontSize: '9px', color: '#4a6670' }}>
                      No wrecks found for &quot;{query}&quot;
                    </span>
                  </div>
                )}

                {/* Hint */}
                {query.length < 2 && (
                  <div style={{ fontSize: '8px', color: '#2a4a55' }}>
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
