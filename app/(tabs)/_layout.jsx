import React from 'react';
import { Tabs, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontWeights, useTheme } from '../../src/theme';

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
  // Only the Tutorials tab follows the phone's dark setting, so the bar under it matches that screen.
  const theme = useTheme();
  const segments = useSegments();
  const themed = segments[1] === 'tutorials' && theme.isDark;
  const bar = themed ? theme.colors : colors;
  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: bar.primary,
        tabBarInactiveTintColor: bar.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: fontWeights.medium },
        tabBarStyle: { backgroundColor: themed ? bar.surface : colors.white, borderTopColor: bar.border, height: 62, paddingBottom: 6 },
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
