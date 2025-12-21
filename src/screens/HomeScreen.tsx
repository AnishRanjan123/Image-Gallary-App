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
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRecentPhotos } from '../hooks/useRecentPhotos';
import { Photo } from '../types';
import Icon from 'react-native-vector-icons/Ionicons';

function formatTimestamp(timestamp: number | null): string {
  if (!timestamp) {
    return '';
  }
  return new Date(timestamp).toLocaleString();
}

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

// ... (existing imports)

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Home'
>;

export default function HomeScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const {
    photos,
    loading,
    loadingMore,
    refreshing,
    error,
    lastUpdated,
    isOffline,
    refresh,
    loadMore,
  } = useRecentPhotos();

  // Palettes
  const palette = useMemo(() => {
    const isDark = colorScheme === 'dark';
    return {
      background: isDark ? '#0f172a' : '#f8fafc',
      text: isDark ? '#f1f5f9' : '#0f172a',
      subtext: isDark ? '#94a3b8' : '#64748b',
      cardBorder: isDark ? '#334155' : '#e2e8f0',
      badgeBg: isDark ? '#1e293b' : '#ffffff',
      badgeOnline: '#22c55e',
      badgeOffline: '#ef4444',
    };
  }, [colorScheme]);

  const renderItem = useCallback(
    ({ item }: { item: Photo }) => (
      <View style={[styles.card, { borderColor: palette.cardBorder }]}>
        <Image
          source={{ uri: item.url }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.overlay}>
          <Text style={[styles.caption, { color: '#fff' }]} numberOfLines={1}>
            {item.title}
          </Text>
        </View>
      </View>
    ),
    [palette],
  );

  const keyExtractor = useCallback((item: Photo) => item.id, []);

  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;
    return (
      <View style={{ paddingVertical: 20 }}>
        <ActivityIndicator size="small" />
      </View>
    );
  }, [loadingMore]);

  const renderEmpty = useCallback(() => {
    if (loading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" />
        </View>
      );
    }
    return (
      <View style={styles.emptyState}>
        <Text style={[styles.emptyText, { color: palette.text }]}>
          No photos found.
        </Text>
      </View>
    );
  }, [loading, palette]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 30,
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
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={[
                styles.badgePill,
                {
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.cardBorder,
                  marginRight: 12,
                },
              ]}
            >
              <Text
                style={[
                  styles.badge,
                  {
                    color: isOffline
                      ? palette.badgeOffline
                      : palette.badgeOnline,
                  },
                ]}
              >
                {isOffline ? 'Offline' : 'Online'}
              </Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Search')}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Icon name="search" size={24} color={palette.text} />
            </Pressable>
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
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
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
