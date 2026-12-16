import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, useFetch } from '../../../src/api';
import { Button, ErrorView, LoadingView, ScreenHeader, StackScreen, TextField } from '../../../src/components';
import CharacterCanvas from '../../../src/character/CharacterCanvas';
import CharacterEditor from '../../../src/character/CharacterEditor';
import { configsEqual, createDefaultConfig, normalizeConfig } from '../../../src/character/config';
import { appendFile } from '../../../src/utils/images';
import { colors, fontSizes, spacing } from '../../../src/theme';

// Designing works offline: the parts are bundled in the app. Only saving needs the server.
export default function EditCharacter() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isNew = id === 'new';
  const existing = useFetch(isNew ? null : `/characters/${id}`);
  const shot = useRef(null);

  const [config, setConfig] = useState(createDefaultConfig);
  const [original, setOriginal] = useState(createDefaultConfig);
  const [name, setName] = useState('');
  const [originalName, setOriginalName] = useState('');
  const [savedId, setSavedId] = useState(isNew ? null : String(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const loaded = useRef(isNew);

  useEffect(() => {
    if (loaded.current || !existing.data) return;
    loaded.current = true;
    const c = existing.data.character;
    const cfg = normalizeConfig(c.config);
    setConfig(cfg);
    setOriginal(cfg);
    setName(c.name);
    setOriginalName(c.name);
  }, [existing.data]);

  const dirty = !configsEqual(config, original) || name.trim() !== originalName;

  function leave() {
    if (!dirty) return router.canGoBack() ? router.back() : router.replace('/(tabs)/create');
    Alert.alert('Discard changes?', 'Your changes to this character have not been saved.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/create')) },
    ]);
  }

  async function save() {
    const finalName = name.trim();
    if (!finalName) {
      setError('Give your character a name.');
      return;
    }
    setError('');
    setSaving(true);
    let targetId = savedId;
    try {
      const body = { name: finalName, config };
      const res = targetId ? await api.patch(`/characters/${targetId}`, body) : await api.post('/characters', body);
      targetId = res.character.id;
      setSavedId(targetId);
    } catch (err) {
      setSaving(false);
      setError(err.message);
      return;
    }
    try {
      const uri = await captureRef(shot, { format: 'png', quality: 1, result: 'tmpfile' });
      const form = new FormData();
      appendFile(form, 'image', uri, { name: 'character.png', type: 'image/png' });
      await api.upload(`/characters/${targetId}/image`, form, { method: 'PUT' });
    } catch (err) {
      setSaving(false);
      setError('Your character is saved, but its picture could not be uploaded. Tap Save to try again.');
      setOriginal(config);
      setOriginalName(finalName);
      return;
    }
    setSaving(false);
    setOriginal(config);
    setOriginalName(finalName);
    router.replace(`/character/${targetId}`);
  }

  if (!isNew && existing.loading) return <StackScreen title="Edit character" scroll={false}><LoadingView /></StackScreen>;
  if (!isNew && !existing.data) {
    return (
      <StackScreen title="Edit character" scroll={false}>
        <ErrorView message={existing.error ? existing.error.message : 'Character not found.'} onRetry={existing.reload} />
      </StackScreen>
    );
  }

  const canvasWidth = Math.min(Math.floor(width * 0.55), 240);
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScreenHeader title={isNew ? 'New character' : 'Edit character'} onBack={leave} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.stage}>
          <CharacterCanvas ref={shot} config={config} width={canvasWidth} style={styles.canvas} />
        </View>
        <CharacterEditor config={config} onChange={setConfig} />
        <View style={styles.form}>
          <TextField label="Name" value={name} onChangeText={(t) => { setName(t); setError(''); }} maxLength={40} placeholder="Name your character" />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={savedId ? 'Save changes' : 'Save character'} onPress={save} loading={saving} />
          <Text style={styles.note}>New characters are private until you choose to share them.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  stage: { alignItems: 'center', paddingVertical: spacing.md },
  canvas: { borderRadius: 24 },
  form: { padding: spacing.lg },
  error: { color: colors.danger, fontSize: fontSizes.sm, marginBottom: spacing.md },
  note: { textAlign: 'center', color: colors.textMuted, fontSize: fontSizes.xs, marginTop: spacing.md },
});
