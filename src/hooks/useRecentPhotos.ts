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

// Combine everything into a single clean hook
export function useRecentPhotos(): HookState & { loadMore: () => void; loadingMore: boolean } {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [signature, setSignature] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const connected =
        state.isInternetReachable === false
          ? false
          : Boolean(state.isConnected);
      setIsOffline(!connected);
    });

    const bootstrap = async () => {
      const cached = await loadCachedPhotos();
      if (cached) {
        setPhotos(cached.photos);
        setSignature(cached.signature);
        setLastUpdated(cached.savedAt);
        setLoading(false);
      }
      refresh();
    };

    bootstrap();

    return unsubscribe;
  }, []);

  const refresh = useCallback(async () => {
    if (isOffline) return;
    setRefreshing(true);
    setError(null);
    try {
      const fresh = await fetchRecentPhotos(1);
      const newSignature = buildSignature(fresh);

      setPhotos(fresh);
      setSignature(newSignature);
      setLastUpdated(Date.now());
      setPage(1);
      setHasMore(true);
      await saveCachedPhotos(fresh, newSignature);
    } catch (err) {
      setError('Unable to fetch latest photos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isOffline]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || refreshing || !hasMore || isOffline) return;

    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const morePhotos = await fetchRecentPhotos(nextPage);
      if (morePhotos.length > 0) {
        setPhotos(prev => [...prev, ...morePhotos]);
        setPage(nextPage);
      } else {
        setHasMore(false);
      }
    } catch (e) {
      // quiet fail
    } finally {
      setLoadingMore(false);
    }
  }, [loading, loadingMore, refreshing, hasMore, isOffline, page]);

  return {
    photos,
    loading,
    loadingMore,
    refreshing,
    error,
    lastUpdated,
    isOffline,
    refresh,
    loadMore,
  };
}
