// What a pipeline carries, in readers' words. No runtime imports, so the Node prep script can load it.
//
// The pipeline files give a short `Fuel` label and, since December 2026, the backend sheet's own wording
// in `FuelDetail` ("oil, NGL", "petrochemicals - propylene"). A file without FuelDetail falls back to Fuel.
import type { ColorConfig, FacetConfig } from './config.ts';

type Get = (column: string, optional?: boolean) => string;

const OTHER = '#7a5c1e';
/** group -> line color, in legend order. Checked for color-blind readers as a set, every pair against
 *  every other; the three smallest groups share one color because a further one can't be told apart. */
export const FUEL_COLORS: Record<string, string> = {
  'Natural gas': '#2a78d6',
  'Crude oil': '#2b2b2b',
  'NGL': '#1baf7a',
  'Refined products': '#e8720c',
  'Petrochemicals': '#9c1f7e',
  'Condensate': OTHER,
  'CO2': OTHER,
  'Coke oven gas': OTHER,
};

/** a product listed under its group in the filter */
export const FUEL_PARENTS: Record<string, string> = {
  'LPG': 'NGL',
  'Naphtha': 'Refined products',
  'Propylene': 'Petrochemicals',
  'Ethylene': 'Petrochemicals',
  'Butadiene': 'Petrochemicals',
  'Butylenes': 'Petrochemicals',
  'Pyrolysis gasoline': 'Petrochemicals',
};

/** one fuel in the sheet's (or the file's) wording -> [group, product?] */
const NAMES: Record<string, string[]> = {
  'gas': ['Natural gas'],
  'natural gas': ['Natural gas'],
  'hydrogen': ['Hydrogen'],
  'coke oven gas': ['Coke oven gas'],
  'oil': ['Crude oil'],
  'crude oil': ['Crude oil'],
  'ngl': ['NGL'],
  'lpg': ['NGL', 'LPG'],
  'oil products': ['Refined products'],
  'refined products': ['Refined products'],
  'naphtha': ['Refined products', 'Naphtha'],
  'condensate': ['Condensate'],
  'co2': ['CO2'],
  'petrochemicals': ['Petrochemicals'],
};
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** every fuel a pipeline carries, as listed: "oil, NGL" -> [['Crude oil'], ['NGL']] */
function carried(get: Get): string[][] {
  const text = get('FuelDetail', true).trim() || get('Fuel', true).trim();
  return text.replace(/\s*\(only\)/gi, '').split(/,|;|\band\b/i).map(s => s.trim()).filter(Boolean).map(s => {
    const product = /^petrochemicals\s*-\s*(.+)$/i.exec(s);
    if (product) return ['Petrochemicals', capital(product[1].trim())];
    return NAMES[s.toLowerCase()] ?? [capital(s)];
  });
}

/** filter values: a pipeline counts under each fuel it carries, and a product under its group too */
export const fuelTags = (get: Get): string[] => [...new Set(carried(get).flat())];
/** the color group: the first fuel listed */
export const fuelGroup = (get: Get): string => carried(get)[0]?.[0] ?? '';
/** as shown to readers: "Crude oil, NGL" or "Petrochemicals (propylene)" */
export const fuelText = (get: Get): string => carried(get)
  .map(([group, product]) => (!product ? group : product === 'LPG' ? 'LPG' : `${group} (${product.toLowerCase()})`)).join(', ');

export const FUEL_VALUES = ['Natural gas', 'Crude oil', 'NGL', 'LPG', 'Refined products', 'Naphtha', 'Petrochemicals',
  'Ethylene', 'Propylene', 'Butadiene', 'Butylenes', 'Pyrolysis gasoline', 'Condensate', 'Hydrogen', 'CO2', 'Coke oven gas'];

/** the nested fuel filter; needs prep.tags and data.tags */
export const FUEL_FACET: FacetConfig = { key: 'fuel', field: 'tag', label: 'Fuel', values: FUEL_VALUES, parents: FUEL_PARENTS };
/** "color lines by fuel" */
export const FUEL_COLOR: ColorConfig = {
  field: 'FuelColor', label: 'Fuel', facet: 'fuel', values: FUEL_COLORS, other: OTHER,
  onDark: { 'Crude oil': '#d9d9d6' },
  note: 'A line that carries several fuels takes the color of the first one listed.',
};
