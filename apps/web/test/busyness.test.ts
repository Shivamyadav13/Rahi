import { describe, expect, it } from 'vitest';
import { readForecast, venueClock } from '../src/lib/busyness';

const body = {
  venue_info: { venue_lat: 27.175, venue_lng: 78.042 },
  analysis: [{ day_info: { day_int: 0 }, day_raw: [10, 20] }],
};

describe('BestTime busyness', () => {
  it('keeps a forecast for the right place only', () => {
    expect(readForecast(body, { lat: 27.175, lng: 78.042 })).toEqual([{ day: 0, hours: [10, 20] }]);
    expect(readForecast(body, { lat: 26.9, lng: 75.8 })).toBeNull();
  });

  it('counts the early morning as the night before', () => {
    // 3 AM on Tuesday in India belongs to Monday.
    expect(venueClock(new Date('2027-01-04T21:30:00Z'))).toEqual({ day: 0, index: 21 });
  });
});
