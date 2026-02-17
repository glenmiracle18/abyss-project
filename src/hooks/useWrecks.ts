'use client';

import { useQuery } from '@tanstack/react-query';
import type { BoundingBox } from '@/types/map';
import type { Wreck, WreckDetail } from '@/types/wreck';

interface UseWrecksParams {
  bbox?: BoundingBox | null;
  zoom?: number;
  yearMin?: number | null;
  yearMax?: number | null;
  type?: string | null;
}

export function useWrecks({ bbox, zoom, yearMin, yearMax, type }: UseWrecksParams) {
  return useQuery<Wreck[]>({
    queryKey: ['wrecks', bbox, zoom, yearMin, yearMax, type],
    queryFn: async () => {
      if (!bbox) return [];
      const params = new URLSearchParams();
      params.set('bbox', `${bbox.west},${bbox.south},${bbox.east},${bbox.north}`);
      if (zoom != null) params.set('zoom', String(zoom));
      if (yearMin != null) params.set('year_min', String(yearMin));
      if (yearMax != null) params.set('year_max', String(yearMax));
      if (type) params.set('type', type);

      const res = await fetch(`/api/wrecks?${params}`);
      if (!res.ok) throw new Error('Failed to fetch wrecks');
      const json = await res.json();
      return json.data;
    },
    enabled: !!bbox,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useWreckDetail(id: string | null) {
  return useQuery<WreckDetail>({
    queryKey: ['wreck', id],
    queryFn: async () => {
      const res = await fetch(`/api/wrecks/${id}`);
      if (!res.ok) throw new Error('Failed to fetch wreck detail');
      const json = await res.json();
      return json.data;
    },
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
  });
}
