'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWreckDetail } from '@/hooks/useWrecks';
import { useMapStore } from '@/stores/mapStore';
import { useAudio } from '@/hooks/useAudio';
import { formatDepth, formatCurrency, formatYear } from '@/lib/utils/format';

export function WreckDetailPanel() {
  const selectedId = useMapStore((s) => s.selectedWreckId);
  const setSelected = useMapStore((s) => s.selectWreck);
  const { data: wreck, isLoading } = useWreckDetail(selectedId);
  const { playClick } = useAudio();
  const [imgError, setImgError] = useState(false);

  // Reset image error state when wreck changes
  const wreckId = wreck?.id;
  useEffect(() => { setImgError(false); }, [wreckId]);

  return (
    <AnimatePresence>
      {selectedId && (
        <motion.div
          key="detail"
          initial={{ opacity: 0, x: 340 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 340 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-14 right-4 bottom-14 z-30 pointer-events-auto"
          style={{ width: 380 }}
        >
          <div
            className="widget-panel scan-lines corner-accents corner-accents-bottom h-full overflow-y-auto"
            style={{ padding: 0 }}
          >
            {/* Close button */}
            <button
              onClick={() => {
                playClick();
                setSelected(null);
                setImgError(false);
              }}
              className="absolute top-3 right-3 z-20 uppercase tracking-wider transition-colors hover:text-[#00e5ff] px-2 py-1 rounded"
              style={{
                fontSize: 11,
                color: '#7a9a9a',
                background: '#05111acc',
                backdropFilter: 'blur(8px)',
                border: '1px solid #00e5ff22',
              }}
            >
              CLOSE [X]
            </button>

            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <span
                  className="animate-pulse uppercase tracking-widest"
                  style={{ fontSize: 13, color: '#00e5ff' }}
                >
                  Loading Intel...
                </span>
              </div>
            ) : wreck ? (
              <div className="flex flex-col">
                {/* Hero Image */}
                {wreck.imageUrl && !imgError && (
                  <div className="relative" style={{ height: 180, overflow: 'hidden' }}>
                    <img
                      key={wreckId}
                      src={wreck.imageUrl}
                      alt={wreck.name ?? 'Wreck'}
                      className="w-full h-full object-cover"
                      style={{ opacity: 0.85 }}
                      onError={() => setImgError(true)}
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(to top, #05111a 0%, transparent 50%)',
                      }}
                    />
                  </div>
                )}

                <div className="flex flex-col gap-5 p-5">
                  {/* Header */}
                  <div>
                    <h2
                      className="font-bold uppercase"
                      style={{
                        fontSize: 18,
                        color: '#e0f0f0',
                        letterSpacing: '1.5px',
                        lineHeight: 1.3,
                      }}
                    >
                      {wreck.name ?? 'Unknown Vessel'}
                    </h2>
                    <div
                      className="flex items-center gap-3 mt-2 flex-wrap"
                      style={{ fontSize: 12, color: '#7a9a9a' }}
                    >
                      {wreck.nationality && <span>{wreck.nationality}</span>}
                      {wreck.vesselType && (
                        <span className="uppercase" style={{ color: '#00e5ff' }}>{wreck.vesselType}</span>
                      )}
                      {wreck.yearSunk && (
                        <span style={{ color: '#e0f0f0' }}>{formatYear(wreck.yearSunk)}</span>
                      )}
                    </div>
                    {wreck.story?.historicalEra && (
                      <span
                        className="inline-block mt-2 uppercase px-2 py-0.5 rounded"
                        style={{
                          fontSize: 10,
                          letterSpacing: '1px',
                          color: '#00e5ff',
                          border: '1px solid #00e5ff33',
                          background: '#00e5ff08',
                        }}
                      >
                        {wreck.story.historicalEra}
                      </span>
                    )}
                  </div>

                  {/* Divider */}
                  <Divider />

                  {/* Intelligence Brief */}
                  {wreck.story?.narrative && (
                    <div>
                      <SectionLabel>Intelligence Brief</SectionLabel>
                      <p
                        style={{
                          fontSize: 13,
                          color: '#9ab8b8',
                          lineHeight: 1.7,
                        }}
                      >
                        {wreck.story.narrative}
                      </p>
                    </div>
                  )}

                  {/* Casualties / Survivors */}
                  {wreck.story && (wreck.story.casualties != null || wreck.story.survivors != null) && (
                    <div className="flex gap-5" style={{ fontSize: 14 }}>
                      {wreck.story.casualties != null && wreck.story.casualties > 0 && (
                        <div className="flex flex-col">
                          <span style={{ fontSize: 10, color: '#4a6670', textTransform: 'uppercase', letterSpacing: '1px' }}>Casualties</span>
                          <span style={{ color: '#ff4444', fontWeight: 'bold', fontSize: 18 }}>
                            {wreck.story.casualties.toLocaleString()}
                          </span>
                        </div>
                      )}
                      {wreck.story.survivors != null && (
                        <div className="flex flex-col">
                          <span style={{ fontSize: 10, color: '#4a6670', textTransform: 'uppercase', letterSpacing: '1px' }}>Survivors</span>
                          <span style={{ color: '#44ff88', fontWeight: 'bold', fontSize: 18 }}>
                            {wreck.story.survivors.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Route */}
                  {(wreck.story?.routeOrigin || wreck.story?.routeDest) && (
                    <>
                      <Divider />
                      <div>
                        <SectionLabel>Voyage Route</SectionLabel>
                        <div className="flex items-center gap-3" style={{ fontSize: 13 }}>
                          <span style={{ color: '#9ab8b8' }}>{wreck.story?.routeOrigin ?? '?'}</span>
                          <span style={{ color: '#00e5ff', fontSize: 16 }}>&rarr;</span>
                          <span style={{ color: '#9ab8b8' }}>{wreck.story?.routeDest ?? '?'}</span>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Battle / Conflict */}
                  {wreck.story?.battleName && (
                    <div>
                      <SectionLabel>Battle / Conflict</SectionLabel>
                      <span style={{ fontSize: 13, color: '#ffaa00' }}>{wreck.story.battleName}</span>
                    </div>
                  )}

                  <Divider />

                  {/* Vessel Specifications */}
                  <div>
                    <SectionLabel>Vessel Specifications</SectionLabel>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                      <StatItem label="Depth" value={wreck.depthMeters != null ? formatDepth(wreck.depthMeters) : '—'} />
                      <StatItem label="Cause" value={wreck.cause ?? '—'} />
                      <StatItem label="Tonnage" value={wreck.tonnageGross ? `${wreck.tonnageGross.toLocaleString()} GT` : '—'} />
                      <StatItem label="Length" value={wreck.lengthMeters ? `${wreck.lengthMeters}m` : '—'} />
                      <StatItem label="Builder" value={wreck.builder ?? '—'} />
                      <StatItem label="Launched" value={wreck.launched ? String(wreck.launched) : '—'} />
                    </div>
                  </div>

                  {/* Cargo */}
                  {wreck.cargoSummary && (
                    <>
                      <Divider />
                      <div>
                        <SectionLabel>Cargo Manifest</SectionLabel>
                        <p style={{ fontSize: 12, color: '#9ab8b8', lineHeight: 1.6 }}>
                          {wreck.cargoSummary}
                        </p>
                        {wreck.cargoValueUsd && (
                          <span
                            className="inline-block mt-2 font-bold"
                            style={{ fontSize: 14, color: '#e0f0f0' }}
                          >
                            Est. Value: {formatCurrency(wreck.cargoValueUsd)}
                          </span>
                        )}
                      </div>
                    </>
                  )}

                  <Divider />

                  {/* Salvage & Status */}
                  <div>
                    <SectionLabel>Status & Salvage</SectionLabel>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                      <StatItem label="Salvage" value={wreck.salvageStatus ?? '—'} />
                      <StatItem label="Source" value={wreck.source} />
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {wreck.isLeaking && <Badge color="#ff4444">LEAKING</Badge>}
                      {wreck.isProtected && <Badge color="#ffaa00">PROTECTED</Badge>}
                      {wreck.isFeatured && <Badge color="#00e5ff">FEATURED</Badge>}
                    </div>
                  </div>

                  {/* Discovery */}
                  {(wreck.story?.discoveryYear || wreck.story?.discoveredBy) && (
                    <>
                      <Divider />
                      <div>
                        <SectionLabel>Discovery</SectionLabel>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                          <StatItem label="Year Found" value={wreck.story?.discoveryYear ? String(wreck.story.discoveryYear) : '—'} />
                          <StatItem label="Discovered By" value={wreck.story?.discoveredBy ?? '—'} />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Sources */}
                  {wreck.story?.sources && wreck.story.sources.length > 0 && (
                    <>
                      <Divider />
                      <div>
                        <SectionLabel>Historical Sources</SectionLabel>
                        <ul className="flex flex-col gap-1 list-none p-0 m-0">
                          {wreck.story.sources.map((src, i) => (
                            <li key={i} style={{ fontSize: 11, color: '#4a6670', lineHeight: 1.5 }}>
                              &bull; {src}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}

                  {/* EEZ info */}
                  {wreck.eezs.length > 0 && (
                    <>
                      <Divider />
                      <div>
                        <SectionLabel>Jurisdiction</SectionLabel>
                        {wreck.eezs.map((eez) => (
                          <div
                            key={eez.eezName}
                            className="flex items-center gap-2"
                            style={{ fontSize: 12, color: '#9ab8b8' }}
                          >
                            <span>{eez.eezName}</span>
                            <span style={{ color: '#4a6670' }}>({eez.sovereign})</span>
                            {eez.isDisputed && (
                              <span style={{ color: '#ffaa00', fontSize: 10 }}>DISPUTED</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Footer: Coordinates + Wikipedia */}
                  <Divider />
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 11, color: '#2a4a55' }}>
                      {wreck.latitude.toFixed(4)}&deg;, {wreck.longitude.toFixed(4)}&deg;
                    </span>
                    {wreck.wikipediaUrl && (
                      <a
                        href={wreck.wikipediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="uppercase transition-colors hover:text-[#00e5ff]"
                        style={{
                          fontSize: 10,
                          letterSpacing: '1px',
                          color: '#4a6670',
                          textDecoration: 'none',
                        }}
                      >
                        Wikipedia &rarr;
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="uppercase tracking-widest block mb-2"
      style={{ fontSize: 10, color: '#00e5ff', letterSpacing: '1.5px' }}
    >
      {children}
    </span>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="uppercase"
        style={{ fontSize: 10, color: '#4a6670', letterSpacing: '1px' }}
      >
        {label}
      </span>
      <span
        className="capitalize"
        style={{ fontSize: 14, color: '#e0f0f0', lineHeight: 1.3 }}
      >
        {value}
      </span>
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: '#00e5ff15' }} />;
}

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      className="uppercase px-2 py-1 rounded"
      style={{
        fontSize: 10,
        letterSpacing: '1px',
        color,
        border: `1px solid ${color}44`,
        background: `${color}11`,
      }}
    >
      {children}
    </span>
  );
}
