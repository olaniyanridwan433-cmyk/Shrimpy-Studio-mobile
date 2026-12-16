import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { api, useFetch } from '../../../src/api';
import { useAuth } from '../../../src/auth/AuthContext';
import { Button, ErrorView, LoadingView, StackScreen } from '../../../src/components';
import CharacterCanvas from '../../../src/character/CharacterCanvas';
import { normalizeConfig } from '../../../src/character/config';
import { colors, fontSizes, fontWeights, radii, shadows, spacing } from '../../../src/theme';

export default function ShareCharacter() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const ch = useFetch(`/characters/${id}`);
  const shot = useRef(null);
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [visibility, setVisibility] = useState(null);

  if (ch.loading) return <StackScreen title="Share" scroll={false}><LoadingView /></StackScreen>;
  if (!ch.data) {
    return (
      <StackScreen title="Share" scroll={false}>
        <ErrorView message={ch.error ? ch.error.message : 'Character not found.'} onRetry={ch.reload} />
      </StackScreen>
    );
  }

  const c = ch.data.character;
  const mine = !!user && c.creator.id === user.id;
  const current = visibility || c.visibility;
  const isPublic = current === 'public';

  async function exportPng() {
    setBusy(true);
    try {
      // The image is drawn on the phone from the config, so this works without a connection.
      const uri = await captureRef(shot, { format: 'png', quality: 1, result: 'tmpfile' });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Sharing is not available', 'This device cannot open the share sheet.');
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: `Share ${c.name}`, UTI: 'public.png' });
    } catch (err) {
      Alert.alert('Could not export', err.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function setPublic(next) {
    if (next && !c.imageUrl) {
      Alert.alert('Save first', 'Open the editor and tap Save so your character has a picture, then you can make it public.');
      return;
    }
    setToggling(true);
    try {
      const res = await api.patch(`/characters/${c.id}`, { visibility: next ? 'public' : 'private' });
      setVisibility(res.character.visibility);
    } catch (err) {
      Alert.alert('Could not update', err.message);
    } finally {
      setToggling(false);
    }
  }

  return (
    <StackScreen title="Share character">
      <View style={styles.stage}>
        <CharacterCanvas ref={shot} config={normalizeConfig(c.config)} width={Math.min(Math.floor(width * 0.6), 240)} style={styles.canvas} />
      </View>
      <Text style={styles.name}>{c.name}</Text>
      <Text style={styles.by}>
        by @{c.creator.username}
        {c.remixOf ? ` · remix of ${c.remixOf.name} by @${c.remixOf.creator.username}` : ''}
      </Text>

      <Button title="Export and share PNG" onPress={exportPng} loading={busy} style={styles.btn} />

      {mine ? (
        <View style={styles.card}>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Share with the community</Text>
            <Text style={styles.cardSub}>
              {isPublic ? 'Anyone can see this character and make their own remix. Your original is never changed.' : 'Only you can see this character.'}
            </Text>
          </View>
          <Switch value={isPublic} onValueChange={setPublic} disabled={toggling} trackColor={{ true: colors.primary, false: colors.border }} thumbColor={colors.white} accessibilityLabel="Make character public" />
        </View>
      ) : null}
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center' },
  canvas: { borderRadius: 24 },
  name: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, textAlign: 'center', marginTop: spacing.lg },
  by: { fontSize: fontSizes.sm, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
  btn: { marginTop: spacing.xl },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.lg, ...shadows.soft },
  cardText: { flex: 1, paddingRight: spacing.md },
  cardTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  cardSub: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
});
