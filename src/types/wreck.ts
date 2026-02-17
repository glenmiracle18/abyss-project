export type VesselType = 'cargo' | 'warship' | 'passenger' | 'fishing' | 'submarine' | 'other';
export type CauseOfSinking = 'storm' | 'war' | 'collision' | 'fire' | 'grounding' | 'scuttled' | 'unknown';
export type SalvageStatus = 'unsalvaged' | 'partial' | 'salvaged' | 'protected' | 'unknown';
export type DatePrecision = 'exact' | 'year' | 'decade' | 'century' | 'unknown';

export interface Wreck {
  id: string;
  name: string | null;
  description: string | null;
  latitude: number;
  longitude: number;
  depthMeters: number | null;
  yearSunk: number | null;
  datePrecision: DatePrecision | null;
  nationality: string | null;
  vesselType: VesselType | null;
  tonnageGross: number | null;
  cause: CauseOfSinking | null;
  cargoSummary: string | null;
  cargoValueUsd: number | null;
  isLeaking: boolean;
  isProtected: boolean;
  salvageStatus: SalvageStatus | null;
  source: string;
  isFeatured: boolean;
}

export interface WreckDetail extends Wreck {
  imageUrl: string | null;
  wikipediaUrl: string | null;
  lengthMeters: number | null;
  builder: string | null;
  launched: number | null;
  story: WreckStory | null;
  eezs: WreckEezInfo[];
}

export interface WreckStory {
  narrative: string;
  cargoManifest: Record<string, unknown> | null;
  casualties: number | null;
  survivors: number | null;
  historicalEra: string | null;
  battleName: string | null;
  routeOrigin: string | null;
  routeDest: string | null;
  discoveryYear: number | null;
  discoveredBy: string | null;
  mediaUrls: string[];
  sources: string[];
}

export interface WreckEezInfo {
  eezName: string;
  sovereign: string;
  isDisputed: boolean;
  disputeParties: string[];
}

export interface WreckCluster {
  clusterId: number;
  latitude: number;
  longitude: number;
  pointCount: number;
  wreckIds: string[];
}
