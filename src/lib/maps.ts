// Every map, for the map menu (MapMenu). Keep in step with trackers/ and both index.html pages.
export interface MapLink { slug: string; label: string }

export const MAP_GROUPS: { label: string; maps: MapLink[] }[] = [
  { label: 'Pipelines', maps: [
    { slug: 'gpt', label: 'GPT (pipelines)' },
    { slug: 'pipelines', label: 'All pipelines' },
    { slug: 'gpt-liquids', label: 'GPT (liquids)' },
    { slug: 'gpt-gas', label: 'GPT (gas)' },
  ] },
  { label: 'Extraction', maps: [
    { slug: 'goget', label: 'GOGET' },
  ] },
  { label: 'Combined', maps: [
    { slug: 'ggit-goget', label: 'GPT (gas) + GOGET' },
    { slug: 'ggit-goget-gogpt', label: 'GPT (gas) + GOGET + GOGPT + GGIT (LNG terminals)' },
    { slug: 'explore-oil-and-gas', label: 'Explore oil and gas pipelines' },
    { slug: 'ggit-goit-goget-gogpt', label: 'GPT (gas) + GPT (liquids) + GOGET + GOGPT + GGIT (LNG terminals)' },
  ] },
];
