// Every map, for the map menu (MapMenu). Keep in step with trackers/ and both index.html pages.
export interface MapLink { slug: string; label: string }

export const MAP_GROUPS: { label: string; maps: MapLink[] }[] = [
  { label: 'Pipelines', maps: [
    { slug: 'goit', label: 'GOIT (pipelines)' },
    { slug: 'ggit', label: 'GGIT (pipelines)' },
  ] },
  { label: 'Extraction', maps: [
    { slug: 'goget', label: 'GOGET' },
  ] },
  { label: 'Combined', maps: [
    { slug: 'ggit-goget', label: 'GGIT (pipelines) + GOGET' },
    { slug: 'ggit-goget-gogpt', label: 'GGIT (pipelines) + GOGET + GOGPT + GGIT (LNG terminals)' },
    { slug: 'explore-oil-and-gas', label: 'Explore oil and gas (every tracker)' },
    { slug: 'ggit-goit-goget-gogpt', label: 'GGIT (pipelines) + GOIT (pipelines) + GOGET + GOGPT + GGIT (LNG terminals)' },
  ] },
];
