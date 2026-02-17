'use client';

import { useQuery } from '@tanstack/react-query';
import type { StatsResponse, ApiResponse } from '@/types/api';

async function fetchStats(): Promise<StatsResponse> {
  const res = await fetch('/api/stats');
  if (!res.ok) throw new Error('Failed to fetch stats');
  const json: ApiResponse<StatsResponse> = await res.json();
  return json.data;
}

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
    staleTime: 5 * 60 * 1000,
  });
}
