import { describe, expect, it } from 'vitest';
import { getPlace, placesIn, setCustomPlaces } from '../src';

describe('places added from the admin panel', () => {
  it('appear in their city and can be removed again', () => {
    const place = { id: 'test-spot-sehore', cityId: 'sehore', name: 'Test Spot', kind: 'temple' };
    setCustomPlaces([{ ...place, lat: 23.2, lng: 77.08 }]);
    expect(getPlace(place.id)?.appCapacity).toBe(300);
    expect(placesIn('sehore').map((p) => p.id)).toContain(place.id);
    setCustomPlaces([]);
    expect(getPlace(place.id)).toBeUndefined();
  });
});
