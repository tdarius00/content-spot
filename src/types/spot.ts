export const CATEGORIES = [
  { id: 'photo', label: 'Photo spot', color: '#FF4B2B' },
  { id: 'view', label: 'Viewpoint', color: '#2563EB' },
  { id: 'sunset', label: 'Sunset', color: '#F59E0B' },
  { id: 'architecture', label: 'Architecture', color: '#7C3AED' },
  { id: 'nature', label: 'Nature & parks', color: '#16A34A' },
  { id: 'beach', label: 'Beach', color: '#0891B2' },
  { id: 'food', label: 'Viral food', color: '#DB2777' },
  { id: 'nightlife', label: 'Bars & rooftops', color: '#111827' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const BEST_TIMES = {
  sunrise: 'Sunrise',
  morning: 'Early morning',
  day: 'Daytime',
  golden: 'Golden hour',
  sunset: 'Sunset',
  night: 'After dark',
  any: 'Any time',
} as const;
export type BestTime = keyof typeof BEST_TIMES;

export const CROWD = { 1: 'Usually quiet', 2: 'Busy at peak hours', 3: 'Packed / expect a line' } as const;
export type Crowd = 1 | 2 | 3;

export interface Creator {
  name: string;
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  facebook?: string;
}

export interface Spot {
  id: string;
  name: string;
  /** city slug from data/cities, or free text for community spots elsewhere */
  city: string;
  cityName: string;
  country: string;
  /** where to STAND, not what you are looking at */
  lat: number;
  lng: number;
  category: CategoryId;
  description: string;
  /** how to find the exact standpoint */
  howToFind?: string;
  /** compass bearing the camera points at, 0 = north */
  facing?: number;
  bestTime?: BestTime;
  crowd?: Crowd;
  cost?: 'free' | 'paid';
  costNote?: string;
  photoUrl?: string;
  photoCredit?: string;
  photoCreditUrl?: string;
  /** links to original Instagram / TikTok / YouTube posts shot here; shown with the platform's own embed */
  posts?: string[];
  creator?: Creator;
  source: 'curated' | 'community';
  /** exact = GPS read from the original photo or confirmed on site; approx = placed from maps and public write-ups */
  pin: 'exact' | 'approx';
  likes: number;
  createdAt: string;
}

export function categoryOf(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}
