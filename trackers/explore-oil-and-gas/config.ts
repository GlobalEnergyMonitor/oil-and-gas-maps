import type { MapConfig } from '../../src/lib/config.ts';
import { PIPELINE_SHARED } from '../../src/lib/pipelines.ts';
import { config as gpt } from '../gpt/config.ts';

// Explore oil and gas: the gpt map (gas, oil and NGL pipelines together) dressed for the oil and gas landing
// page, with a switch for each fuel group under the status list. Same sources and the same limit on what is
// public as the gpt map; no data files of its own.
export const config: MapConfig = {
  ...gpt,
  slug: 'explore-oil-and-gas',
  title: 'Explore oil and gas pipelines',
  // the landing page shows this map in a frame with its own heading, so the panel starts at the download buttons
  hide: ['title', 'updated', 'mapMenu'],
  siteButtons: true,
  // see-through lines, so pipelines that share a corridor stay visible
  lines: { ...PIPELINE_SHARED.lines, opacity: 0.6 },
  // a clicked route lights up in the GEM site's orange, like the download button
  highlightColor: '#FE4F2D',
  prep: {
    ...gpt.prep!,
    derive: { ...gpt.prep!.derive, fuelGroup: get => (/^gas$/i.test(get('Fuel').trim()) ? 'gas' : 'liquids') },
    core: [...gpt.prep!.core, 'fuelGroup'],
  },
  facets: gpt.facets.flatMap(f => f.key !== 'fuel' ? [f] : [
    { key: 'gas', field: 'Fuel', label: 'Gas', shape: 'line' as const, scope: { field: 'fuelGroup', value: 'gas' }, labels: { gas: 'Gas' }, collapsed: true },
    { key: 'liquids', field: 'Fuel', label: 'Oil and NGL', shape: 'line' as const, scope: { field: 'fuelGroup', value: 'liquids' }, values: ['Oil', 'NGL'], collapsed: true },
  ]),
};
