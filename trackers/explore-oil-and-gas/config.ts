import type { MapConfig } from '../../src/lib/config.ts';
import { COMBINED_SHARED, SOURCES, combinedPrep, combinedData, GEO_FACETS, sections } from '../../src/lib/combined.ts';
import { PIPELINE_TABLE } from '../../src/lib/pipelines.ts';

// Explore oil and gas: a parallel copy of the ggit-goit-goget-gogpt map (every oil and gas tracker on one
// map), kept separate so it can change for the oil and gas landing page without touching the research map.
// Same sources, no data files of its own.
export const config: MapConfig = {
  ...COMBINED_SHARED,
  slug: 'explore-oil-and-gas',
  title: 'Explore oil and gas',
  // the landing page shows this map in a frame with its own heading, so the panel starts at the download buttons
  hide: ['title', 'updated', 'mapMenu'],
  siteButtons: true,
  data: combinedData({ lines: true }),
  prep: combinedPrep([SOURCES.pipelines, SOURCES.oilPipelines, SOURCES.gogetAreas, SOURCES.gogetPoints, SOURCES.plants, SOURCES.lng], { lines: true }),
  // every tracker on, each legend section collapsed
  facets: [...sections(['GGIT', 'GOIT', 'GOGET', 'GOGPT', 'GGIT-LNG'], ['GGIT', 'GOIT', 'GOGET', 'GOGPT', 'GGIT-LNG']).map(f => ({ ...f, collapsed: true })), ...GEO_FACETS],
  table: PIPELINE_TABLE,
};
