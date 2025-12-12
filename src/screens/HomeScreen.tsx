import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRecentPhotos } from '../hooks/useRecentPhotos';
import { Photo } from '../types';

function formatTimestamp(timestamp: number | null): string {
  if (!timestamp) {
    return '';
  }
  return new Date(timestamp).toLocaleString();
}

export default function HomeScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const {
    photos,
    loading,
    refreshing,
    error,
    lastUpdated,
    isOffline,
    refresh,
  } = useRecentPhotos();

  const palette = useMemo(
    () => ({
      background: colorScheme === 'dark' ? '#0a0f1c' : '#eef2ff',
      card: colorScheme === 'dark' ? '#0f172a' : '#ffffff',
      cardBorder: colorScheme === 'dark' ? '#152544' : '#d9e0f3',
      text: colorScheme === 'dark' ? '#e2e8f0' : '#0f172a',
      subtext: colorScheme === 'dark' ? '#94a3b8' : '#475569',
      badgeOffline: '#f59e0b',
      badgeOnline: '#22c55e',
      badgeBg: colorScheme === 'dark' ? '#0f172a' : '#e0f2fe',
      shadow: colorScheme === 'dark' ? '#00000088' : '#0f172a26',
    }),
    [colorScheme],
  );

  const renderItem = useCallback(
    ({ item }: { item: Photo }) => {
      return (
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.card,
              borderColor: palette.cardBorder,
              shadowColor: palette.shadow,
            },
          ]}
        >
          <Image source={{ uri: item.url }} style={styles.image} />
          <View style={styles.overlay}>
            <Text
              numberOfLines={1}
              style={[styles.caption, { color: '#f8fafc' }]}
            >
              {item.title || 'Untitled'}
            </Text>
          </View>
        </View>
      );
    },
    [palette.card, palette.cardBorder, palette.text],
  );

  const keyExtractor = useCallback((item: Photo) => item.id, []);

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      {loading ? (
        <>
          <ActivityIndicator size="large" color="#0f766e" />
          <Text style={[styles.emptyText, { color: palette.subtext }]}>
            Loading photos…
          </Text>
        </>
      ) : (
        <Text style={[styles.emptyText, { color: palette.subtext }]}>
          {error || 'No photos to show yet.'}
        </Text>
      )}
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top - 12, 12),
          paddingBottom: insets.bottom + 12,
          backgroundColor: palette.background,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: palette.text }]}>
            Recent on Flickr
          </Text>
          <View
            style={[
              styles.badgePill,
              { backgroundColor: palette.badgeBg, borderColor: palette.cardBorder },
            ]}
          >
            <Text
              style={[
                styles.badge,
                { color: isOffline ? palette.badgeOffline : palette.badgeOnline },
              ]}
            >
              {isOffline ? 'Offline · cached' : 'Online · live'}
            </Text>
          </View>
        </View>
        <Text style={[styles.subtitle, { color: palette.subtext }]}>
          Updated: {formatTimestamp(lastUpdated) || 'loading…'}
        </Text>
      </View>

      <FlatList
        data={photos}
        keyExtractor={keyExtractor}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
  },
  badge: {
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 36,
  },
  row: {
    justifyContent: 'space-between',
  },
  card: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    width: '48%',
    borderWidth: 1,
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: '#0f172a',
  },
  caption: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontWeight: '700',
    fontSize: 14,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  emptyText: {
    marginTop: 8,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
});
