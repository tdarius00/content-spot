import { useSyncExternalStore } from 'react';
import seed from '@/data/spots.json';
import type { Creator, Spot } from '@/types/spot';

/**
 * Local data layer. Everything a visitor adds lives in this browser only.
 * The functions below are the whole surface the UI uses, so a shared backend
 * (accounts, shared database, photo storage) can replace this file later.
 */

const KEY = 'content-spot.v1';

export interface Profile extends Creator {
  name: string;
}

interface State {
  userSpots: Spot[];
  liked: string[];
  profile: Profile;
}

const empty: State = { userSpots: [], liked: [], profile: { name: '' } };

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

let state: State = load();
const listeners = new Set<() => void>();

function commit(next: State) {
  const prev = state;
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    state = prev;
    throw new Error('This browser is out of storage space. Try a smaller photo.');
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore() {
  return useSyncExternalStore(subscribe, () => state);
}

const curated = seed as Spot[];

export function allSpots(s: State): Spot[] {
  return [...curated, ...s.userSpots].map((sp) => ({
    ...sp,
    likes: sp.likes + (s.liked.includes(sp.id) ? 1 : 0),
  }));
}

export function addSpot(spot: Omit<Spot, 'id' | 'likes' | 'createdAt' | 'source'>) {
  const full: Spot = {
    ...spot,
    id: crypto.randomUUID(),
    likes: 0,
    source: 'community',
    createdAt: new Date().toISOString(),
  };
  commit({ ...state, userSpots: [...state.userSpots, full] });
  return full;
}

export function deleteSpot(id: string) {
  commit({
    ...state,
    userSpots: state.userSpots.filter((s) => s.id !== id),
    liked: state.liked.filter((l) => l !== id),
  });
}

export function toggleLike(id: string) {
  const liked = state.liked.includes(id) ? state.liked.filter((l) => l !== id) : [...state.liked, id];
  commit({ ...state, liked });
}

export function saveProfile(profile: Profile) {
  commit({ ...state, profile });
}

export const POINTS = { spot: 50, exactPin: 25, like: 5 };

export function pointsOf(s: State) {
  const mine = allSpots(s).filter((sp) => sp.source === 'community');
  const total = mine.reduce(
    (sum, sp) => sum + POINTS.spot + (sp.pin === 'exact' ? POINTS.exactPin : 0) + sp.likes * POINTS.like,
    0,
  );
  const levels = [
    { at: 0, name: 'Scout' },
    { at: 150, name: 'Spotter' },
    { at: 500, name: 'Local guide' },
    { at: 1500, name: 'City expert' },
    { at: 5000, name: 'Legend' },
  ];
  const idx = levels.reduce((best, l, i) => (total >= l.at ? i : best), 0);
  return { total, level: levels[idx].name, next: levels[idx + 1], spots: mine.length };
}

export const handle = (h?: string) => (h ?? '').trim().replace(/^@/, '').replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, '');
