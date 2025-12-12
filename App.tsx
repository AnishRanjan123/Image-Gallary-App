/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';

const DRAWER_WIDTH = 240;

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const drawerX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const colors = useMemo(
    () => ({
      background: isDarkMode ? '#0a0f1c' : '#eef2ff',
      header: '#0ea5e9',
      text: '#f8fafc',
      border: isDarkMode ? '#0b172e' : '#cbd5e1',
    }),
    [isDarkMode],
  );

  const openDrawer = () => {
    setIsDrawerOpen(true);
    Animated.timing(drawerX, {
      toValue: 0,
      duration: 180,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(drawerX, {
      toValue: -DRAWER_WIDTH,
      duration: 180,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setIsDrawerOpen(false);
      }
    });
  };

  const toggleDrawer = () => {
    if (isDrawerOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  };

  return (
    <>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <View style={[styles.appContainer, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.header,
              paddingTop: insets.top + 6,
            },
          ]}>
          <Pressable onPress={toggleDrawer} hitSlop={12} style={styles.menuButton}>
            <Text style={[styles.menuIcon, { color: colors.text }]}>☰</Text>
          </Pressable>
          <View style={{ flexDirection: 'column', flex: 1 }}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Home</Text>
            <Text style={[styles.headerSubtitle, { color: colors.text }]}>
              Fresh shots from Flickr
            </Text>
          </View>
        </View>

        <HomeScreen />

        {isDrawerOpen ? (
          <Pressable style={styles.backdrop} onPress={closeDrawer} />
        ) : null}

        <Animated.View
          style={[
            styles.drawer,
            {
              transform: [{ translateX: drawerX }],
              backgroundColor: colors.header,
              borderColor: colors.border,
            },
          ]}>
          <Text style={[styles.drawerTitle, { color: colors.text }]}>Navigation</Text>
          <Pressable style={styles.drawerItem} onPress={closeDrawer}>
            <Text style={[styles.drawerItemText, { color: colors.text }]}>Home</Text>
          </Pressable>
        </Animated.View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuButton: {
    padding: 6,
    marginRight: 12,
  },
  menuIcon: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 12,
    opacity: 0.9,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    paddingHorizontal: 16,
    paddingTop: 52,
    borderRightWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  drawerTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  drawerItem: {
    paddingVertical: 10,
  },
  drawerItemText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default App;
