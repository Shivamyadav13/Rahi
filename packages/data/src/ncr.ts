/** Delhi NCR is one travel area: a journey may start in one of these and end in another. */
export const NCR_CITY_IDS = [
  'delhi',
  'noida',
  'greater-noida',
  'gurugram',
  'faridabad',
  'ghaziabad',
];

/** The cities a journey from this city may end in, itself included. */
export const travelArea = (cityId: string): string[] =>
  NCR_CITY_IDS.includes(cityId) ? NCR_CITY_IDS : [cityId];
