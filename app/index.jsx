import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/auth/AuthContext';
import { Button, Logo } from '../src/components';
import { TAGLINE } from '../src/config';
import { fontSizes, fontWeights, gradients, useStyles } from '../src/theme';

const MIN_SPLASH_MS = 1400;

// Splash: shows the brand while AuthContext checks the stored session, then routes on the result.
export default function Splash() {
  const { styles } = useStyles(makeStyles);
  const router = useRouter();
  const { status, bootError, retryBoot } = useAuth();
  const pulse = useRef(new Animated.Value(0)).current;
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    // Native driver keeps the animation off the JS thread on low-end phones.
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    const timer = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => {
      loop.stop();
      clearTimeout(timer);
    };
  }, [pulse]);

  useEffect(() => {
    if (!minElapsed || bootError) return;
    if (status === 'signedIn') router.replace('/(tabs)/home');
    else if (status === 'signedOut') router.replace('/(auth)/welcome');
  }, [minElapsed, status, bootError, router]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  return (
    <LinearGradient colors={gradients.splash} style={styles.fill}>
      <View style={styles.center}>
        <Animated.View style={[styles.logo, { transform: [{ scale }] }]}>
          <Logo size={104} />
        </Animated.View>
        <Text style={styles.name}>Shrimpy Studio</Text>
        <Text style={styles.tagline}>{TAGLINE}</Text>

        {bootError ? (
          <View style={styles.error} accessibilityLiveRegion="polite">
            <Text style={styles.errorText}>{bootError.message}</Text>
            <Button title="Try again" variant="secondary" onPress={retryBoot} style={styles.retry} />
          </View>
        ) : null}
      </View>
    </LinearGradient>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { marginBottom: 20 },
  name: { fontSize: fontSizes.xxl, fontWeight: fontWeights.heavy, color: colors.white },
  tagline: { fontSize: fontSizes.sm, color: colors.lavender, marginTop: 8 },
  error: { marginTop: 32, alignItems: 'center', alignSelf: 'stretch' },
  errorText: { color: colors.white, textAlign: 'center', marginBottom: 12 },
  retry: { alignSelf: 'stretch' },
});
