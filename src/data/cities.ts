export interface City {
  slug: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  zoom: number;
  /** curated starter spots are loaded for this city */
  live: boolean;
}

export const CITIES: City[] = [
  { slug: 'new-york', name: 'New York', country: 'USA', lat: 40.742, lng: -73.989, zoom: 12, live: true },
  { slug: 'barcelona', name: 'Barcelona', country: 'Spain', lat: 41.392, lng: 2.165, zoom: 13, live: true },
  { slug: 'gandia', name: 'Gandia', country: 'Spain', lat: 38.982, lng: -0.172, zoom: 13, live: true },
  { slug: 'pecs', name: 'Pécs', country: 'Hungary', lat: 46.0785, lng: 18.2325, zoom: 14, live: true },
  { slug: 'paris', name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522, zoom: 12, live: true },
  { slug: 'london', name: 'London', country: 'UK', lat: 51.5074, lng: -0.1278, zoom: 12, live: true },
  { slug: 'rome', name: 'Rome', country: 'Italy', lat: 41.9028, lng: 12.4964, zoom: 13, live: true },
  { slug: 'lisbon', name: 'Lisbon', country: 'Portugal', lat: 38.7223, lng: -9.1393, zoom: 13, live: true },
  { slug: 'amsterdam', name: 'Amsterdam', country: 'Netherlands', lat: 52.3676, lng: 4.9041, zoom: 13, live: true },
  { slug: 'santorini', name: 'Santorini', country: 'Greece', lat: 36.3932, lng: 25.4615, zoom: 12, live: true },
  { slug: 'budapest', name: 'Budapest', country: 'Hungary', lat: 47.4979, lng: 19.0402, zoom: 13, live: true },
  { slug: 'istanbul', name: 'Istanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784, zoom: 12, live: true },
  { slug: 'dubai', name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, zoom: 11, live: true },
  { slug: 'bali', name: 'Bali', country: 'Indonesia', lat: -8.4095, lng: 115.1889, zoom: 10, live: true },
  { slug: 'tokyo', name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, zoom: 11, live: true },
  { slug: 'bangkok', name: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018, zoom: 12, live: true },
  { slug: 'seoul', name: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.978, zoom: 12, live: true },
  { slug: 'singapore', name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, zoom: 12, live: true },
  { slug: 'los-angeles', name: 'Los Angeles', country: 'USA', lat: 34.0522, lng: -118.2437, zoom: 11, live: true },
  { slug: 'miami', name: 'Miami', country: 'USA', lat: 25.7617, lng: -80.1918, zoom: 12, live: true },
  { slug: 'tulum', name: 'Tulum & Cancún', country: 'Mexico', lat: 20.2114, lng: -87.4654, zoom: 10, live: true },
  { slug: 'marrakech', name: 'Marrakech', country: 'Morocco', lat: 31.6295, lng: -7.9811, zoom: 13, live: true },
];

export const cityBySlug = (slug?: string | null) => CITIES.find((c) => c.slug === slug);
