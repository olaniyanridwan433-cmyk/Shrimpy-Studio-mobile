import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontWeights } from '../../src/theme';

// Five bottom tabs, matching the reference mockup:
// Home, Challenges, Create (character creator), Explore, Profile.
const TABS = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'challenges', title: 'Challenges', icon: 'trophy' },
  { name: 'create', title: 'Create', icon: 'color-palette' },
  { name: 'explore', title: 'Explore', icon: 'images' },
  { name: 'profile', title: 'Profile', icon: 'person' },
];

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: fontWeights.medium },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, height: 62, paddingBottom: 6 },
        // Unmount inactive tabs' heavy content to keep memory low on 2GB phones.
        lazy: true,
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color, size }) => <Ionicons name={t.icon} size={size} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
