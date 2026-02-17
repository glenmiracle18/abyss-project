'use client';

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

  return (
    <AnimatePresence>
      {selectedId && (
        <motion.div
          key="detail"
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-14 right-4 bottom-14 z-30 w-[320px]"
        >
          <div
            className="widget-panel scan-lines corner-accents corner-accents-bottom h-full overflow-y-auto"
            style={{ padding: '16px' }}
          >
            {/* Close button */}
            <button
              onClick={() => {
                playClick();
                setSelected(null);
              }}
              className="absolute top-3 right-3 uppercase tracking-wider transition-colors hover:text-[#00e5ff]"
              style={{ fontSize: '8px', color: '#4a6670' }}
            >
              CLOSE [X]
            </button>

            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <span
                  className="animate-pulse uppercase tracking-widest"
                  style={{ fontSize: '10px', color: '#00e5ff' }}
                >
                  Loading Intel...
                </span>
              </div>
            ) : wreck ? (
              <div className="flex flex-col gap-4">
                {/* Header */}
                <div>
                  <h2
                    className="font-bold uppercase tracking-wider"
                    style={{ fontSize: '14px', color: '#e0f0f0' }}
                  >
                    {wreck.name ?? 'Unknown Vessel'}
                  </h2>
                  <div
                    className="flex items-center gap-2 mt-1"
                    style={{ fontSize: '8px', color: '#4a6670' }}
                  >
                    {wreck.nationality && <span>{wreck.nationality}</span>}
                    {wreck.vesselType && (
                      <span className="uppercase">{wreck.vesselType}</span>
                    )}
                    {wreck.yearSunk && <span>{formatYear(wreck.yearSunk)}</span>}
                  </div>
                </div>

                {/* Divider */}
                <div style={{ height: 1, background: '#00e5ff15' }} />

                {/* Quick stats */}
                <div className="grid grid-cols-2 gap-3">
                  <StatItem
                    label="Depth"
                    value={wreck.depthMeters != null ? formatDepth(wreck.depthMeters) : '—'}
                  />
                  <StatItem label="Cause" value={wreck.cause ?? '—'} />
                  <StatItem
                    label="Cargo Value"
                    value={wreck.cargoValueUsd ? formatCurrency(wreck.cargoValueUsd) : '—'}
                  />
                  <StatItem label="Salvage" value={wreck.salvageStatus ?? '—'} />
                  <StatItem
                    label="Tonnage"
                    value={wreck.tonnageGross ? `${wreck.tonnageGross.toLocaleString()} GT` : '—'}
                  />
                  <StatItem label="Source" value={wreck.source} />
                </div>

                {/* Status badges */}
                <div className="flex gap-2">
                  {wreck.isLeaking && (
                    <Badge color="#ff4444">LEAKING</Badge>
                  )}
                  {wreck.isProtected && (
                    <Badge color="#ffaa00">PROTECTED</Badge>
                  )}
                  {wreck.isFeatured && (
                    <Badge color="#00e5ff">FEATURED</Badge>
                  )}
                </div>

                {/* Description / narrative */}
                {wreck.story?.narrative && (
                  <>
                    <div style={{ height: 1, background: '#00e5ff15' }} />
                    <div>
                      <span
                        className="uppercase tracking-widest block mb-1"
                        style={{ fontSize: '7px', color: '#00e5ff' }}
                      >
                        Intelligence Brief
                      </span>
                      <p
                        style={{
                          fontSize: '9px',
                          color: '#7a9a9a',
                          lineHeight: '1.6',
                        }}
                      >
                        {wreck.story.narrative}
                      </p>
                    </div>
                  </>
                )}

                {/* Route info */}
                {(wreck.story?.routeOrigin || wreck.story?.routeDest) && (
                  <div className="flex items-center gap-2" style={{ fontSize: '9px' }}>
                    <span style={{ color: '#4a6670' }}>{wreck.story?.routeOrigin ?? '?'}</span>
                    <span style={{ color: '#00e5ff' }}>&rarr;</span>
                    <span style={{ color: '#4a6670' }}>{wreck.story?.routeDest ?? '?'}</span>
                  </div>
                )}

                {/* Casualties */}
                {wreck.story && (wreck.story.casualties != null || wreck.story.survivors != null) && (
                  <div className="flex gap-4" style={{ fontSize: '9px' }}>
                    {wreck.story.casualties != null && (
                      <span style={{ color: '#ff4444' }}>
                        {wreck.story.casualties.toLocaleString()} casualties
                      </span>
                    )}
                    {wreck.story.survivors != null && (
                      <span style={{ color: '#44ff88' }}>
                        {wreck.story.survivors.toLocaleString()} survivors
                      </span>
                    )}
                  </div>
                )}

                {/* EEZ info */}
                {wreck.eezs.length > 0 && (
                  <>
                    <div style={{ height: 1, background: '#00e5ff15' }} />
                    <div>
                      <span
                        className="uppercase tracking-widest block mb-1"
                        style={{ fontSize: '7px', color: '#00e5ff' }}
                      >
                        Jurisdiction
                      </span>
                      {wreck.eezs.map((eez) => (
                        <div
                          key={eez.eezName}
                          className="flex items-center gap-2"
                          style={{ fontSize: '9px', color: '#7a9a9a' }}
                        >
                          <span>{eez.eezName}</span>
                          <span style={{ color: '#4a6670' }}>({eez.sovereign})</span>
                          {eez.isDisputed && (
                            <span style={{ color: '#ffaa00', fontSize: '7px' }}>DISPUTED</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Coordinates */}
                <div
                  className="mt-2 pt-2 border-t"
                  style={{ borderColor: '#00e5ff08', fontSize: '8px', color: '#2a4a55' }}
                >
                  {wreck.latitude.toFixed(4)}&deg;, {wreck.longitude.toFixed(4)}&deg;
                </div>
              </div>
            ) : null}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="uppercase tracking-widest"
        style={{ fontSize: '7px', color: '#4a6670' }}
      >
        {label}
      </span>
      <span
        className="capitalize"
        style={{ fontSize: '10px', color: '#e0f0f0' }}
      >
        {value}
      </span>
    </div>
  );
}

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      className="uppercase tracking-wider px-1.5 py-0.5 rounded"
      style={{
        fontSize: '7px',
        color,
        border: `1px solid ${color}44`,
        background: `${color}11`,
      }}
    >
      {children}
    </span>
  );
}
