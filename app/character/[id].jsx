import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, useFetch } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { Avatar, Button, ErrorView, LoadingView, StackScreen } from '../../src/components';
import CharacterCanvas from '../../src/character/CharacterCanvas';
import { normalizeConfig } from '../../src/character/config';
import { colors, fontSizes, fontWeights, radii, spacing } from '../../src/theme';

export default function CharacterDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const ch = useFetch(`/characters/${id}`);
  const [busy, setBusy] = useState('');

  if (ch.loading) return <StackScreen title="Character" scroll={false}><LoadingView /></StackScreen>;
  if (!ch.data) {
    return (
      <StackScreen title="Character" scroll={false}>
        <ErrorView message={ch.error ? ch.error.message : 'Character not found.'} onRetry={ch.reload} />
      </StackScreen>
    );
  }

  const c = ch.data.character;
  const mine = !!user && c.creator.id === user.id;

  async function remix() {
    setBusy('remix');
    try {
      const res = await api.post(`/characters/${c.id}/remix`, {});
      router.replace(`/character/edit/${res.character.id}`);
    } catch (err) {
      setBusy('');
      Alert.alert('Could not remix', err.message);
    }
  }

  function remove() {
    Alert.alert('Delete character?', 'This cannot be undone. Remixes made from it keep their own copy.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setBusy('delete');
          try {
            await api.del(`/characters/${c.id}`);
            router.replace('/(tabs)/create');
          } catch (err) {
            setBusy('');
            Alert.alert('Could not delete', err.message);
          }
        },
      },
    ]);
  }

  return (
    <StackScreen title={c.name}>
      <View style={styles.stage}>
        <CharacterCanvas config={normalizeConfig(c.config)} width={Math.min(Math.floor(width * 0.7), 280)} style={styles.canvas} />
      </View>
      <Text style={styles.name}>{c.name}</Text>
      <View style={styles.badges}>
        <Text style={[styles.badge, c.visibility === 'public' ? styles.pub : styles.priv]}>{c.visibility === 'public' ? 'Public' : 'Private'}</Text>
        {c.featured ? <Text style={[styles.badge, styles.pub]}>Featured</Text> : null}
        {c.remixCount ? <Text style={styles.badge}>{c.remixCount} remix{c.remixCount === 1 ? '' : 'es'}</Text> : null}
      </View>

      <Pressable onPress={() => router.push(`/user/${c.creator.id}`)} style={styles.creator} accessibilityRole="button">
        <Avatar name={c.creator.username} uri={c.creator.avatarUrl} size={40} />
        <Text style={styles.creatorName}>By @{c.creator.username}</Text>
      </Pressable>

      {c.remixOf ? (
        <Pressable onPress={() => router.push(`/character/${c.remixOf.id}`)} style={styles.remixOf} accessibilityRole="button">
          <Ionicons name="git-branch-outline" size={18} color={colors.primary} />
          <Text style={styles.remixText} numberOfLines={2}>Remixed from {c.remixOf.name} by @{c.remixOf.creator.username}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </Pressable>
      ) : null}

      <View style={styles.actions}>
        {mine ? (
          <>
            <Button title="Edit" onPress={() => router.push(`/character/edit/${c.id}`)} />
            <Button title="Share or export" variant="secondary" onPress={() => router.push(`/character/share/${c.id}`)} />
            <Button title="Delete" variant="danger" onPress={remove} loading={busy === 'delete'} />
          </>
        ) : (
          <>
            <Button title="Remix this character" onPress={remix} loading={busy === 'remix'} />
            <Button title="Share" variant="secondary" onPress={() => router.push(`/character/share/${c.id}`)} />
          </>
        )}
      </View>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center' },
  canvas: { borderRadius: 28 },
  name: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, textAlign: 'center', marginTop: spacing.lg },
  badges: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  badge: { fontSize: fontSizes.xs, fontWeight: fontWeights.bold, color: colors.textMuted, backgroundColor: colors.lavenderSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill, overflow: 'hidden' },
  pub: { color: colors.success, backgroundColor: colors.successSoft },
  priv: { color: colors.textMuted },
  creator: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center', marginTop: spacing.lg },
  creatorName: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  remixOf: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.lavenderSoft, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.lg },
  remixText: { flex: 1, color: colors.primary, fontWeight: fontWeights.bold, fontSize: fontSizes.sm },
  actions: { gap: spacing.md, marginTop: spacing.xl },
});
