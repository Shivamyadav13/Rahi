import { describe, expect, it } from 'vitest';
import { appRides, fareRange, metroFare } from '../src/lib/fare';

describe('fare estimates', () => {
  it('has a price for every way of travelling the planner can suggest', () => {
    for (const mode of ['local', 'metro', 'bus', 'road'] as const) {
      if (mode === 'road') expect(appRides(5)).toHaveLength(3);
      else if (mode === 'metro') expect(metroFare('delhi', 5)).not.toBeNull();
      else expect(fareRange(mode, 5)).not.toBeNull();
    }
  });
});
