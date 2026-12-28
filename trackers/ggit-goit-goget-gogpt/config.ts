import type { MapConfig } from '../../src/lib/config.ts';
import { COMBINED_SHARED, SOURCES, combinedPrep, combinedData, GEO_FACETS, sections, MIXED_TABLE } from '../../src/lib/combined.ts';

// Every oil and gas tracker on one map: gas pipelines (GGIT), oil and NGL pipelines (GOIT), oil and gas
// extraction areas (GOGET), oil and gas power plants (GOGPT, one unit per generating unit) and LNG
// terminals (GGIT). It reads the same files as the other maps and has none of its own. Every tracker is
// switched on at load.
export const config: MapConfig = {
  ...COMBINED_SHARED,
  slug: 'ggit-goit-goget-gogpt',
  title: 'GPT (gas) + GPT (liquids) + GOGET + GOGPT + GGIT (LNG terminals)',
  data: combinedData({ lines: true }),
  prep: combinedPrep([SOURCES.pipelines, SOURCES.oilPipelines, SOURCES.gogetAreas, SOURCES.gogetPoints, SOURCES.plants, SOURCES.lng], { lines: true, liquids: true }),
  facets: [...sections(['GGIT', 'GOIT', 'GOGET', 'GOGPT', 'GGIT-LNG'], ['GGIT', 'GOIT', 'GOGET', 'GOGPT', 'GGIT-LNG']), ...GEO_FACETS],
  table: MIXED_TABLE,
};
