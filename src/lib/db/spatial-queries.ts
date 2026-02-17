import { prisma } from './client';
import type { BoundingBox } from '@/types/map';

/**
 * Get wrecks within a bounding box, with optional filters.
 * Uses raw SQL for PostGIS spatial queries.
 */
export async function getWrecksInBbox({
  bbox,
  yearMin,
  yearMax,
  vesselType,
  depthMin,
  depthMax,
  limit = 500,
  offset = 0,
}: {
  bbox: BoundingBox;
  yearMin?: number | null;
  yearMax?: number | null;
  vesselType?: string | null;
  depthMin?: number | null;
  depthMax?: number | null;
  limit?: number;
  offset?: number;
}) {
  const wrecks = await prisma.$queryRawUnsafe<Array<{
    id: string;
    name: string | null;
    latitude: number;
    longitude: number;
    depth_meters: number | null;
    year_sunk: number | null;
    vessel_type: string | null;
    nationality: string | null;
    cause: string | null;
    source: string;
  }>>(
    `SELECT id, name, latitude, longitude, depth_meters, year_sunk, vessel_type, nationality, cause, source
     FROM wrecks
     WHERE ST_Intersects(geom, ST_MakeEnvelope($1, $2, $3, $4, 4326))
       AND ($5::int IS NULL OR year_sunk >= $5)
       AND ($6::int IS NULL OR year_sunk <= $6)
       AND ($7::text IS NULL OR vessel_type = $7)
       AND ($8::float IS NULL OR depth_meters >= $8)
       AND ($9::float IS NULL OR depth_meters <= $9)
     ORDER BY year_sunk DESC NULLS LAST
     LIMIT $10 OFFSET $11`,
    bbox.west,
    bbox.south,
    bbox.east,
    bbox.north,
    yearMin ?? null,
    yearMax ?? null,
    vesselType ?? null,
    depthMin ?? null,
    depthMax ?? null,
    limit,
    offset
  );

  return wrecks;
}

/**
 * Get clustered wrecks for low zoom levels.
 */
export async function getWreckClusters({
  bbox,
  clusterCount = 50,
}: {
  bbox: BoundingBox;
  clusterCount?: number;
}) {
  const clusters = await prisma.$queryRawUnsafe<Array<{
    cluster_id: number;
    centroid_lat: number;
    centroid_lon: number;
    point_count: number;
  }>>(
    `SELECT
       ST_ClusterKMeans(geom, $5) OVER() AS cluster_id,
       ST_Y(ST_Centroid(ST_Collect(geom) OVER(PARTITION BY ST_ClusterKMeans(geom, $5) OVER()))) AS centroid_lat,
       ST_X(ST_Centroid(ST_Collect(geom) OVER(PARTITION BY ST_ClusterKMeans(geom, $5) OVER()))) AS centroid_lon,
       COUNT(*) OVER(PARTITION BY ST_ClusterKMeans(geom, $5) OVER()) AS point_count
     FROM wrecks
     WHERE ST_Intersects(geom, ST_MakeEnvelope($1, $2, $3, $4, 4326))
     LIMIT 1000`,
    bbox.west,
    bbox.south,
    bbox.east,
    bbox.north,
    clusterCount
  );

  return clusters;
}

/**
 * Full-text search for wrecks.
 */
export async function searchWrecks(query: string, limit: number = 50) {
  const wrecks = await prisma.$queryRawUnsafe<Array<{
    id: string;
    name: string | null;
    latitude: number;
    longitude: number;
    depth_meters: number | null;
    year_sunk: number | null;
    vessel_type: string | null;
    rank: number;
  }>>(
    `SELECT id, name, latitude, longitude, depth_meters, year_sunk, vessel_type,
            ts_rank(to_tsvector('english', COALESCE(name, '') || ' ' || COALESCE(description, '') || ' ' || COALESCE(nationality, '')),
                    plainto_tsquery('english', $1)) AS rank
     FROM wrecks
     WHERE to_tsvector('english', COALESCE(name, '') || ' ' || COALESCE(description, '') || ' ' || COALESCE(nationality, ''))
           @@ plainto_tsquery('english', $1)
     ORDER BY rank DESC
     LIMIT $2`,
    query,
    limit
  );

  return wrecks;
}
