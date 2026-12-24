import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { ThemeProvider, useTheme } from '../src/theme';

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

function ThemedStack() {
  const { colors, isDark } = useTheme();
  const contentStyle = { backgroundColor: colors.background };
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AuthProvider>
        <SessionGate />
        <Stack screenOptions={{ headerShown: false, contentStyle, animation: 'slide_from_right' }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="challenge/[id]" />
          <Stack.Screen name="submit/[challengeId]" />
          <Stack.Screen name="artwork/[id]" />
          <Stack.Screen name="showcase/new" />
          <Stack.Screen name="tutorial/[id]" />
          <Stack.Screen name="tutorial/edit/[id]" />
          <Stack.Screen name="user/[id]" />
          <Stack.Screen name="leaderboard" />
          <Stack.Screen name="settings" />
        </Stack>
      </AuthProvider>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedStack />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
