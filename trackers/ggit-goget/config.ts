import type { MapConfig } from '../../src/lib/config.ts';
import { COMBINED_SHARED, SOURCES, combinedPrep, combinedData, GEO_FACETS, sections, MIXED_TABLE } from '../../src/lib/combined.ts';

// Gas pipelines (GGIT) with oil and gas extraction areas (GOGET) laid over them. The extraction areas
// start switched off, as on the interim map.
export const config: MapConfig = {
  ...COMBINED_SHARED,
  slug: 'ggit-goget',
  title: 'GGIT (pipelines) + GOGET',
  data: combinedData({ lines: true }),
  prep: combinedPrep([SOURCES.pipelines, SOURCES.gogetAreas, SOURCES.gogetPoints], { lines: true }),
  shapes: undefined,
  facets: [...sections(['GGIT', 'GOGET'], ['GGIT', 'GOGET']), ...GEO_FACETS],
  table: MIXED_TABLE,
};
