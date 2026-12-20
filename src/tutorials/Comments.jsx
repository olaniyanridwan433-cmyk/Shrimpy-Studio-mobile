import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { api, usePaged } from '../api';
import Avatar from '../components/Avatar';
import { fontSizes, fontWeights, radii, spacing } from '../theme';
import { LIMITS } from './constants';
import { TButton, TError, TField, TLoading, useThemedStyles } from './ui';
import { timeAgo } from '../utils/format';

const make = (c) =>
  StyleSheet.create({
    title: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: c.text, marginTop: spacing.xl, marginBottom: spacing.xs },
    sub: { fontSize: fontSizes.sm, color: c.textMuted, marginBottom: spacing.md },
    item: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
    bubble: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
    name: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: c.text },
    creatorTag: { backgroundColor: c.lavenderSoft, borderRadius: radii.pill, paddingHorizontal: 8, paddingVertical: 1 },
    creatorTagText: { fontSize: 11, fontWeight: fontWeights.bold, color: c.primary },
    time: { fontSize: fontSizes.xs, color: c.textMuted },
    body: { fontSize: fontSizes.sm, color: c.text, marginTop: 2, lineHeight: 20 },
    actions: { flexDirection: 'row', gap: spacing.lg, marginTop: 4 },
    action: { fontSize: fontSizes.xs, fontWeight: fontWeights.bold, color: c.textMuted },
    replies: { marginTop: spacing.sm, paddingLeft: spacing.md, borderLeftWidth: 2, borderLeftColor: c.border },
    replyTo: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: c.lavenderSoft, borderRadius: radii.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginBottom: spacing.sm },
    replyToText: { fontSize: fontSizes.sm, color: c.primary, fontWeight: fontWeights.medium },
    more: { marginBottom: spacing.md },
    err: { fontSize: fontSizes.xs, color: c.danger, marginBottom: spacing.sm },
  });

function Row({ c, s, canDeleteOf, onDelete, onReply }) {
  return (
    <View style={s.item}>
      <Avatar name={c.user.username} uri={c.user.avatarUrl} size={32} />
      <View style={s.bubble}>
        <View style={s.nameRow}>
          <Text style={s.name}>@{c.user.username}</Text>
          {c.isCreator ? <View style={s.creatorTag}><Text style={s.creatorTagText}>Creator</Text></View> : null}
          <Text style={s.time}>{timeAgo(c.createdAt)}</Text>
        </View>
        <Text style={s.body}>{c.body}</Text>
        <View style={s.actions}>
          {onReply ? <Pressable onPress={() => onReply(c)} hitSlop={8} accessibilityRole="button"><Text style={s.action}>Reply</Text></Pressable> : null}
          {canDeleteOf(c) ? <Pressable onPress={() => onDelete(c)} hitSlop={8} accessibilityRole="button"><Text style={s.action}>Delete</Text></Pressable> : null}
        </View>
        {c.replies && c.replies.length ? (
          <View style={s.replies}>
            {c.replies.map((r) => (
              <Row key={r.id} c={r} s={s} canDeleteOf={canDeleteOf} onDelete={onDelete} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

// Questions and answers. Posted comments are merged locally so the list never has to reload.
export default function Comments({ tutorialId, viewer, isOwner, onCountChange }) {
  const s = useThemedStyles(make);
  const list = usePaged(`/tutorials/${tutorialId}/comments`, undefined, { limit: 10 });
  const [added, setAdded] = useState([]); // new top-level comments
  const [addedReplies, setAddedReplies] = useState({}); // parentId -> replies
  const [removed, setRemoved] = useState({});
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const canModerate = !!viewer && (isOwner || viewer.role === 'admin');
  const canDeleteOf = useCallback((c) => !!viewer && (canModerate || (c.user && c.user.id === viewer.id)), [viewer, canModerate]);

  const items = useMemo(() => {
    const seen = new Set();
    const tops = [];
    list.items.concat(added).forEach((c) => {
      if (seen.has(c.id) || removed[c.id]) return;
      seen.add(c.id);
      const known = new Set((c.replies || []).map((r) => r.id));
      const extra = (addedReplies[c.id] || []).filter((r) => !known.has(r.id) && !removed[r.id]);
      tops.push({ ...c, replies: (c.replies || []).filter((r) => !removed[r.id]).concat(extra) });
    });
    return tops;
  }, [list.items, added, addedReplies, removed]);

  const send = useCallback(async () => {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await api.post(`/tutorials/${tutorialId}/comments`, replyTo ? { body, parentId: replyTo.id } : { body });
      const c = res.comment;
      if (c.parentId) setAddedReplies((m) => ({ ...m, [c.parentId]: (m[c.parentId] || []).concat(c) }));
      else setAdded((a) => a.concat(c));
      setText('');
      setReplyTo(null);
      onCountChange(1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [text, busy, replyTo, tutorialId, onCountChange]);

  const remove = useCallback(
    (c) => {
      Alert.alert('Delete comment?', c.replies && c.replies.length ? 'Its replies will be deleted too.' : 'This cannot be undone.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.del(`/tutorials/comments/${c.id}`);
              setRemoved((m) => ({ ...m, [c.id]: true }));
              onCountChange(-(1 + (c.replies ? c.replies.length : 0)));
            } catch (e) {
              Alert.alert('Could not delete', e.message);
            }
          },
        },
      ]);
    },
    [onCountChange]
  );

  let body;
  if (list.loading) body = <TLoading label="Loading comments..." />;
  else if (list.error) body = <TError message={list.error.message} onRetry={list.reload} />;
  else if (!items.length) body = <Text style={s.sub}>No questions yet. Ask the creator anything about this tutorial.</Text>;
  else {
    body = items.map((c) => (
      <Row key={c.id} c={c} s={s} canDeleteOf={canDeleteOf} onDelete={remove} onReply={viewer ? setReplyTo : null} />
    ));
  }

  return (
    <View>
      <Text style={s.title} accessibilityRole="header">Questions and comments</Text>
      {body}
      {list.hasMore ? (
        <TButton title={list.moreError ? 'Could not load. Try again' : 'Load more'} variant="secondary" loading={list.loadingMore} onPress={list.loadMore} style={s.more} />
      ) : null}
      {replyTo ? (
        <View style={s.replyTo}>
          <Text style={s.replyToText} numberOfLines={1}>Replying to @{replyTo.user.username}</Text>
          <Pressable onPress={() => setReplyTo(null)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Cancel reply"><Text style={s.replyToText}>Cancel</Text></Pressable>
        </View>
      ) : null}
      <TField
        multiline
        value={text}
        onChangeText={setText}
        maxLength={LIMITS.comment}
        placeholder={replyTo ? 'Write a reply' : 'Ask a question or leave a comment'}
        label={replyTo ? 'Your reply' : 'Your question'}
        inputStyle={{ minHeight: 72 }}
        style={{ marginBottom: spacing.sm }}
      />
      {error ? <Text style={s.err}>{error}</Text> : null}
      <TButton title={replyTo ? 'Send reply' : 'Post'} onPress={send} loading={busy} disabled={!text.trim()} />
    </View>
  );
}
