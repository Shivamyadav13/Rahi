import type { City, Corridor, ForecastTarget, Place } from '@rahi/core';
import { CITIES } from './cities';
import { CORRIDORS } from './corridors';
import { KIND_DEFAULTS, PLACES } from './places';

export { CITIES } from './cities';
export { CORRIDORS } from './corridors';
export { PLACES } from './places';
export { NCR_CITY_IDS, travelArea } from './ncr';
export { PROFILES, HOURS, gaussianCurve, closedOutside, type Peak } from './curves';
export { holidaysFor } from './holidays';
export {
  GUJARAT,
  MUMBAI,
  MAHARASHTRA,
  MEDIA,
  HIDDEN_SPOTS,
  HIDDEN_HASHTAGS,
  getMedia,
  type Photo,
  type PlaceMedia,
} from './gujarat';

const placeById = new Map(PLACES.map((p) => [p.id, p]));
const corridorById = new Map(CORRIDORS.map((c) => [c.id, c]));
const cityById = new Map(CITIES.map((c) => [c.id, c]));

export const getCity = (id: string): City | undefined => cityById.get(id);
/** A place added from the admin panel, as it is stored. */
export interface CustomPlace {
  id: string;
  cityId: string;
  name: string;
  kind: string;
  lat: number;
  lng: number;
}

export const PLACE_KINDS = Object.keys(KIND_DEFAULTS);

let added = new Map<string, Place>();

/** Replaces the admin's places. A built-in place of the same id always wins. */
export function setCustomPlaces(list: readonly CustomPlace[]): void {
  added = new Map(
    list
      .filter((p) => PLACE_KINDS.includes(p.kind) && !placeById.has(p.id))
      .map((p) => {
        const kind = p.kind as Place['kind'];
        return [
          p.id,
          { ...KIND_DEFAULTS[kind], appCapacity: 300, typicalPlansPeak: 20, ...p, kind },
        ];
      }),
  );
}

export const getPlace = (id: string): Place | undefined => placeById.get(id) ?? added.get(id);
export const getCorridor = (id: string): Corridor | undefined => corridorById.get(id);

/** A destination or a corridor: anything with a forecast. */
export const getTarget = (id: string): ForecastTarget | undefined =>
  getPlace(id) ?? corridorById.get(id);

export const placesIn = (cityId: string): Place[] =>
  [...PLACES, ...added.values()].filter((p) => p.cityId === cityId);
export const corridorsIn = (cityId: string): Corridor[] =>
  CORRIDORS.filter((c) => c.cityId === cityId);
