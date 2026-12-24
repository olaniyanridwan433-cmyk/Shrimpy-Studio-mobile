import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fontWeights, useTheme } from '../../src/theme';

// Five bottom tabs, matching the reference mockup:
// Home, Challenges, Tutorials (Community Tutorials), Explore, Profile.
const TABS = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'challenges', title: 'Challenges', icon: 'trophy' },
  { name: 'tutorials', title: 'Tutorials', icon: 'school' },
  { name: 'explore', title: 'Explore', icon: 'images' },
  { name: 'profile', title: 'Profile', icon: 'person' },
];

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: fontWeights.medium },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 62, paddingBottom: 6 },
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
