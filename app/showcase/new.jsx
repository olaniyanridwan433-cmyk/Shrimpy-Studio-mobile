import React, { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { api } from '../../src/api';
import { Button, Img, StackScreen, TextField } from '../../src/components';
import { UPLOAD_JPEG_QUALITY, UPLOAD_MAX_WIDTH } from '../../src/config';
import { fontSizes, fontWeights, radii, spacing, useStyles } from '../../src/theme';
import { appendFile, compressImage, pickImage } from '../../src/utils/images';

const ERRORS = {
  UPLOAD_LIMIT: 'You have reached the daily limit for showcase uploads. Try again tomorrow.',
  NETWORK: 'No connection. Check your internet and try again.',
  VALIDATION: 'Please check the title and description and try again.',
};

// Showcase: share a finished piece without entering a challenge. Viewers can like and comment but there is no download.
export default function NewShowcase() {
  const { colors, styles } = useStyles(makeStyles);
  const router = useRouter();
  const [asset, setAsset] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('idle'); // idle | compressing | uploading | done
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const busy = stage === 'compressing' || stage === 'uploading';
  const ready = !!asset && title.trim().length > 0;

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
    if (!ready || busy) return;
    setError('');
    try {
      setStage('compressing');
      const small = await compressImage(asset, UPLOAD_MAX_WIDTH, UPLOAD_JPEG_QUALITY);
      const form = new FormData();
      appendFile(form, 'image', small.uri);
      form.append('title', title.trim());
      if (description.trim()) form.append('description', description.trim());
      setStage('uploading');
      setProgress(0);
      const res = await api.upload('/submissions', form, { onProgress: setProgress });
      setResult(res.submission);
      setStage('done');
    } catch (err) {
      setStage('idle');
      setError(ERRORS[err.code] || err.message || 'Upload failed. Please try again.');
    }
  }

  if (stage === 'done') {
    return (
      <StackScreen title="Shared" scroll={false}>
        <View style={styles.success}>
          <View style={styles.check}><Ionicons name="checkmark" size={44} color={colors.onPrimary} /></View>
          <Text style={styles.successTitle}>Artwork shared!</Text>
          <Text style={styles.successText}>Your piece is now in the community showcase. People can like and comment on it.</Text>
          {result && result.thumbUrl ? <Img uri={result.thumbUrl} style={styles.successImg} /> : null}
          {result ? <Button title="View artwork" onPress={() => router.replace(`/artwork/${result.id}`)} style={styles.fullBtn} /> : null}
          <Button title="Done" variant="secondary" onPress={() => router.back()} style={styles.fullBtn} />
        </View>
      </StackScreen>
    );
  }

  const label = stage === 'compressing' ? 'Preparing image...' : stage === 'uploading' ? `Uploading ${Math.round(progress * 100)}%` : 'Share artwork';

  return (
    <StackScreen title="Share artwork">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={styles.intro}>Show off your art any time, no challenge needed. It appears in Explore and on your profile.</Text>
        {asset ? (
          <View>
            <Img uri={asset.uri} contentFit="contain" style={styles.preview} />
            <Button title="Choose a different image" variant="outline" onPress={choose} disabled={busy} style={styles.change} />
          </View>
        ) : (
          <Button title="Choose from gallery" variant="secondary" onPress={choose} style={styles.pick} />
        )}
        <TextField label="Title" value={title} onChangeText={setTitle} maxLength={80} placeholder="Name your artwork" editable={!busy} style={styles.field} />
        <TextField label="Description (optional)" value={description} onChangeText={setDescription} maxLength={500} multiline placeholder="Tell us about it" editable={!busy} />
        {error ? <Text style={styles.error} accessibilityLiveRegion="assertive">{error}</Text> : null}
        {stage === 'uploading' ? (
          <View style={styles.track}><View style={[styles.bar, { width: `${Math.max(4, Math.round(progress * 100))}%` }]} /></View>
        ) : null}
        <Button title={label} onPress={submit} loading={stage === 'compressing'} disabled={!ready || busy} />
        <Text style={styles.note}>
          Shrimpy Studio has no download or save button for artwork. Images are resized before upload to save your data.
        </Text>
      </KeyboardAvoidingView>
    </StackScreen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  intro: { color: colors.textMuted, fontSize: fontSizes.sm, lineHeight: 20, marginBottom: spacing.lg },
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
