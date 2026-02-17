import type { BoundingBox } from './map';
import type { VesselType, CauseOfSinking } from './wreck';

export interface WrecksQueryParams {
  bbox?: BoundingBox;
  zoom?: number;
  yearMin?: number;
  yearMax?: number;
  type?: VesselType;
  cause?: CauseOfSinking;
  depthMin?: number;
  depthMax?: number;
  limit?: number;
  offset?: number;
}

export interface SearchParams {
  q: string;
  limit?: number;
}

export interface StatsResponse {
  totalWrecks: number;
  datedWrecks: number;
  earliestYear: number;
  latestYear: number;
  avgDepth: number;
  uniqueNationalities: number;
  typeDistribution: Record<string, number>;
  depthDistribution: {
    shelf: number;
    bathyal: number;
    abyssal: number;
    hadal: number;
  };
  eraDistribution: Record<string, number>;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    limit: number;
    offset: number;
  };
}
