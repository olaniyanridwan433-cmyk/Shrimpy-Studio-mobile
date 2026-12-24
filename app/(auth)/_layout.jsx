import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '../../src/theme';

// Auth group: welcome (email entry) -> otp (code verification).
export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
      <Stack.Screen name="otp" />
    </Stack>
  );
}
