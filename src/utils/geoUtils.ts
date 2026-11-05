export interface Coordinates {
  latitude: number;
  longitude: number;
}

export const PUNJAB_CITY_COORDINATES: Record<string, Coordinates> = {
  Ludhiana: { latitude: 30.9010, longitude: 75.8573 },
  Chandigarh: { latitude: 30.7333, longitude: 76.7794 },
  Amritsar: { latitude: 31.6340, longitude: 74.8723 },
  Jalandhar: { latitude: 31.3260, longitude: 75.5762 },
  Patiala: { latitude: 30.3398, longitude: 76.3869 },
  Bathinda: { latitude: 30.2110, longitude: 74.9455 },
  Mohali: { latitude: 30.7046, longitude: 76.7179 },
  Hoshiarpur: { latitude: 31.5273, longitude: 75.9149 }
};

/**
 * Calculates Haversine distance in kilometers between two points
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10; // 1 decimal place (e.g. 2.4 km)
}

/**
 * Format distance string
 */
export function formatDistance(distanceKm?: number): string {
  if (distanceKm === undefined || isNaN(distanceKm)) return '';
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

/**
 * Approximate city from coordinates (nearest Punjab city)
 */
export function findNearestCity(lat: number, lon: number): { city: string; distanceKm: number } {
  let nearestCity = 'Ludhiana';
  let minDistance = Infinity;

  for (const [cityName, coords] of Object.entries(PUNJAB_CITY_COORDINATES)) {
    const dist = calculateDistanceKm(lat, lon, coords.latitude, coords.longitude);
    if (dist < minDistance) {
      minDistance = dist;
      nearestCity = cityName;
    }
  }

  return { city: nearestCity, distanceKm: minDistance };
}
