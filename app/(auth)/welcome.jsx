import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, Logo, TextField } from '../../src/components';
import { TAGLINE } from '../../src/config';
import { fontSizes, fontWeights, gradients, radii, shadows, spacing, useStyles } from '../../src/theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Welcome illustration built from simple shapes: no image files to download on slow connections.
function Hero() {
  const { colors, styles } = useStyles(makeStyles);
  return (
    <LinearGradient colors={gradients.splash} style={styles.hero}>
      <View style={[styles.blob, { top: 24, left: 28, width: 54, height: 54, backgroundColor: colors.pink }]} />
      <View style={[styles.blob, { top: 70, right: 36, width: 38, height: 38, backgroundColor: colors.orange }]} />
      <View style={[styles.blob, { bottom: 34, left: 60, width: 26, height: 26, backgroundColor: colors.lavender }]} />
      <View style={[styles.blob, { bottom: 20, right: 70, width: 64, height: 64, backgroundColor: colors.violet, opacity: 0.6 }]} />
      <Logo size={96} style={styles.logo} />
      <Text style={styles.brand}>Shrimpy Studio</Text>
      <Text style={styles.tag}>{TAGLINE}</Text>
    </LinearGradient>
  );
}

export default function Welcome() {
  const { colors, styles } = useStyles(makeStyles);
  const router = useRouter();
  const { requestOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onContinue() {
    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const res = await requestOtp(value);
      router.push({ pathname: '/(auth)/otp', params: { email: value, resend: String(res.resendInSeconds || 60) } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Hero />
          <View style={styles.card}>
            <Text style={styles.title}>Welcome!</Text>
            <Text style={styles.sub}>Sign in or create your account with just your email. No password needed.</Text>

            <TextField
              label="Email"
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              error={error}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="go"
              onSubmitEditing={onContinue}
              style={styles.field}
            />
            <Button title="Continue" onPress={onContinue} loading={busy} />

            <View style={styles.note}>
              <Ionicons name="mail-outline" size={18} color={colors.primary} />
              <Text style={styles.noteText}>We will email you a 6-digit code to confirm it is you. New here? Your account is created automatically.</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  hero: { height: 270, alignItems: 'center', justifyContent: 'center', borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden' },
  blob: { position: 'absolute', borderRadius: 999 },
  logo: { ...shadows.lifted },
  brand: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.white, marginTop: spacing.md },
  tag: { fontSize: fontSizes.sm, color: colors.lavender, marginTop: 4 },
  card: { marginHorizontal: spacing.lg, marginTop: -28, backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.xl, ...shadows.lifted },
  title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text },
  sub: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: 4, marginBottom: spacing.xl },
  field: { marginBottom: spacing.lg },
  note: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, backgroundColor: colors.lavenderSoft, borderRadius: radii.md, padding: spacing.md },
  noteText: { flex: 1, fontSize: fontSizes.xs, color: colors.textMuted, lineHeight: 18 },
});
