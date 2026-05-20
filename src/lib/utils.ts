export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const MAJOR_CITIES: Record<string, { lat: number; lng: number; name: string; country: string }> = {
  // Europe
  "48.8566,2.3522": { lat: 48.8566, lng: 2.3522, name: "Paris", country: "France" },
  "51.5074,-0.1278": { lat: 51.5074, lng: -0.1278, name: "London", country: "UK" },
  "55.7558,37.6173": { lat: 55.7558, lng: 37.6173, name: "Moscow", country: "Russia" },
  "41.9028,12.4964": { lat: 41.9028, lng: 12.4964, name: "Rome", country: "Italy" },
  "52.5200,13.4050": { lat: 52.52, lng: 13.405, name: "Berlin", country: "Germany" },
  "40.4168,-3.7038": { lat: 40.4168, lng: -3.7038, name: "Madrid", country: "Spain" },
  "52.3676,4.9041": { lat: 52.3676, lng: 4.9041, name: "Amsterdam", country: "Netherlands" },
  "48.2082,16.3738": { lat: 48.2082, lng: 16.3738, name: "Vienna", country: "Austria" },
  "50.0755,14.4378": { lat: 50.0755, lng: 14.4378, name: "Prague", country: "Czech Republic" },
  "37.9838,23.7275": { lat: 37.9838, lng: 23.7275, name: "Athens", country: "Greece" },
  "41.0082,28.9784": { lat: 41.0082, lng: 28.9784, name: "Istanbul", country: "Turkey" },
  "59.3293,18.0686": { lat: 59.3293, lng: 18.0686, name: "Stockholm", country: "Sweden" },
  "38.7223,-9.1393": { lat: 38.7223, lng: -9.1393, name: "Lisbon", country: "Portugal" },
  "53.3498,-6.2603": { lat: 53.3498, lng: -6.2603, name: "Dublin", country: "Ireland" },
  "60.1699,24.9384": { lat: 60.1699, lng: 24.9384, name: "Helsinki", country: "Finland" },
  // Asia
  "35.6762,139.6503": { lat: 35.6762, lng: 139.6503, name: "Tokyo", country: "Japan" },
  "39.9042,116.4074": { lat: 39.9042, lng: 116.4074, name: "Beijing", country: "China" },
  "37.5665,126.9780": { lat: 37.5665, lng: 126.978, name: "Seoul", country: "South Korea" },
  "13.7563,100.5018": { lat: 13.7563, lng: 100.5018, name: "Bangkok", country: "Thailand" },
  "19.0760,72.8777": { lat: 19.076, lng: 72.8777, name: "Mumbai", country: "India" },
  "28.6139,77.2090": { lat: 28.6139, lng: 77.209, name: "Delhi", country: "India" },
  "31.2304,121.4737": { lat: 31.2304, lng: 121.4737, name: "Shanghai", country: "China" },
  "22.3193,114.1694": { lat: 22.3193, lng: 114.1694, name: "Hong Kong", country: "China" },
  "1.3521,103.8198": { lat: 1.3521, lng: 103.8198, name: "Singapore", country: "Singapore" },
  "25.2048,55.2708": { lat: 25.2048, lng: 55.2708, name: "Dubai", country: "UAE" },
  "3.1390,101.6869": { lat: 3.139, lng: 101.6869, name: "Kuala Lumpur", country: "Malaysia" },
  "21.0278,105.8342": { lat: 21.0278, lng: 105.8342, name: "Hanoi", country: "Vietnam" },
  "14.5995,120.9842": { lat: 14.5995, lng: 120.9842, name: "Manila", country: "Philippines" },
  "-6.2088,106.8456": { lat: -6.2088, lng: 106.8456, name: "Jakarta", country: "Indonesia" },
  "35.6895,51.3890": { lat: 35.6895, lng: 51.389, name: "Tehran", country: "Iran" },
  // North America
  "40.7128,-74.0060": { lat: 40.7128, lng: -74.006, name: "New York", country: "USA" },
  "37.7749,-122.4194": { lat: 37.7749, lng: -122.4194, name: "San Francisco", country: "USA" },
  "34.0522,-118.2437": { lat: 34.0522, lng: -118.2437, name: "Los Angeles", country: "USA" },
  "41.8781,-87.6298": { lat: 41.8781, lng: -87.6298, name: "Chicago", country: "USA" },
  "43.6532,-79.3832": { lat: 43.6532, lng: -79.3832, name: "Toronto", country: "Canada" },
  "19.4326,-99.1332": { lat: 19.4326, lng: -99.1332, name: "Mexico City", country: "Mexico" },
  "23.1136,-82.3666": { lat: 23.1136, lng: -82.3666, name: "Havana", country: "Cuba" },
  "45.5017,-73.5673": { lat: 45.5017, lng: -73.5673, name: "Montreal", country: "Canada" },
  "49.2827,-123.1207": { lat: 49.2827, lng: -123.1207, name: "Vancouver", country: "Canada" },
  // South America
  "-22.9068,-43.1729": { lat: -22.9068, lng: -43.1729, name: "Rio de Janeiro", country: "Brazil" },
  "-34.6037,-58.3816": { lat: -34.6037, lng: -58.3816, name: "Buenos Aires", country: "Argentina" },
  "-12.0464,-77.0428": { lat: -12.0464, lng: -77.0428, name: "Lima", country: "Peru" },
  "-33.4489,-70.6693": { lat: -33.4489, lng: -70.6693, name: "Santiago", country: "Chile" },
  "4.7110,-74.0721": { lat: 4.711, lng: -74.0721, name: "Bogota", country: "Colombia" },
  "-15.7939,-47.8828": { lat: -15.7939, lng: -47.8828, name: "Brasilia", country: "Brazil" },
  // Africa
  "30.0444,31.2357": { lat: 30.0444, lng: 31.2357, name: "Cairo", country: "Egypt" },
  "-33.9249,18.4241": { lat: -33.9249, lng: 18.4241, name: "Cape Town", country: "South Africa" },
  "-1.2921,36.8219": { lat: -1.2921, lng: 36.8219, name: "Nairobi", country: "Kenya" },
  "31.6295,-7.9811": { lat: 31.6295, lng: -7.9811, name: "Marrakech", country: "Morocco" },
  "6.5244,3.3792": { lat: 6.5244, lng: 3.3792, name: "Lagos", country: "Nigeria" },
  "-26.2041,28.0473": { lat: -26.2041, lng: 28.0473, name: "Johannesburg", country: "South Africa" },
  "9.0579,7.4951": { lat: 9.0579, lng: 7.4951, name: "Abuja", country: "Nigeria" },
  // Oceania
  "-33.8688,151.2093": { lat: -33.8688, lng: 151.2093, name: "Sydney", country: "Australia" },
  "-37.8136,144.9631": { lat: -37.8136, lng: 144.9631, name: "Melbourne", country: "Australia" },
  "-36.8485,174.7633": { lat: -36.8485, lng: 174.7633, name: "Auckland", country: "New Zealand" },
  "-41.2865,174.7762": { lat: -41.2865, lng: 174.7762, name: "Wellington", country: "New Zealand" },
};

export function findNearestCity(lat: number, lng: number): { name: string; country: string } | null {
  let nearest = null;
  let minDist = Infinity;

  for (const city of Object.values(MAJOR_CITIES)) {
    const dist = Math.sqrt((city.lat - lat) ** 2 + (city.lng - lng) ** 2);
    if (dist < minDist) {
      minDist = dist;
      nearest = city;
    }
  }

  // If too far from any known city, return a generic location
  if (minDist > 20) {
    return {
      name: `${lat.toFixed(1)}°, ${lng.toFixed(1)}°`,
      country: "Earth",
    };
  }

  return nearest ? { name: nearest.name, country: nearest.country } : null;
}
