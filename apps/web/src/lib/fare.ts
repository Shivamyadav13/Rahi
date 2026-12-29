/** Rough one-way fares in rupees: [fixed, per km]. Not quotes from any operator. */
const RATES: Record<string, readonly [number, number]> = {
  bus: [10, 1.5],
  metro: [10, 2],
  train: [5, 0.5],
  local: [5, 0.5],
  cab: [50, 18],
  car: [0, 9],
  bike: [0, 2.5],
  cycle: [0, 0],
  walk: [0, 0],
};

/** A low and high estimate, or null for a mode there is no rate for. */
export function fareRange(mode: string, km: number): [number, number] | null {
  const rate = RATES[mode];
  if (!rate) return null;
  const mid = rate[0] + rate[1] * km;
  return [Math.round((mid * 0.8) / 5) * 5, Math.round((mid * 1.25) / 5) * 5];
}
