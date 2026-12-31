/** BestTime busyness: each value is 0-100 of the venue's own busiest hour, not a head count. */
export interface Busyness {
  /** 0 is Monday. */
  day: number;
  /** 24 values, from 6 AM to 5 AM. */
  hours: number[];
}

interface Forecast {
  venue_info?: { venue_lat?: number; venue_lon?: number; venue_lng?: number };
  analysis?: { day_info: { day_int: number }; day_raw: number[] }[];
}

/** The week from a forecast, or null if BestTime matched a different place or sent no data. */
export function readForecast(body: Forecast, at: { lat: number; lng: number }): Busyness[] | null {
  const info = body.venue_info ?? {};
  const lat = info.venue_lat;
  // BestTime sends venue_lon; parts of its documentation say venue_lng.
  const lng = info.venue_lon ?? info.venue_lng;
  if (lat === undefined || lng === undefined || !body.analysis?.length) return null;
  // About 2 km: a venue further away is another place with a similar name.
  if (Math.abs(lat - at.lat) > 0.02 || Math.abs(lng - at.lng) > 0.02) return null;
  return body.analysis.map((d) => ({ day: d.day_info.day_int, hours: d.day_raw }));
}

/** The forecast day and hour index for a moment, in India time, where a day starts at 6 AM. */
export function venueClock(now: Date): { day: number; index: number } {
  const shifted = new Date(now.getTime() + (5.5 - 6) * 3_600_000);
  return { day: (shifted.getUTCDay() + 6) % 7, index: shifted.getUTCHours() };
}
