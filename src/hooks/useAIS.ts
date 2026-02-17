'use client';

import { useEffect, useRef, useState } from 'react';
import type { AISVessel } from '@/types/ais';

/**
 * Connects to the AIS SSE endpoint and maintains live vessel state.
 */
export function useAIS(enabled: boolean = false) {
  const [vessels, setVessels] = useState<AISVessel[]>([]);
  const [connected, setConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const es = new EventSource('/api/ais/stream');
    eventSourceRef.current = es;

    es.onopen = () => setConnected(true);

    es.onmessage = (event) => {
      try {
        const vessel: AISVessel = JSON.parse(event.data);
        setVessels((prev) => {
          const idx = prev.findIndex((v) => v.mmsi === vessel.mmsi);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = vessel;
            return next;
          }
          return [...prev.slice(-99), vessel]; // cap at 100
        });
      } catch {
        // Ignore parse errors
      }
    };

    es.onerror = () => {
      setConnected(false);
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [enabled]);

  return { vessels, connected };
}
