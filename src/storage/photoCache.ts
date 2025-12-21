import AsyncStorage from '@react-native-async-storage/async-storage';
import { Photo } from '../types';

const CACHE_KEY = 'recent_photos_v1';

export type CachedPhotos = {
  photos: Photo[];
  savedAt: number;
  signature: string;
};

export async function loadCachedPhotos(): Promise<CachedPhotos | null> {
  const cached = await AsyncStorage.getItem(CACHE_KEY);
  if (!cached) {
    return null;
  }

  try {
    return JSON.parse(cached) as CachedPhotos;
  } catch {
    return null;
  }
}

export async function saveCachedPhotos(
  photos: Photo[],
  signature: string,
): Promise<void> {
  const payload: CachedPhotos = {
    photos,
    signature,
    savedAt: Date.now(),
  };

  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(payload));
}




