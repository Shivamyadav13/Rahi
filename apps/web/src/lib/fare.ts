/**
 * One-way estimates in rupees, not quotes. App rides follow published estimates of Uber and Rapido
 * fares around Delhi; bus follows Delhi's fare slabs. Surge, tolls and city differ.
 */

/** [fixed, per km] */
const RATES: Record<string, readonly [number, number]> = {
  train: [5, 0.5],
  local: [5, 0.5],
  car: [0, 9],
  bike: [0, 2.5],
  cycle: [0, 0],
  walk: [0, 0],
};

const APP_RIDES = [
  { name: 'Bike taxi (Rapido / Uber Moto)', base: 20, perKm: 8 },
  { name: 'Auto (Rapido / Uber)', base: 35, perKm: 12 },
  { name: 'Cab (Uber Go / Rapido)', base: 60, perKm: 18 },
] as const;

const NCR = [11, 64] as const;

/** Cities with a metro: [lowest, highest] ticket. Approximate, and operators revise them. */
const METRO: Record<string, readonly [number, number]> = {
  delhi: NCR,
  ghaziabad: NCR,
  noida: NCR,
  'greater-noida': NCR,
  gurugram: NCR,
  faridabad: NCR,
  mumbai: [10, 80],
  bengaluru: [10, 90],
  chennai: [10, 50],
  kolkata: [5, 50],
  hyderabad: [11, 69],
  pune: [10, 35],
  nagpur: [10, 41],
  ahmedabad: [5, 40],
  jaipur: [6, 30],
  lucknow: [10, 60],
  kochi: [10, 60],
  agra: [10, 20],
  patna: [15, 30],
  kanpur: [10, 30],
};

/** A metro ticket estimate by distance, or null where the city has no metro. */
export function metroFare(cityId: string, km: number): [number, number] | null {
  const fares = METRO[cityId];
  if (!fares) return null;
  const [min, max] = fares;
  const mid = min + (max - min) * Math.min(km / 30, 1);
  return [Math.max(min, Math.round(mid * 0.85)), Math.min(max, Math.round(mid * 1.15))];
}

const to5 = (n: number) => Math.round(n / 5) * 5;

/** Bike taxi, auto and cab side by side. The top of each range allows for busy hours. */
export function appRides(km: number) {
  return APP_RIDES.map(({ name, base, perKm }) => {
    const mid = base + perKm * km;
    return { name, low: to5(mid * 0.9), high: to5(mid * 1.3) };
  });
}

/** A low and high estimate, or null for a mode there is no rate for. */
export function fareRange(mode: string, km: number): [number, number] | null {
  if (mode === 'bus') return km <= 4 ? [5, 10] : km <= 10 ? [10, 15] : [15, 25];
  const rate = RATES[mode];
  if (!rate) return null;
  const mid = rate[0] + rate[1] * km;
  return [to5(mid * 0.8), to5(mid * 1.25)];
}
