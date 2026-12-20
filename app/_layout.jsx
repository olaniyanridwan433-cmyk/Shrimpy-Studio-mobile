import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { colors, useTheme } from '../src/theme';

// Keeps navigation in step with the session: signed-out users can only see the (auth) group,
// signed-in users are moved out of it. The splash screen makes the very first decision itself.
function SessionGate() {
  const { status } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;
    const first = segments[0];
    if (first === undefined) return; // splash decides where to go on launch
    const inAuth = first === '(auth)';
    if (status === 'signedOut' && !inAuth) router.replace('/(auth)/welcome');
    else if (status === 'signedIn' && inAuth) router.replace('/(tabs)/home');
  }, [status, segments, router]);

  return null;
}

export default function RootLayout() {
  // Tutorial screens follow the phone's light/dark setting; this stops a white flash behind them in dark mode.
  const tutorialBg = useTheme().colors.background;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <SessionGate />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="challenge/[id]" />
          <Stack.Screen name="submit/[challengeId]" />
          <Stack.Screen name="artwork/[id]" />
          <Stack.Screen name="tutorial/[id]" options={{ contentStyle: { backgroundColor: tutorialBg } }} />
          <Stack.Screen name="tutorial/edit/[id]" options={{ contentStyle: { backgroundColor: tutorialBg } }} />
          <Stack.Screen name="user/[id]" />
          <Stack.Screen name="leaderboard" />
          <Stack.Screen name="settings" />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
