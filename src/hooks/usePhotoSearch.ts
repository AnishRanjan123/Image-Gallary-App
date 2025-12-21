import { useCallback, useState } from 'react';
import { searchPhotos } from '../api/flickr';
import { Photo } from '../types';

type SearchState = {
    photos: Photo[];
    loading: boolean;
    loadingMore: boolean;
    error: string | null;
    hasMore: boolean;
    search: (text: string) => Promise<void>;
    loadMore: () => Promise<void>;
    retry: () => Promise<void>;
};

export function usePhotoSearch(): SearchState {
    const [photos, setPhotos] = useState<Photo[]>([]);
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);

    const search = useCallback(async (text: string) => {
        if (!text.trim()) return;

        setLoading(true);
        setError(null);
        setQuery(text);
        setPage(1);
        setPhotos([]);

        try {
            const results = await searchPhotos(text, 1);
            setPhotos(results);
            setHasMore(true);
        } catch (err) {
            setError('Failed to search photos');
        } finally {
            setLoading(false);
        }
    }, []);

    const loadMore = useCallback(async () => {
        if (loading || loadingMore || !hasMore || !query) return;

        setLoadingMore(true);
        try {
            const nextPage = page + 1;
            const results = await searchPhotos(query, nextPage);

            if (results.length > 0) {
                setPhotos(prev => [...prev, ...results]);
                setPage(nextPage);
            } else {
                setHasMore(false);
            }
        } catch (err) {
            // Optional: show snackbar or transient error
        } finally {
            setLoadingMore(false);
        }
    }, [loading, loadingMore, hasMore, query, page]);

    const retry = useCallback(async () => {
        if (query) {
            if (page === 1) {
                await search(query);
            } else {
                await loadMore();
            }
        }
    }, [query, page, search, loadMore]);

    return {
        photos,
        loading,
        loadingMore,
        error,
        hasMore,
        search,
        loadMore,
        retry,
    };
}
