import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { api, useFetch } from '../../../src/api';
import { useAuth } from '../../../src/auth/AuthContext';
import Img from '../../../src/components/Img';
import { fontSizes, fontWeights, radii, spacing, useTheme } from '../../../src/theme';
import { appendFile, compressImage, pickImage } from '../../../src/utils/images';
import { CATEGORIES, DIFFICULTIES, LIMITS, MAX_STEPS, STEP_MAX_WIDTH, THUMB_MAX_WIDTH } from '../../../src/tutorials/constants';
import { parseYouTubeUrl } from '../../../src/tutorials/youtube';
import { TButton, TCard, TChip, TError, TField, TLoading, TScreen, useThemedStyles } from '../../../src/tutorials/ui';

const make = (c) =>
  StyleSheet.create({
    section: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: c.text, marginBottom: spacing.sm, marginTop: spacing.md },
    hint: { fontSize: fontSizes.sm, color: c.textMuted, marginBottom: spacing.md, lineHeight: 20 },
    label: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: c.text, marginBottom: spacing.xs },
    chips: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginBottom: spacing.lg },
    pick: { width: '100%', aspectRatio: 16 / 10, borderRadius: radii.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.border, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    pickText: { color: c.textMuted, fontSize: fontSizes.sm, marginTop: 6 },
    pickImg: { width: '100%', height: '100%' },
    imgActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    flex1: { flex: 1 },
    stepCard: { marginBottom: spacing.md },
    stepHead: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md, gap: spacing.sm },
    stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' },
    stepNumText: { color: c.onPrimary, fontWeight: fontWeights.heavy, fontSize: fontSizes.sm },
    stepLabel: { flex: 1, fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: c.text },
    iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.lavenderSoft },
    iconOff: { opacity: 0.35 },
    stepImg: { width: '100%', aspectRatio: 4 / 3, borderRadius: radii.md, backgroundColor: c.lavenderSoft },
    progress: { backgroundColor: c.surface, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: c.border },
    progressText: { fontSize: fontSizes.sm, color: c.text, marginBottom: spacing.sm },
    track: { height: 8, borderRadius: 4, backgroundColor: c.lavenderSoft, overflow: 'hidden' },
    fill: { height: 8, backgroundColor: c.primary },
    error: { backgroundColor: c.dangerSoft, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.md },
    errorText: { color: c.danger, fontSize: fontSizes.sm, lineHeight: 20 },
    ok: { color: c.success, fontSize: fontSizes.sm, fontWeight: fontWeights.bold, marginBottom: spacing.sm, textAlign: 'center' },
    footer: { gap: spacing.sm, marginTop: spacing.md },
    check: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 3 },
    checkText: { flex: 1, fontSize: fontSizes.sm, color: c.text },
    checkTextOff: { color: c.textMuted },
    checkTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: c.text, marginBottom: spacing.xs },
  });

let keySeed = 0;
const newStep = (over) => ({ key: `k${++keySeed}`, id: null, title: '', body: '', imageUri: null, imageW: 0, remoteUrl: '', removeImage: false, ...over });

export default function TutorialEditor() {
  const { id: param } = useLocalSearchParams();
  const isNew = param === 'new';
  const router = useRouter();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { colors } = useTheme();
  const s = useThemedStyles(make);
  const existing = useFetch(isNew ? null : `/tutorials/${param}`);

  const [serverId, setServerId] = useState(isNew ? null : String(param));
  const [status, setStatus] = useState('draft');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Drawing Fundamentals');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumb, setThumb] = useState({ uri: null, width: 0, remoteUrl: '' });
  const [steps, setSteps] = useState(() => [newStep()]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(null); // { label, fraction }
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const hydrated = useRef(isNew);
  const leaving = useRef(false);

  // Load an existing tutorial into the form once.
  useEffect(() => {
    const t = existing.data && existing.data.tutorial;
    if (!t || hydrated.current) return;
    hydrated.current = true;
    setStatus(t.status || 'published');
    setTitle(t.title);
    setDescription(t.description);
    setCategory(t.category);
    setDifficulty(t.difficulty);
    setVideoUrl(t.videoUrl || '');
    setThumb({ uri: null, width: 0, remoteUrl: t.thumbUrl });
    setSteps(t.steps.length ? t.steps.map((st) => newStep({ id: st.id, title: st.title, body: st.body, remoteUrl: st.thumbUrl })) : [newStep()]);
  }, [existing.data]);

  // Warn before throwing away unsaved work (covers the back button and the Android back gesture).
  useEffect(() => {
    const sub = navigation.addListener('beforeRemove', (e) => {
      if (!dirty || saving || leaving.current) return;
      e.preventDefault();
      Alert.alert('Discard changes?', 'You have unsaved changes to this tutorial.', [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
      ]);
    });
    return sub;
  }, [navigation, dirty, saving]);

  const touch = useCallback(() => { setDirty(true); setSaved(false); }, []);
  const patchStep = useCallback((key, patch) => { setSteps((list) => list.map((st) => (st.key === key ? { ...st, ...patch } : st))); touch(); }, [touch]);

  const choose = useCallback(async () => {
    try {
      return await pickImage(); // { uri, width, height } or null
    } catch (e) {
      Alert.alert('Could not open your photos', 'Allow photo access in your phone settings and try again.');
      return null;
    }
  }, []);

  const pickThumb = useCallback(async () => {
    const a = await choose();
    if (a) { setThumb((t) => ({ ...t, uri: a.uri, width: a.width || 0 })); touch(); }
  }, [choose, touch]);

  const pickStepImage = useCallback(async (key) => {
    const a = await choose();
    if (a) patchStep(key, { imageUri: a.uri, imageW: a.width || 0, removeImage: false });
  }, [choose, patchStep]);

  const addStep = useCallback(() => {
    setSteps((list) => (list.length >= MAX_STEPS ? list : list.concat(newStep())));
    touch();
  }, [touch]);

  const move = useCallback((index, dir) => {
    setSteps((list) => {
      const j = index + dir;
      if (j < 0 || j >= list.length) return list;
      const copy = list.slice();
      const [it] = copy.splice(index, 1);
      copy.splice(j, 0, it);
      return copy;
    });
    touch();
  }, [touch]);

  const removeStep = useCallback((st) => {
    const go = () => { setSteps((list) => list.filter((x) => x.key !== st.key)); touch(); };
    if (!st.title && !st.body && !st.imageUri && !st.remoteUrl) return go();
    return Alert.alert('Delete this step?', 'Its text and image will be removed when you save.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: go },
    ]);
  }, [touch]);

  const hasThumb = !!(thumb.uri || thumb.remoteUrl);
  const stepsOk = steps.length > 0 && steps.every((st) => st.title.trim() && st.body.trim());
  const videoOk = !videoUrl.trim() || !!parseYouTubeUrl(videoUrl);
  const checks = [
    { label: 'Title', ok: !!title.trim() },
    { label: 'Description', ok: !!description.trim() },
    { label: 'Thumbnail image', ok: hasThumb },
    { label: 'At least one step, each with a title and explanation', ok: stepsOk },
    ...(videoUrl.trim() ? [{ label: 'YouTube link is valid', ok: videoOk }] : []),
  ];
  const allReady = checks.every((c) => c.ok);

  const validate = useCallback(() => {
    const e = {};
    if (!title.trim()) e.title = 'Add a title';
    if (videoUrl.trim() && !parseYouTubeUrl(videoUrl)) e.videoUrl = 'Use a link from youtube.com or youtu.be';
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  }, [title, videoUrl]);

  // Uploads one image: shrink on the phone first, then send with progress.
  const uploadOne = useCallback(async (path, asset, maxWidth, label, index, total) => {
    setProgress({ label: `${label} (${index + 1} of ${total})`, fraction: 0 });
    const small = await compressImage(asset, maxWidth, 0.8); // only shrinks, never enlarges
    const fd = new FormData();
    appendFile(fd, 'image', small.uri);
    const res = await api.upload(path, fd, {
      method: 'PUT',
      onProgress: (f) => setProgress({ label: `${label} (${index + 1} of ${total})`, fraction: f }),
    });
    return res.tutorial;
  }, []);

  // Saves the text first (so nothing is lost), then uploads pending images one by one. Safe to retry:
  // finished uploads are cleared from the form, so a retry only sends what is still missing.
  const save = useCallback(async () => {
    if (saving || !validate()) return null;
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const parsed = videoUrl.trim() ? parseYouTubeUrl(videoUrl) : null;
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        difficulty,
        videoUrl: parsed ? parsed.url : '',
        steps: steps.map((st) => ({ ...(st.id ? { id: st.id } : {}), title: st.title.trim(), body: st.body.trim() })),
      };
      setProgress({ label: 'Saving your tutorial', fraction: 0 });
      const res = serverId ? await api.patch(`/tutorials/${serverId}`, payload) : await api.post('/tutorials', payload);
      const tut = res.tutorial;
      setServerId(tut.id);
      setStatus(tut.status);
      let local = steps.map((st, i) => ({ ...st, id: tut.steps[i] ? tut.steps[i].id : st.id }));
      setSteps(local);

      const jobs = [];
      if (thumb.uri) jobs.push({ kind: 'thumb', asset: { uri: thumb.uri, width: thumb.width } });
      local.forEach((st) => {
        if (st.imageUri) jobs.push({ kind: 'step', key: st.key, stepId: st.id, asset: { uri: st.imageUri, width: st.imageW } });
        else if (st.removeImage && st.remoteUrl) jobs.push({ kind: 'clear', key: st.key, stepId: st.id });
      });
      let n = 0;
      const uploads = jobs.filter((j) => j.kind !== 'clear').length;
      for (const job of jobs) {
        if (job.kind === 'thumb') {
          const t2 = await uploadOne(`/tutorials/${tut.id}/thumbnail`, job.asset, THUMB_MAX_WIDTH, 'Uploading thumbnail', n++, uploads);
          setThumb({ uri: null, width: 0, remoteUrl: t2.thumbUrl });
        } else if (job.kind === 'step') {
          const t2 = await uploadOne(`/tutorials/${tut.id}/steps/${job.stepId}/image`, job.asset, STEP_MAX_WIDTH, 'Uploading step image', n++, uploads);
          const done = t2.steps.find((x) => x.id === job.stepId);
          setSteps((list) => list.map((x) => (x.key === job.key ? { ...x, imageUri: null, remoteUrl: done ? done.thumbUrl : x.remoteUrl } : x)));
        } else {
          await api.del(`/tutorials/${tut.id}/steps/${job.stepId}/image`);
          setSteps((list) => list.map((x) => (x.key === job.key ? { ...x, removeImage: false, remoteUrl: '' } : x)));
        }
      }
      setDirty(false);
      setSaved(true);
      return tut.id;
    } catch (e) {
      setError(e.message || 'Could not save. Check your connection and try again. Nothing you typed is lost.');
      return null;
    } finally {
      setSaving(false);
      setProgress(null);
    }
  }, [saving, validate, videoUrl, title, description, category, difficulty, steps, serverId, thumb.uri, thumb.width, uploadOne]);

  // Save everything (text and images), then publish. Stops with a clear message if anything is missing.
  const publishNow = useCallback(async () => {
    if (!allReady) {
      Alert.alert('Not ready yet', 'Finish the items marked in the checklist, then publish.');
      return;
    }
    const tid = await save();
    if (!tid) return;
    setSaving(true);
    setProgress({ label: 'Publishing', fraction: 0.5 });
    try {
      await api.post(`/tutorials/${tid}/publish`);
      leaving.current = true;
      router.replace(`/tutorial/${tid}`);
    } catch (e) {
      const list = Array.isArray(e.details) ? e.details.filter((d) => typeof d === 'string') : [];
      setError(list.length ? `Could not publish: ${list.join('. ')}.` : e.message || 'Could not publish. Your draft is saved.');
    } finally {
      setSaving(false);
      setProgress(null);
    }
  }, [allReady, save, router]);

  const saveAndPreview = useCallback(async () => {
    const tid = await save();
    if (tid) { leaving.current = true; router.replace(`/tutorial/${tid}`); }
  }, [save, router]);

  if (!isNew && existing.loading) return <TScreen title="Edit tutorial" scroll={false}><TLoading /></TScreen>;
  if (!isNew && !existing.data) return <TScreen title="Edit tutorial" scroll={false}><TError message={existing.error ? existing.error.message : 'Tutorial not found.'} onRetry={existing.reload} /></TScreen>;
  if (!isNew && existing.data && user && existing.data.tutorial.creator.id !== user.id) {
    return <TScreen title="Edit tutorial" scroll={false}><TError message="You can only edit your own tutorials." /></TScreen>;
  }

  const live = status === 'published';
  const thumbShown = thumb.uri || thumb.remoteUrl;

  return (
    <TScreen title={isNew && !serverId ? 'New tutorial' : 'Edit tutorial'}>
      <Text style={s.hint}>
        Teach other artists step by step. Traditional artists can photograph sketchbook pages; digital artists can upload exported artwork or screenshots. The video is optional: the steps tell the whole story.
      </Text>

      <Text style={s.label}>Thumbnail</Text>
      <Pressable onPress={pickThumb} accessibilityRole="button" accessibilityLabel={thumbShown ? 'Change thumbnail' : 'Add thumbnail'} style={s.pick}>
        {thumbShown ? (
          <Img uri={thumb.uri || thumb.remoteUrl} style={s.pickImg} />
        ) : (
          <>
            <Ionicons name="image-outline" size={34} color={colors.textMuted} />
            <Text style={s.pickText}>Add a thumbnail</Text>
          </>
        )}
      </Pressable>
      <View style={{ height: spacing.lg }} />

      <TField label="Title" value={title} onChangeText={(v) => { setTitle(v); touch(); }} maxLength={LIMITS.title} placeholder="e.g. Shading a sphere with a pencil" error={fieldErrors.title} />
      <TField label="Description" multiline value={description} onChangeText={(v) => { setDescription(v); touch(); }} maxLength={LIMITS.description} placeholder="What will people learn?" />

      <Text style={s.label}>Category</Text>
      <View style={s.chips}>
        {CATEGORIES.map((c) => <TChip key={c} label={c} selected={category === c} onPress={() => { setCategory(c); touch(); }} />)}
      </View>
      <Text style={s.label}>Difficulty</Text>
      <View style={s.chips}>
        {DIFFICULTIES.map((d) => <TChip key={d} label={d} selected={difficulty === d} onPress={() => { setDifficulty(d); touch(); }} />)}
      </View>

      <TField
        label="YouTube video (optional)"
        value={videoUrl}
        onChangeText={(v) => { setVideoUrl(v); touch(); }}
        placeholder="https://youtu.be/..."
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        error={fieldErrors.videoUrl}
        hint="Only a link is saved. The video stays on YouTube."
      />

      <Text style={s.section} accessibilityRole="header">Steps</Text>
      {steps.map((st, i) => {
        const img = st.imageUri || (st.removeImage ? '' : st.remoteUrl);
        return (
          <TCard key={st.key} style={s.stepCard}>
            <View style={s.stepHead}>
              <View style={s.stepNum}><Text style={s.stepNumText}>{i + 1}</Text></View>
              <Text style={s.stepLabel}>Step {i + 1}</Text>
              <Pressable onPress={() => move(i, -1)} disabled={i === 0} style={[s.iconBtn, i === 0 && s.iconOff]} accessibilityRole="button" accessibilityLabel={`Move step ${i + 1} up`}><Ionicons name="arrow-up" size={18} color={colors.primary} /></Pressable>
              <Pressable onPress={() => move(i, 1)} disabled={i === steps.length - 1} style={[s.iconBtn, i === steps.length - 1 && s.iconOff]} accessibilityRole="button" accessibilityLabel={`Move step ${i + 1} down`}><Ionicons name="arrow-down" size={18} color={colors.primary} /></Pressable>
              <Pressable onPress={() => removeStep(st)} style={s.iconBtn} accessibilityRole="button" accessibilityLabel={`Delete step ${i + 1}`}><Ionicons name="trash-outline" size={18} color={colors.danger} /></Pressable>
            </View>
            <TField label="Step title" value={st.title} onChangeText={(v) => patchStep(st.key, { title: v })} maxLength={LIMITS.stepTitle} placeholder="e.g. Draw a light circle" />
            <TField label="Explanation" multiline value={st.body} onChangeText={(v) => patchStep(st.key, { body: v })} maxLength={LIMITS.stepBody} placeholder="Explain what to do and why" />
            {img ? (
              <>
                <Img uri={img} style={s.stepImg} contentFit="contain" />
                <View style={s.imgActions}>
                  <TButton small variant="secondary" title="Change image" onPress={() => pickStepImage(st.key)} style={s.flex1} />
                  <TButton small variant="danger" title="Remove image" onPress={() => patchStep(st.key, { imageUri: null, removeImage: true })} style={s.flex1} />
                </View>
              </>
            ) : (
              <TButton small variant="outline" icon="image-outline" title="Add image (optional)" onPress={() => pickStepImage(st.key)} />
            )}
          </TCard>
        );
      })}
      <TButton variant="secondary" icon="add" title={steps.length >= MAX_STEPS ? `Up to ${MAX_STEPS} steps` : 'Add a step'} disabled={steps.length >= MAX_STEPS} onPress={addStep} />

      {progress ? (
        <View style={[s.progress, { marginTop: spacing.lg }]} accessibilityLiveRegion="polite">
          <Text style={s.progressText}>{progress.label}</Text>
          <View style={s.track}><View style={[s.fill, { width: `${Math.round(Math.max(0.04, progress.fraction) * 100)}%` }]} /></View>
        </View>
      ) : null}
      {error ? (
        <View style={[s.error, { marginTop: spacing.lg }]}>
          <Text style={s.errorText}>{error}</Text>
          <Text style={s.errorText}>Your text is saved. Tap save again to send the remaining images.</Text>
        </View>
      ) : null}

      {!live ? (
        <TCard style={{ marginTop: spacing.lg }}>
          <Text style={s.checkTitle}>{allReady ? 'Ready to publish' : 'Before you can publish'}</Text>
          {checks.map((c) => (
            <View key={c.label} style={s.check} accessible accessibilityLabel={`${c.label}: ${c.ok ? 'done' : 'missing'}`}>
              <Ionicons name={c.ok ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={c.ok ? colors.success : colors.textMuted} />
              <Text style={[s.checkText, !c.ok && s.checkTextOff]}>{c.label}</Text>
            </View>
          ))}
        </TCard>
      ) : null}

      <View style={s.footer}>
        {saved && !error ? <Text style={s.ok}>Saved</Text> : null}
        <TButton variant={live ? 'primary' : 'outline'} title={live ? 'Save changes' : 'Save and preview'} loading={saving} onPress={live ? async () => { const tid = await save(); if (tid) { leaving.current = true; router.back(); } } : saveAndPreview} />
        {!live ? <TButton icon="rocket-outline" title="Publish" disabled={saving || !allReady} onPress={publishNow} /> : null}
        {!live ? <TButton variant="secondary" title="Save draft" disabled={saving} onPress={save} /> : null}
      </View>
    </TScreen>
  );
}
