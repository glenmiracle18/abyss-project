'use client';

import { Widget } from '@/components/widgets/Widget';
import { ERAS, WIDGET_DELAYS } from '@/lib/constants';
import { useFilterStore } from '@/stores/filterStore';
import { useAudio } from '@/hooks/useAudio';

const ERA_DENSITIES = [8, 15, 28, 52, 75, 100, 62, 30]; // relative heights

export function TimelineBar() {
  const selectedEra = useFilterStore((s) => s.selectedEra);
  const setEra = useFilterStore((s) => s.setEra);
  const { playClick, playHover } = useAudio();

  const selectedIndex = ERAS.findIndex((e) => e.id === selectedEra);
  const scrubberPosition = selectedIndex >= 0
    ? ((selectedIndex + 0.5) / ERAS.length) * 100
    : 0;

  return (
    <Widget title="Timeline" delay={WIDGET_DELAYS.timeline}>
      <div className="flex flex-col gap-2">
        {/* Era histogram bars */}
        <div className="flex items-end justify-between gap-1" style={{ height: 40 }}>
          {ERAS.map((era, i) => {
            const isActive = selectedEra === era.id;
            const barHeight = (ERA_DENSITIES[i] / 100) * 36;

            return (
              <button
                key={era.id}
                onClick={() => {
                  playClick();
                  setEra(isActive ? null : era.id);
                }}
                onMouseEnter={playHover}
                className="flex-1 flex flex-col items-center gap-0.5 cursor-pointer group"
              >
                {/* Count label (visible when active) */}
                {isActive && (
                  <span
                    style={{
                      fontSize: '7px',
                      color: '#00e5ff',
                    }}
                  >
                    {ERA_DENSITIES[i]}k
                  </span>
                )}

                {/* Bar */}
                <div
                  className="w-full rounded-t-sm transition-all duration-300"
                  style={{
                    height: barHeight,
                    background: isActive
                      ? 'linear-gradient(to top, #00e5ff44, #00e5ff)'
                      : 'linear-gradient(to top, #00e5ff15, #00e5ff44)',
                    boxShadow: isActive ? '0 0 8px #00e5ff44' : 'none',
                  }}
                />

                {/* Era label */}
                <span
                  className="uppercase"
                  style={{
                    fontSize: '7px',
                    color: isActive ? '#00e5ff' : '#4a6670',
                    letterSpacing: '0.5px',
                  }}
                >
                  {era.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrubber track */}
        <div className="relative h-2 rounded-full" style={{ background: '#00e5ff08' }}>
          {/* Progress fill */}
          <div
            className="absolute top-0 left-0 h-full rounded-full transition-all duration-300"
            style={{
              width: `${scrubberPosition}%`,
              background: 'linear-gradient(to right, #00e5ff22, #00e5ff66)',
            }}
          />

          {/* Scrubber dot */}
          {selectedIndex >= 0 && (
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 transition-all duration-300"
              style={{
                left: `${scrubberPosition}%`,
                transform: `translate(-50%, -50%)`,
                borderColor: '#00e5ff',
                background: '#020a0e',
                boxShadow: '0 0 8px #00e5ff',
              }}
            />
          )}
        </div>
      </div>
    </Widget>
  );
}
