import React, { useCallback, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePhotoSearch } from '../hooks/usePhotoSearch';
import { Photo } from '../types';
import { useNavigation } from '@react-navigation/native';

export default function SearchScreen(): React.JSX.Element {
    const insets = useSafeAreaInsets();
    const colorScheme = useColorScheme();
    const navigation = useNavigation();
    const {
        photos,
        loading,
        loadingMore,
        error,
        search,
        loadMore,
        retry,
    } = usePhotoSearch();

    const [searchText, setSearchText] = useState('');

    const palette = useMemo(
        () => ({
            background: colorScheme === 'dark' ? '#0a0f1c' : '#eef2ff',
            card: colorScheme === 'dark' ? '#0f172a' : '#ffffff',
            cardBorder: colorScheme === 'dark' ? '#152544' : '#d9e0f3',
            text: colorScheme === 'dark' ? '#e2e8f0' : '#0f172a',
            subtext: colorScheme === 'dark' ? '#94a3b8' : '#475569',
            inputBg: colorScheme === 'dark' ? '#1e293b' : '#ffffff',
            inputBorder: colorScheme === 'dark' ? '#334155' : '#cbd5e1',
            primary: '#0ea5e9',
            errorBg: '#ef4444',
            errorText: '#ffffff',
        }),
        [colorScheme],
    );

    const handleSearch = () => {
        search(searchText);
    };

    const renderItem = useCallback(
        ({ item }: { item: Photo }) => {
            return (
                <View
                    style={[
                        styles.card,
                        {
                            backgroundColor: palette.card,
                            borderColor: palette.cardBorder,
                        },
                    ]}
                >
                    <Image source={{ uri: item.url }} style={styles.image} />
                </View>
            );
        },
        [palette.card, palette.cardBorder],
    );

    const keyExtractor = useCallback((item: Photo) => item.id, []);

    const renderFooter = () => {
        if (!loadingMore) return <View style={{ height: 20 }} />;
        return (
            <View style={{ paddingVertical: 20 }}>
                <ActivityIndicator size="small" color={palette.text} />
            </View>
        );
    };

    const renderEmpty = () => {
        if (loading) {
            return (
                <View style={styles.emptyState}>
                    <ActivityIndicator size="large" color={palette.primary} />
                    <Text style={[styles.emptyText, { color: palette.subtext }]}>Searching...</Text>
                </View>
            )
        }
        return (
            <View style={styles.emptyState}>
                <Text style={[styles.emptyText, { color: palette.subtext }]}>
                    {photos.length === 0 && !error ? 'Type to search photos' : ''}
                </Text>
            </View>
        );
    }

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: palette.background,
                },
            ]}
        >
            <View style={[styles.header, { paddingTop: insets.top, backgroundColor: palette.card, borderBottomColor: palette.cardBorder }]}>
                <View style={styles.searchRow}>
                    <Pressable onPress={() => navigation.goBack()} style={{ padding: 8, marginRight: 4 }}>
                        <Text style={{ fontSize: 24, color: palette.text }}>←</Text>
                    </Pressable>
                    <TextInput
                        style={[styles.input, { backgroundColor: palette.inputBg, borderColor: palette.inputBorder, color: palette.text }]}
                        placeholder="Search Flickr..."
                        placeholderTextColor={palette.subtext}
                        value={searchText}
                        onChangeText={setSearchText}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                    />
                    <Pressable onPress={handleSearch} style={[styles.searchButton, { backgroundColor: palette.primary }]}>
                        <Text style={styles.searchButtonText}>Search</Text>
                    </Pressable>
                </View>
            </View>

            <FlatList
                data={photos}
                keyExtractor={keyExtractor}
                numColumns={3}
                contentContainerStyle={styles.listContent}
                renderItem={renderItem}
                ListEmptyComponent={renderEmpty}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
            />

            {error ? (
                <View style={[styles.snackbar, { backgroundColor: palette.errorBg, bottom: insets.bottom + 20 }]}>
                    <Text style={[styles.snackbarText, { color: palette.errorText }]}>{error}</Text>
                    <Pressable onPress={retry}>
                        <Text style={[styles.retryText, { color: palette.errorText }]}>RETRY</Text>
                    </Pressable>
                </View>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 12,
    },
    input: {
        flex: 1,
        height: 44,
        borderRadius: 8,
        borderWidth: 1,
        paddingHorizontal: 12,
        fontSize: 16,
    },
    searchButton: {
        height: 44,
        paddingHorizontal: 20,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchButtonText: {
        color: 'white',
        fontWeight: '600',
    },
    listContent: {
        padding: 2,
    },
    card: {
        flex: 1 / 3,
        aspectRatio: 1,
        margin: 1,
        borderWidth: 1,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyText: {
        marginTop: 8,
    },
    snackbar: {
        position: 'absolute',
        left: 20,
        right: 20,
        padding: 16,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    snackbarText: {
        fontWeight: '600',
    },
    retryText: {
        fontWeight: '800',
        marginLeft: 10,
    }
});
