import React, { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, useFetch } from '../../src/api';
import { Button, ErrorView, Img, LoadingView, StackScreen, TextField } from '../../src/components';
import { AVATAR_MAX_WIDTH, UPLOAD_JPEG_QUALITY, UPLOAD_MAX_WIDTH } from '../../src/config';
import { fontSizes, fontWeights, radii, spacing, useStyles } from '../../src/theme';
import { appendFile, compressImage, pickImage } from '../../src/utils/images';

void AVATAR_MAX_WIDTH;

const ERRORS = {
  CHALLENGE_CLOSED: 'This challenge is no longer accepting submissions.',
  UPLOAD_LIMIT: 'You have reached the submission limit for this challenge.',
  NETWORK: 'No connection. Check your internet and try again.',
  VALIDATION: 'Please check the title and description and try again.',
};

export default function Submit() {
  const { colors, styles } = useStyles(makeStyles);
  const { challengeId } = useLocalSearchParams();
  const router = useRouter();
  const ch = useFetch(`/challenges/${challengeId}`);
  const [asset, setAsset] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('idle'); // idle | compressing | uploading | done
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const busy = stage === 'compressing' || stage === 'uploading';

  const choose = useCallback(async () => {
    setError('');
    try {
      const picked = await pickImage();
      if (picked) setAsset(picked);
    } catch (e) {
      Alert.alert('Cannot open photos', 'Allow Shrimpy Studio to access your photos in your phone settings, then try again.');
    }
  }, []);

  async function submit() {
    if (!asset || busy) return;
    setError('');
    try {
      setStage('compressing');
      const small = await compressImage(asset, UPLOAD_MAX_WIDTH, UPLOAD_JPEG_QUALITY);
      const form = new FormData();
      appendFile(form, 'image', small.uri);
      if (title.trim()) form.append('title', title.trim());
      if (description.trim()) form.append('description', description.trim());
      setStage('uploading');
      setProgress(0);
      const res = await api.upload(`/challenges/${challengeId}/submissions`, form, { onProgress: setProgress });
      setResult(res.submission);
      setStage('done');
    } catch (err) {
      setStage('idle');
      setError(ERRORS[err.code] || err.message || 'Upload failed. Please try again.');
      // A closed challenge refreshes so the page reflects it.
      if (err.code === 'CHALLENGE_CLOSED') ch.silentRefresh();
    }
  }

  if (ch.loading) return <StackScreen title="Upload artwork" scroll={false}><LoadingView /></StackScreen>;
  const c = ch.data ? ch.data.challenge : null;
  if (!c) {
    return (
      <StackScreen title="Upload artwork" scroll={false}>
        <ErrorView message={ch.error ? ch.error.message : 'Challenge not found.'} onRetry={ch.reload} />
      </StackScreen>
    );
  }

  if (stage === 'done') {
    return (
      <StackScreen title="Submitted" scroll={false}>
        <View style={styles.success}>
          <View style={styles.check}><Ionicons name="checkmark" size={44} color={colors.white} /></View>
          <Text style={styles.successTitle}>Artwork submitted!</Text>
          <Text style={styles.successText}>
            Your piece is entered in {c.title}. Good luck, and thanks for sharing it with the community.
          </Text>
          {result && result.imageUrl ? <Img uri={result.imageUrl} style={styles.successImg} /> : null}
          <Button title="Back to challenge" onPress={() => router.back()} style={styles.fullBtn} />
          <Button title="Go to Home" variant="secondary" onPress={() => router.replace('/(tabs)/home')} style={styles.fullBtn} />
        </View>
      </StackScreen>
    );
  }

  if (!c.acceptingSubmissions) {
    return (
      <StackScreen title="Upload artwork" scroll={false}>
        <View style={styles.success}>
          <Ionicons name="lock-closed" size={44} color={colors.textMuted} />
          <Text style={styles.successTitle}>Submissions are closed</Text>
          <Text style={styles.successText}>{c.title} is not accepting artwork right now.</Text>
          <Button title="Back" onPress={() => router.back()} style={styles.fullBtn} />
        </View>
      </StackScreen>
    );
  }

  const label = stage === 'compressing' ? 'Preparing image...' : stage === 'uploading' ? `Uploading ${Math.round(progress * 100)}%` : 'Submit artwork';

  return (
    <StackScreen title="Upload artwork">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={styles.challenge}>{c.title}</Text>

        {asset ? (
          <View>
            <Img uri={asset.uri} contentFit="contain" style={styles.preview} />
            <Button title="Choose a different image" variant="outline" onPress={choose} disabled={busy} style={styles.change} />
          </View>
        ) : (
          <Button title="Choose from gallery" variant="secondary" onPress={choose} style={styles.pick} />
        )}

        <TextField label="Title (optional)" value={title} onChangeText={setTitle} maxLength={80} placeholder="Name your artwork" editable={!busy} style={styles.field} />
        <TextField
          label="Description (optional)"
          value={description}
          onChangeText={setDescription}
          maxLength={500}
          multiline
          placeholder="Tell us about it"
          editable={!busy}
        />

        {error ? <Text style={styles.error} accessibilityLiveRegion="assertive">{error}</Text> : null}
        {stage === 'uploading' ? (
          <View style={styles.track}><View style={[styles.bar, { width: `${Math.max(4, Math.round(progress * 100))}%` }]} /></View>
        ) : null}

        <Button title={label} onPress={submit} loading={busy && stage === 'compressing'} disabled={!asset || busy} />
        <Text style={styles.note}>Images are resized before upload to save your data.</Text>
      </KeyboardAvoidingView>
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  challenge: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.text, marginBottom: spacing.lg },
  pick: { minHeight: 180, borderStyle: 'dashed', marginBottom: spacing.lg, borderRadius: radii.lg },
  preview: { width: '100%', height: 280, borderRadius: radii.lg, backgroundColor: colors.lavenderSoft },
  change: { marginTop: spacing.md, marginBottom: spacing.lg },
  field: { marginTop: spacing.sm },
  error: { color: colors.danger, fontSize: fontSizes.sm, marginBottom: spacing.md },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.lavenderSoft, overflow: 'hidden', marginBottom: spacing.md },
  bar: { height: 8, backgroundColor: colors.primary },
  note: { textAlign: 'center', color: colors.textMuted, fontSize: fontSizes.xs, marginTop: spacing.md },
  success: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  check: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, marginTop: spacing.lg },
  successText: { textAlign: 'center', color: colors.textMuted, marginTop: spacing.sm, lineHeight: 21 },
  successImg: { width: 160, height: 160, borderRadius: radii.lg, marginTop: spacing.lg },
  fullBtn: { alignSelf: 'stretch', marginTop: spacing.md },
});
