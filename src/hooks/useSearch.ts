'use client';

import { useQuery } from '@tanstack/react-query';
import { useState, useDeferredValue } from 'react';

export interface SearchResult {
  id: string;
  name: string | null;
  latitude: number;
  longitude: number;
  depthMeters: number | null;
  yearSunk: number | null;
  vesselType: string | null;
  nationality: string | null;
  casualties: number | null;
  cause: string | null;
  hasRoute: boolean;
  cargoValueUsd: number | null;
}

export function useSearch() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const results = useQuery<SearchResult[]>({
    queryKey: ['search', deferredQuery],
    queryFn: async () => {
      if (!deferredQuery || deferredQuery.length < 2) return [];
      const res = await fetch(`/api/search?q=${encodeURIComponent(deferredQuery)}`);
      if (!res.ok) return [];
      const json = await res.json();
      return json.data;
    },
    enabled: deferredQuery.length >= 2,
    staleTime: 60 * 1000,
  });

  return { query, setQuery, results: results.data ?? [], isLoading: results.isLoading };
}
