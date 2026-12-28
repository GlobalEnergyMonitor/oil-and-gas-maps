// What the GOGET map and the two combined maps share. Kept free of runtime imports so the Node prep
// script can import the map configs.
//
// Every source file uses the handoff-schema property names (PipelineName, Status, Wiki, ...), so one
// config can drive several trackers on one map. Each source but the pipelines carries a `Tracker`
// property; the two pipelines files have none, which is how prep tells them apart, and their Fuel tells
// GOIT (Oil, NGL) from GGIT (gas).
import type { MapConfig, PrepConfig, FacetConfig, DetailItem, TableColumn } from './config.ts';
import { MAP_DATA, PIPELINE_SHARED, PIPELINE_TABLE, gptOnly } from './pipelines.ts';
import { fuelText } from './fuels.ts';

/** the source files, all rebuilt daily (the pipelines whenever a route changes) */
export const SOURCES = {
  pipelines: `${MAP_DATA}/ggit/ggit_map_latest.geojson`,
  oilPipelines: `${MAP_DATA}/goit/goit_map_latest.geojson`,
  // field outlines, and centroid points for the fields that have no outline: each field is in exactly one
  gogetAreas: `${MAP_DATA}/ggit-goget/goget_areas_latest.geojson`,
  gogetPoints: `${MAP_DATA}/ggit-goget/goget_map_latest.geojson`,
  plants: `${MAP_DATA}/ggit-goget-gogpt/gogpt_map_latest.geojson`,
  lng: `${MAP_DATA}/ggit-goget-gogpt/lng_map_latest.geojson`,
};

const GREY = '#8f8f8e', DARK = '#4b4b4b', RED = '#c74a48', ORANGE = '#fd7e14', LIGHT_RED = '#f28b82', YELLOW = '#fdda0d';
/** the four trackers' status words on one scale: dark grey operating, then red / orange / light red /
 *  yellow for each tracker's stages before and after operating, grey for everything else. The trackers
 *  only share a word where it means the same thing in each. */
export const COMBINED_COLORS: Record<string, string> = {
  operating: DARK,
  construction: RED,
  'in-development': RED,
  proposed: ORANGE,
  'pre-construction': ORANGE,
  discovered: ORANGE,
  exploration: ORANGE,
  announced: LIGHT_RED,
  shelved: YELLOW,
  decommissioning: YELLOW,
  mothballed: GREY,
  cancelled: GREY,
  retired: GREY,
  idle: GREY,
  idled: GREY,
  'mixed status': GREY,
  abandoned: GREY,
  'underground gas storage': GREY,
  'underground carbon storage': GREY,
  'not found': GREY,
};

const GOGET_STATUSES = ['operating', 'in-development', 'discovered', 'exploration', 'decommissioning', 'mothballed', 'abandoned', 'cancelled', 'underground gas storage', 'underground carbon storage', 'not found'];

/** one legend section per tracker, each with its own switch; `on` are the ones shown at load */
/** the table for a map of pipelines and other trackers: a pipeline row is a segment, anything else a unit */
export const MIXED_TABLE: TableColumn[] = PIPELINE_TABLE.map(c => c.field === 'SegmentName' ? { ...c, label: 'Segment/Unit' } : c);

export function sections(on: string[], which: ('GGIT' | 'GOIT' | 'GOGET' | 'GOGPT' | 'GGIT-LNG')[]): FacetConfig[] {
  const all: Record<string, FacetConfig> = {
    GGIT: { key: 'pipelines', field: 'Status', label: 'GPT (gas)', shape: 'line',
      values: ['operating', 'construction', 'proposed', 'shelved', 'mothballed', 'cancelled', 'retired', 'idle', 'idled', 'mixed status'] },
    GOIT: { key: 'oil-pipelines', field: 'Status', label: 'GPT (liquids)', shape: 'line', split: { field: 'Fuel', values: ['Oil', 'NGL'] },
      values: ['operating', 'construction', 'proposed', 'shelved', 'mothballed', 'cancelled', 'retired', 'idle', 'idled'] },
    GOGET: { key: 'extraction', field: 'Status', label: 'GOGET', shape: 'circle', values: GOGET_STATUSES },
    GOGPT: { key: 'plants', field: 'Status', label: 'GOGPT', shape: 'square',
      values: ['operating', 'construction', 'pre-construction', 'announced', 'shelved', 'mothballed', 'retired', 'cancelled'] },
    'GGIT-LNG': { key: 'terminals', field: 'Status', label: 'GGIT (LNG terminals)', shape: 'triangle',
      values: ['operating', 'construction', 'proposed', 'shelved', 'mothballed', 'idled', 'retired', 'cancelled'] },
  };
  return which.map(t => ({ ...all[t], scope: { field: 'tracker', value: t }, startOff: !on.includes(t), collapsed: !on.includes(t) }));
}

/** a plain number, else blank */
const numberOrBlank = (v: string) => (/^-?\d+(\.\d+)?$/.test(v.trim()) ? v.trim() : '');

/** `liquids`: the map has the GPT (liquids) section, whose Oil and NGL switches need the fuel in the core file */
export function combinedPrep(source: string[], opts: { lines: boolean; liquids?: boolean }): PrepConfig {
  return {
    source,
    keep: gptOnly,
    lon: 'lon',
    lat: 'lat',
    capacity: 'scale',
    // pieces of one project share a wiki page; a unit with no page stands alone under its own id
    projectId: 'project',
    derive: {
      project: get => get('Wiki').trim() || get('UnitID', true).trim() || get('ProjectID').trim(),
      // only the pipelines files have no Tracker property; GGIT's carry gas as the fuel, GOIT's a liquid
      tracker: get => get('Tracker', true).trim() || (/^gas\b/i.test(get('Fuel', true).trim()) ? 'GGIT' : 'GOIT'),
      // what sizes a mark: boe/d for the pipelines and extraction areas, which are measured the same way.
      // Plants and LNG terminals are drawn at one size, so theirs only weighs the slices of a mixed marker.
      scale: get => numberOrBlank(get('CapacityBOEd', true)) || numberOrBlank(get('CapacityMapScale', true)),
      Carries: get => (get('Tracker', true).trim() ? '' : fuelText(get)), // pipelines only
      unit_s: get => get('UnitID', true),
      operator_s: get => get('Operator', true),
    },
    country: { field: 'CountriesOrAreas', sep: ';' },
    search: {
      name_s: ['PipelineName'],
      id_s: ['ProjectID', 'unit_s'],
      company_s: ['Owner', 'Parent', 'operator_s'],
      year_s: ['StartYear1'],
      fuel_s: ['Carries'],
    },
    core: ['Status', 'tracker', ...(opts.liquids ? ['Fuel'] : [])],
    sortBy: ['tracker', 'CountriesOrAreas', 'project', 'ProjectID'],
    drop: ['project', 'scale', 'unit_s', 'operator_s'],
    ...(opts.lines ? { lines: { simplify: 0, decimals: 6, preview: { simplify: 1e-3, decimals: 4 } } } : {}),
    areas: true,
    keepSource: true,
  };
}

/** rows from every tracker side by side: a unit that lacks a column simply doesn't show that row */
export const COMBINED_DETAIL: DetailItem[] = [
  { field: 'PipelineName', display: 'heading' },
  { field: 'SegmentName', display: 'subheading' },
  { field: 'StartLocation', display: 'location' },
  { field: 'EndLocation', display: 'location' },
  { field: 'Owner', display: 'text', label: 'Owner' },
  { field: 'Parent', display: 'text', label: 'Parent' },
  { field: 'Operator', display: 'text', label: 'Operator' },
  { field: 'StartYear1', display: 'text', label: 'Start Year' },
  // the reported capacity of every unit in the card, each with its own unit (MMcf/d, million boe/y, MW)
  { field: 'Capacity', display: 'join', label: ['Capacity', 'Capacities'], unitField: 'CapacityUnits' },
  // pipelines
  { field: 'Carries', display: 'join', label: ['Fuel', 'Fuels'] },
  { field: 'Diameter', display: 'join', label: ['Diameter', 'Diameters'], unitField: 'DiameterUnits' },
  { field: 'LengthKnownKm', display: 'join', label: ['Known length', 'Known lengths'], unit: 'km' },
  { field: 'LengthEstimateKm', display: 'join', label: ['Estimated length', 'Estimated lengths'], unit: 'km' },
  { field: 'ProjectID', display: 'join', label: ['ProjectID', 'ProjectIDs'] },
  { field: 'RouteAccuracy', display: 'join', label: ['Route accuracy', 'Route accuracies'] },
  { field: 'RouteCreator', display: 'join', label: ['Route creator', 'Route creators'] },
  // extraction areas
  { field: 'DiscoveryYear', display: 'text', label: 'Discovery Year' },
  { field: 'FIDYear', display: 'text', label: 'FID Year' },
  { field: 'ProdOil', display: 'join', label: ['Production - Oil', 'Production - Oil'], unit: 'million bbl/y' },
  { field: 'ProdOilYear', display: 'text', label: 'Production Year - Oil' },
  { field: 'ProdGas', display: 'join', label: ['Production - Gas', 'Production - Gas'], unit: 'million m³/y' },
  { field: 'ProdGasYear', display: 'text', label: 'Production Year - Gas' },
  { field: 'LocationAccuracy', display: 'text', label: 'Location Accuracy' },
  // power plants and LNG terminals
  { field: 'UnitID', display: 'join', label: ['Unit ID', 'Unit IDs'] },
  { field: 'FuelType', display: 'text', label: 'Fuel' },
  { field: 'TechType', display: 'text', label: 'Technology' },
  { field: 'FacilityType', display: 'text', label: 'Facility type' },
  { display: 'coordinates' },
];

export const COMBINED_SHARED = {
  ...PIPELINE_SHARED,
  assetLabel: { one: 'asset', many: 'assets' },
  plantLabel: { one: 'project', many: 'projects' },
  detail: COMBINED_DETAIL,
  // not only pipeline routes, so the buttons say 'data'; the full download says 'all data'
  interim: { title: 'Unofficial map', downloadNoun: 'data', downloadAllLabel: 'Download all data' },
  searchIn: {
    'Name': ['name_s'],
    'Project ID': ['id_s'],
    'Companies': ['company_s'],
    'Start Year': ['year_s'],
    'Fuel': ['fuel_s'],
  },
  color: { field: 'Status', label: 'Status', values: COMBINED_COLORS },
  // every kind of point shares the status colours, so shape carries the tracker: power plants are
  // squares, LNG terminals triangles, extraction-area points stay circles
  shapes: [
    { field: 'tracker', value: 'GOGPT', shape: 'square' },
    { field: 'tracker', value: 'GGIT-LNG', shape: 'triangle' },
  ],
  shapeRadius: [2, 6],
  satelliteZoom: 12,
} satisfies Partial<MapConfig>;

export function combinedData(opts: { lines: boolean }): MapConfig['data'] {
  return {
    source: 'repo',
    base: '',
    core: 'core.facetful',
    detail: 'detail.facetful',
    countries: 'countries.facetful',
    regions: 'regions.facetful',
    ...(opts.lines ? { lines: 'lines.geojson', linesPreview: 'lines-preview.geojson' } : {}),
    areas: 'areas.geojson',
    kept: 'source.geojson',
  };
}

export const GEO_FACETS: FacetConfig[] = [
  { key: 'region', field: 'region', label: 'Region', fitOnSelect: true, collapsed: true },
  { key: 'country', field: 'country', label: 'Country/Area', searchable: true, fitOnSelect: true, collapsed: true },
];
