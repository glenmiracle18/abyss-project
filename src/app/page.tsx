'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HUDLayout } from '@/components/layout/HUDLayout';
import { LeftColumn } from '@/components/sections/LeftColumn';
import { CenterColumn } from '@/components/sections/CenterColumn';
import { RightColumn } from '@/components/sections/RightColumn';
import { TimelineBar } from '@/components/sections/TimelineBar';
import { BootSequence } from '@/components/boot/BootSequence';
import { WreckDetailPanel } from '@/components/ui/WreckDetailPanel';
import { Globe } from '@/components/globe/Globe';

export default function HomePage() {
  return (
    <BootSequence>
      <div className="relative h-screen w-screen overflow-hidden" style={{ background: '#020a0e' }}>
        {/* Full-viewport Mapbox globe background */}
        <Globe />

        {/* HUD overlay — pointer-events-none so map is interactive */}
        <div className="absolute inset-0 z-10 flex flex-col h-full pointer-events-none" style={{ touchAction: 'none' }}>
          <Header />
          <HUDLayout
            left={<LeftColumn />}
            center={<CenterColumn />}
            right={<RightColumn />}
          />
          <Footer />
        </div>

        {/* Fixed timeline bar — outside HUD grid, z-20 */}
        <TimelineBar />

        <WreckDetailPanel />
      </div>
    </BootSequence>
  );
}
