'use client';

import { useFilterStore } from '@/stores/filterStore';
import { ERAS } from '@/lib/constants';

/**
 * Derives the active year range from era selection + manual overrides.
 */
export function useFilters() {
  const {
    selectedEra,
    selectedType,
    yearMin,
    yearMax,
    depthMin,
    depthMax,
    nationality,
    setEra,
    setType,
    setYearRange,
    setDepthRange,
    setNationality,
    resetFilters,
  } = useFilterStore();

  // If an era is selected, derive year range from it
  const era = ERAS.find((e) => e.id === selectedEra);
  const effectiveYearMin = era ? era.start : yearMin;
  const effectiveYearMax = era ? era.end : yearMax;

  const hasActiveFilters =
    selectedEra !== null ||
    selectedType !== null ||
    yearMin !== null ||
    yearMax !== null ||
    depthMin !== null ||
    depthMax !== null ||
    nationality !== null;

  return {
    selectedEra,
    selectedType,
    yearMin: effectiveYearMin,
    yearMax: effectiveYearMax,
    depthMin,
    depthMax,
    nationality,
    hasActiveFilters,
    setEra,
    setType,
    setYearRange,
    setDepthRange,
    setNationality,
    resetFilters,
  };
}
