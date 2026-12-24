import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { api, useFetch } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import Avatar from '../../src/components/Avatar';
import Img from '../../src/components/Img';
import { fontSizes, fontWeights, radii, shadows, spacing, useTheme } from '../../src/theme';
import { REPORT_REASONS } from '../../src/tutorials/constants';
import Comments from '../../src/tutorials/Comments';
import { youtubeThumb } from '../../src/tutorials/youtube';
import { TButton, TCard, TChip, TError, TLoading, TScreen, useThemedStyles } from '../../src/tutorials/ui';
import { compactNumber, formatDate } from '../../src/utils/format';

const make = (c, isDark) =>
  StyleSheet.create({
    hero: { width: '100%', aspectRatio: 16 / 10, borderRadius: radii.lg, backgroundColor: c.lavenderSoft },
    title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: c.text, marginTop: spacing.lg },
    creatorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
    creatorName: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: c.text },
    date: { fontSize: fontSizes.xs, color: c.textMuted },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
    tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: c.lavenderSoft },
    tagText: { fontSize: fontSizes.xs, fontWeight: fontWeights.medium, color: c.primary },
    level: { backgroundColor: c.pinkSoft },
    levelText: { color: c.pink },
    desc: { fontSize: fontSizes.md, color: c.text, lineHeight: 23, marginTop: spacing.md },
    actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
    act: { flex: 1, minHeight: 46, borderRadius: radii.pill, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    actOn: { borderColor: c.primary, backgroundColor: c.lavenderSoft },
    actText: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: c.textMuted },
    actTextOn: { color: c.primary },
    section: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: c.text, marginTop: spacing.xl, marginBottom: spacing.md },
    video: { borderRadius: radii.lg, overflow: 'hidden', backgroundColor: c.surface, ...(isDark ? { borderWidth: 1, borderColor: c.border } : shadows.soft) },
    videoImg: { width: '100%', aspectRatio: 16 / 9, backgroundColor: c.lavenderSoft },
    play: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
    playDot: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
    videoText: { padding: spacing.md },
    videoTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: c.text },
    videoSub: { fontSize: fontSizes.xs, color: c.textMuted, marginTop: 2 },
    step: { marginBottom: spacing.md },
    stepHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    stepNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' },
    stepNumText: { color: c.onPrimary, fontWeight: fontWeights.heavy, fontSize: fontSizes.sm },
    stepTitle: { flex: 1, fontSize: fontSizes.md, fontWeight: fontWeights.heavy, color: c.text },
    stepBody: { fontSize: fontSizes.md, color: c.text, lineHeight: 23, marginTop: spacing.sm },
    stepImg: { width: '100%', borderRadius: radii.md, marginTop: spacing.md, backgroundColor: c.lavenderSoft },
    owner: { backgroundColor: c.lavenderSoft, borderRadius: radii.lg, padding: spacing.md, marginBottom: spacing.lg, gap: spacing.sm },
    ownerText: { fontSize: fontSizes.sm, color: c.text, lineHeight: 20 },
    ownerRow: { flexDirection: 'row', gap: spacing.sm },
    flex1: { flex: 1 },
    problems: { fontSize: fontSizes.sm, color: c.danger, lineHeight: 20 },
    report: { marginTop: spacing.lg },
    reportChips: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginBottom: spacing.md },
    reportNote: { fontSize: fontSizes.sm, color: c.textMuted, marginTop: spacing.sm },
  });

function Action({ s, icon, label, on, onPress, color, idle }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={label} style={[s.act, on && s.actOn]}>
      <Ionicons name={icon} size={18} color={on ? color : idle} />
      <Text style={[s.actText, on && s.actTextOn]}>{label}</Text>
    </Pressable>
  );
}

export default function TutorialDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const s = useThemedStyles(make);
  const q = useFetch(`/tutorials/${id}`);
  const t = q.data ? q.data.tutorial : null;

  const [engage, setEngage] = useState({ liked: false, likeCount: 0, saved: false, bookmarkCount: 0, commentCount: 0 });
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState([]);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState('');
  const [reported, setReported] = useState(false);
  const inflight = useRef({});

  // Seed the like/bookmark state whenever fresh data arrives.
  useEffect(() => {
    if (t) setEngage({ liked: t.likedByMe, likeCount: t.likeCount, saved: t.bookmarkedByMe, bookmarkCount: t.bookmarkCount, commentCount: t.commentCount });
  }, [t]);

  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) { first.current = false; return; }
      q.silentRefresh(); // pick up edits made in the editor
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const isOwner = !!(user && t && t.creator.id === user.id);
  const isLive = !!t && (t.status ? t.status === 'published' && t.moderationStatus === 'approved' : true);

  const toggle = useCallback(
    async (kind) => {
      if (inflight.current[kind]) return;
      inflight.current[kind] = true;
      const like = kind === 'like';
      const was = like ? engage.liked : engage.saved;
      const key = like ? 'liked' : 'saved';
      const countKey = like ? 'likeCount' : 'bookmarkCount';
      setEngage((e) => ({ ...e, [key]: !was, [countKey]: Math.max(0, e[countKey] + (was ? -1 : 1)) }));
      try {
        const path = `/tutorials/${id}/${like ? 'like' : 'bookmark'}`;
        const res = was ? await api.del(path) : await api.post(path);
        setEngage((e) => ({ ...e, [key]: like ? res.liked : res.bookmarked, [countKey]: like ? res.likeCount : res.bookmarkCount }));
      } catch (err) {
        setEngage((e) => ({ ...e, [key]: was, [countKey]: Math.max(0, e[countKey] + (was ? 1 : -1)) }));
        Alert.alert('Could not update', err.message);
      } finally {
        inflight.current[kind] = false;
      }
    },
    [engage.liked, engage.saved, id]
  );

  const openVideo = useCallback(() => {
    Linking.openURL(t.videoUrl).catch(() => Alert.alert('Could not open the video', 'Copy this link into YouTube: ' + t.videoUrl));
  }, [t]);

  const changeStatus = useCallback(
    async (action) => {
      setBusy(true);
      setProblems([]);
      try {
        await api.post(`/tutorials/${id}/${action}`);
        await q.silentRefresh();
      } catch (err) {
        if (err.details && err.details.length) setProblems(err.details);
        else Alert.alert('Could not update', err.message);
      } finally {
        setBusy(false);
      }
    },
    [id, q]
  );

  const confirmDelete = useCallback(() => {
    Alert.alert('Delete this tutorial?', 'Its images, likes and comments will be deleted for good.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await api.del(`/tutorials/${id}`);
            router.back();
          } catch (err) {
            setBusy(false);
            Alert.alert('Could not delete', err.message);
          }
        },
      },
    ]);
  }, [id, router]);

  const sendReport = useCallback(async () => {
    if (!reason) return;
    setBusy(true);
    try {
      await api.post(`/tutorials/${id}/report`, { reason });
      setReported(true);
      setReporting(false);
    } catch (err) {
      Alert.alert('Could not send report', err.message);
    } finally {
      setBusy(false);
    }
  }, [id, reason]);

  const countChange = useCallback((d) => setEngage((e) => ({ ...e, commentCount: Math.max(0, e.commentCount + d) })), []);

  if (q.loading) return <TScreen title="Tutorial" scroll={false}><TLoading /></TScreen>;
  if (!t) return <TScreen title="Tutorial" scroll={false}><TError message={q.error ? q.error.message : 'Tutorial not found.'} onRetry={q.reload} /></TScreen>;

  const hidden = t.moderationStatus === 'hidden';
  return (
    <TScreen title="Tutorial">
      {isOwner ? (
        <View style={s.owner}>
          <Text style={s.ownerText}>
            {hidden
              ? 'Moderators have hidden this tutorial, so only you can see it. Edit it, or contact support if you think this is a mistake.'
              : t.status === 'draft'
                ? 'This is a preview. Only you can see it until you publish.'
                : 'Your tutorial is live. Changes you save appear straight away.'}
          </Text>
          {problems.length ? <Text style={s.problems}>{problems.map((p) => `• ${p}`).join('\n')}</Text> : null}
          <View style={s.ownerRow}>
            <TButton small title="Edit" variant="outline" icon="create-outline" onPress={() => router.push(`/tutorial/edit/${id}`)} style={s.flex1} />
            {t.status === 'draft' ? (
              <TButton small title="Publish" icon="rocket-outline" loading={busy} onPress={() => changeStatus('publish')} style={s.flex1} />
            ) : (
              <TButton small title="Unpublish" variant="secondary" loading={busy} onPress={() => changeStatus('unpublish')} style={s.flex1} />
            )}
            <TButton small title="Delete" variant="danger" disabled={busy} onPress={confirmDelete} />
          </View>
        </View>
      ) : null}

      <Img uri={t.imageUrl || t.thumbUrl} style={s.hero} accessibilityLabel={t.title} />
      <Text style={s.title}>{t.title}</Text>
      <Pressable onPress={() => router.push(`/user/${t.creator.id}`)} style={s.creatorRow} accessibilityRole="button" accessibilityLabel={`Open ${t.creator.username}'s profile`}>
        <Avatar name={t.creator.username} uri={t.creator.avatarUrl} size={36} />
        <View>
          <Text style={s.creatorName}>@{t.creator.username}</Text>
          <Text style={s.date}>{formatDate(t.createdAt)}</Text>
        </View>
      </Pressable>
      <View style={s.tags}>
        <View style={s.tag}><Text style={s.tagText}>{t.category}</Text></View>
        <View style={[s.tag, s.level]}><Text style={[s.tagText, s.levelText]}>{t.difficulty}</Text></View>
        <View style={s.tag}><Text style={s.tagText}>{t.stepCount} step{t.stepCount === 1 ? '' : 's'}</Text></View>
      </View>
      <Text style={s.desc}>{t.description}</Text>

      {isLive ? (
        <View style={s.actions}>
          <Action s={s} icon={engage.liked ? 'heart' : 'heart-outline'} label={compactNumber(engage.likeCount)} on={engage.liked} color={colors.pink} onPress={() => toggle('like')} idle={colors.textMuted} />
          <Action s={s} icon={engage.saved ? 'bookmark' : 'bookmark-outline'} label={engage.saved ? 'Saved' : 'Save'} on={engage.saved} color={colors.primary} onPress={() => toggle('bookmark')} idle={colors.textMuted} />
          {!isOwner ? <Action s={s} icon="flag-outline" label={reported ? 'Reported' : 'Report'} on={reported} color={colors.danger} onPress={() => (reported ? null : setReporting((v) => !v))} idle={colors.textMuted} /> : null}
        </View>
      ) : null}

      {reporting ? (
        <TCard style={s.report}>
          <Text style={s.stepTitle}>Why are you reporting this?</Text>
          <View style={[s.reportChips, { marginTop: spacing.md }]}>
            {REPORT_REASONS.map((r) => <TChip key={r.key} label={r.label} selected={reason === r.key} onPress={() => setReason(r.key)} />)}
          </View>
          <TButton title="Send report" variant="danger" disabled={!reason} loading={busy} onPress={sendReport} />
          <Text style={s.reportNote}>Moderators review reports. The creator is not told who reported.</Text>
        </TCard>
      ) : null}

      {t.videoUrl ? (
        <>
          <Text style={s.section} accessibilityRole="header">Watch the video</Text>
          <Pressable onPress={openVideo} style={s.video} accessibilityRole="button" accessibilityLabel="Watch the video on YouTube">
            <View>
              {t.videoId ? <Img uri={youtubeThumb(t.videoId)} style={s.videoImg} /> : <View style={[s.videoImg, { backgroundColor: '#000' }]} />}
              <View style={s.play}><View style={s.playDot}><Ionicons name="play" size={30} color="#FFFFFF" /></View></View>
            </View>
            <View style={s.videoText}>
              <Text style={s.videoTitle}>Watch on YouTube</Text>
              <Text style={s.videoSub}>Opens in YouTube. The written steps below work on their own.</Text>
            </View>
          </Pressable>
        </>
      ) : null}

      <Text style={s.section} accessibilityRole="header">Steps</Text>
      {t.steps.map((st) => (
        <TCard key={st.id} style={s.step}>
          <View style={s.stepHead}>
            <View style={s.stepNum}><Text style={s.stepNumText}>{st.order}</Text></View>
            <Text style={s.stepTitle}>{st.title}</Text>
          </View>
          <Text style={s.stepBody}>{st.body}</Text>
          {st.imageUrl ? (
            <Img
              uri={st.imageUrl}
              contentFit="contain"
              style={[s.stepImg, { aspectRatio: st.imageWidth && st.imageHeight ? st.imageWidth / st.imageHeight : 4 / 3 }]}
              accessibilityLabel={`Step ${st.order}: ${st.title}`}
            />
          ) : null}
        </TCard>
      ))}

      {isLive ? <Comments tutorialId={id} viewer={user} isOwner={isOwner} onCountChange={countChange} /> : null}
    </TScreen>
  );
}
