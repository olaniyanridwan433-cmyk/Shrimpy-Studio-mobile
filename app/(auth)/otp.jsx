import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, ScreenHeader } from '../../src/components';
import { fontSizes, fontWeights, radii, spacing, useStyles } from '../../src/theme';

const LENGTH = 6;

const MESSAGES = {
  OTP_INVALID: 'That code is not correct. Check your email and try again.',
  OTP_EXPIRED: 'This code has expired. Tap "Resend code" to get a new one.',
  OTP_LOCKED: 'Too many wrong attempts. Request a new code to try again.',
  RATE_LIMITED: 'Too many attempts. Please wait a few minutes and try again.',
  NETWORK: 'No connection. Check your internet and try again.',
};

export default function Otp() {
  const { styles } = useStyles(makeStyles);
  const router = useRouter();
  const { email, resend } = useLocalSearchParams();
  const { requestOtp, verifyOtp } = useAuth();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [seconds, setSeconds] = useState(Number(resend) > 0 ? Number(resend) : 60);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!email) router.replace('/(auth)/welcome');
  }, [email, router]);

  // Resend countdown.
  useEffect(() => {
    if (seconds <= 0) return undefined;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const onChange = useCallback((text) => {
    // One hidden input receives typing, pasting and SMS autofill; the six boxes just display it.
    setCode(text.replace(/\D/g, '').slice(0, LENGTH));
    setError('');
  }, []);

  async function onVerify() {
    if (code.length !== LENGTH) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await verifyOtp(String(email), code);
      // SessionGate moves the user to Home as soon as the session is stored.
    } catch (err) {
      setError(MESSAGES[err.code] || err.message);
      if (err.code === 'OTP_EXPIRED' || err.code === 'OTP_LOCKED') setCode('');
      setBusy(false);
      if (inputRef.current) inputRef.current.focus();
    }
  }

  async function onResend() {
    setResending(true);
    setError('');
    try {
      const res = await requestOtp(String(email));
      setCode('');
      setSeconds(res.resendInSeconds || 60);
      if (inputRef.current) inputRef.current.focus();
    } catch (err) {
      setError(MESSAGES[err.code] || err.message);
    } finally {
      setResending(false);
    }
  }

  const digits = code.split('');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScreenHeader title="Verify your email" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Check your inbox</Text>
          <Text style={styles.sub}>Enter the 6-digit code we sent to</Text>
          <Text style={styles.email}>{email}</Text>

          <Pressable style={styles.boxes} onPress={() => inputRef.current && inputRef.current.focus()} accessibilityLabel="Enter your 6-digit code">
            {Array.from({ length: LENGTH }).map((_, i) => {
              const active = i === Math.min(digits.length, LENGTH - 1) && !busy;
              return (
                <View key={i} style={[styles.box, active && styles.boxActive, !!error && styles.boxError]}>
                  <Text style={styles.digit}>{digits[i] || ''}</Text>
                </View>
              );
            })}
            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={onChange}
              style={styles.hiddenInput}
              keyboardType="number-pad"
              maxLength={LENGTH}
              autoFocus
              autoComplete="sms-otp"
              textContentType="oneTimeCode"
              caretHidden
              editable={!busy}
              onSubmitEditing={onVerify}
            />
          </Pressable>

          {error ? <Text style={styles.error} accessibilityLiveRegion="assertive">{error}</Text> : null}

          <Button title="Verify" onPress={onVerify} loading={busy} disabled={code.length !== LENGTH} style={styles.verify} />

          <View style={styles.links}>
            {seconds > 0 ? (
              <Text style={styles.countdown}>Resend code in {seconds}s</Text>
            ) : (
              <Pressable onPress={onResend} disabled={resending || busy} accessibilityRole="button">
                <Text style={styles.link}>{resending ? 'Sending...' : 'Resend code'}</Text>
              </Pressable>
            )}
            <Pressable onPress={() => router.back()} accessibilityRole="button" disabled={busy}>
              <Text style={styles.link}>Change email</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { padding: spacing.xl, alignItems: 'center' },
  heading: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, marginTop: spacing.lg },
  sub: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: spacing.sm },
  email: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.primary, marginTop: 2, marginBottom: spacing.xl },
  boxes: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
  box: { width: 46, height: 58, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  boxActive: { borderColor: colors.violet },
  boxError: { borderColor: colors.danger },
  digit: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text },
  hiddenInput: { position: 'absolute', width: '100%', height: '100%', opacity: 0.02 },
  error: { color: colors.danger, textAlign: 'center', marginTop: spacing.lg, fontSize: fontSizes.sm },
  verify: { alignSelf: 'stretch', marginTop: spacing.xl },
  links: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xl },
  countdown: { color: colors.textMuted, fontSize: fontSizes.sm },
  link: { color: colors.primary, fontWeight: fontWeights.bold, fontSize: fontSizes.sm },
});
