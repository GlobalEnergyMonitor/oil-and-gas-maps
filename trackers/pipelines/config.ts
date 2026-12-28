import type { MapConfig } from '../../src/lib/config.ts';
import { PIPELINE_SHARED, PIPELINE_DATA, PIPELINE_COLORS, PIPELINE_STATUSES, pipelinePrep } from '../../src/lib/pipelines.ts';
import { FUEL_COLOR, FUEL_FACET } from '../../src/lib/fuels.ts';
import { SOURCES } from '../../src/lib/combined.ts';

// Every pipeline in the two pipeline files, whatever it carries: the gpt map without its fuel limit. Lines can be
// coloured by status or by fuel. Fuels the data adds later appear in the Fuel list by themselves; name and
// colour them in src/lib/fuels.ts. No data files of its own.
export const config: MapConfig = {
  ...PIPELINE_SHARED,
  slug: 'pipelines',
  title: 'All pipelines',
  data: PIPELINE_DATA,
  prep: { ...pipelinePrep('goit_map_latest.geojson'), source: [SOURCES.pipelines, SOURCES.oilPipelines] },
  color: { field: 'Status', label: 'Status', values: { ...PIPELINE_COLORS, 'mixed status': '#8f8f8e' }, onDark: { operating: '#d9d9d6' } },
  colorAlt: FUEL_COLOR,
  facets: [
    { key: 'status', field: 'Status', label: 'Status', values: [...PIPELINE_STATUSES, 'mixed status'] },
    FUEL_FACET,
    { key: 'region', field: 'region', label: 'Region', fitOnSelect: true, collapsed: true },
    { key: 'country', field: 'country', label: 'Country/Area', searchable: true, fitOnSelect: true, collapsed: true },
  ],
};
