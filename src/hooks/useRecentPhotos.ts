import { useCallback, useEffect, useMemo, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { fetchRecentPhotos } from '../api/flickr';
import { loadCachedPhotos, saveCachedPhotos } from '../storage/photoCache';
import { Photo } from '../types';

type HookState = {
  photos: Photo[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  lastUpdated: number | null;
  isOffline: boolean;
  refresh: () => Promise<void>;
};

const buildSignature = (items: Photo[]): string =>
  items.map(item => item.id).join('|');

export function useRecentPhotos(): HookState {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [signature, setSignature] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const cached = await loadCachedPhotos();
      if (!active) {
        return;
      }

      if (cached) {
        setPhotos(cached.photos);
        setSignature(cached.signature);
        setLastUpdated(cached.savedAt);
      }

      await refresh();
    };

    const unsubscribe = NetInfo.addEventListener(state => {
      const connected =
        state.isInternetReachable === false
          ? false
          : Boolean(state.isConnected);
      setIsOffline(!connected);
    });

    void bootstrap();

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);

    try {
      const fresh = await fetchRecentPhotos();
      const newSignature = buildSignature(fresh);

      if (newSignature !== signature) {
        setPhotos(fresh);
        setSignature(newSignature);
        setLastUpdated(Date.now());
        await saveCachedPhotos(fresh, newSignature);
      } else if (lastUpdated) {
        setLastUpdated(Date.now());
      }
    } catch (err) {
      setError('Unable to fetch latest photos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [lastUpdated, signature]);

  return useMemo(
    () => ({
      photos,
      loading,
      refreshing,
      error,
      lastUpdated,
      isOffline,
      refresh,
    }),
    [photos, loading, refreshing, error, lastUpdated, isOffline, refresh],
  );
}

