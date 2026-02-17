'use client';

import { useQuery } from '@tanstack/react-query';
import { useState, useDeferredValue } from 'react';
import type { Wreck } from '@/types/wreck';

export function useSearch() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const results = useQuery<Wreck[]>({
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
