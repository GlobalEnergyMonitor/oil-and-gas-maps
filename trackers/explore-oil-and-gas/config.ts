import type { MapConfig } from '../../src/lib/config.ts';
import { COMBINED_SHARED, SOURCES, combinedPrep, combinedData, GEO_FACETS, sections } from '../../src/lib/combined.ts';
import { PIPELINE_TABLE } from '../../src/lib/pipelines.ts';

// Explore oil and gas: a parallel copy of the ggit-goit-goget-gogpt map (every oil and gas tracker on one
// map), kept separate so it can change for the oil and gas landing page without touching the research map.
// Same sources, no data files of its own.
const LABELS: Record<string, string> = {
  GOIT: 'Oil pipelines',
  GGIT: 'Gas pipelines',
  GOGET: 'Extraction areas',
  GOGPT: 'Oil and gas plants',
  'GGIT-LNG': 'LNG terminals',
};

export const config: MapConfig = {
  ...COMBINED_SHARED,
  slug: 'explore-oil-and-gas',
  title: 'Explore oil and gas',
  // the landing page shows this map in a frame with its own heading, so the panel starts at the download buttons
  hide: ['title', 'updated', 'mapMenu'],
  siteButtons: true,
  // see-through marks so layers that overlap (a pipeline across an extraction area, plants stacked on a terminal) stay visible
  // points follow gem-explorer's plants view: 0.72 fill, pale rim on big circles, and small ones fade out when zoomed out
  circles: { ...COMBINED_SHARED.circles, opacity: 0.72, paleRim: true, lowZoomFade: { minOpacity: 0.06, fullAt: 2000, fromZoom: 5, toZoom: 9 } },
  lines: { ...COMBINED_SHARED.lines, opacity: 0.6 },
  areaOpacity: 0.18,
  // a clicked route or point lights up in the GEM site's orange, like the download button
  highlightColor: '#FE4F2D',
  data: combinedData({ lines: true }),
  prep: combinedPrep([SOURCES.pipelines, SOURCES.oilPipelines, SOURCES.gogetAreas, SOURCES.gogetPoints, SOURCES.plants, SOURCES.lng], { lines: true }),
  // every tracker on, each legend section collapsed and named for what it holds rather than the tracker
  facets: [...sections(['GOIT', 'GGIT', 'GOGET', 'GOGPT', 'GGIT-LNG'], ['GOIT', 'GGIT', 'GOGET', 'GOGPT', 'GGIT-LNG'])
    .map(f => ({ ...f, label: LABELS[f.scope!.value as string], collapsed: true })), ...GEO_FACETS],
  table: PIPELINE_TABLE,
};
