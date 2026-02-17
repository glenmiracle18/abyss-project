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

        {/* HUD overlay */}
        <div className="relative z-10 flex flex-col h-full">
          <Header />
          <HUDLayout
            left={<LeftColumn />}
            center={<CenterColumn />}
            right={<RightColumn />}
            bottom={<TimelineBar />}
          />
          <Footer />
        </div>

        <WreckDetailPanel />
      </div>
    </BootSequence>
  );
}
