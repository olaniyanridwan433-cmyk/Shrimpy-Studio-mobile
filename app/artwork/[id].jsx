import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api, useFetch, usePaged } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { Avatar, Button, EmptyView, ErrorView, Img, LoadingView, StackScreen } from '../../src/components';
import { fontSizes, fontWeights, radii, spacing, useStyles } from '../../src/theme';
import { timeAgo } from '../../src/utils/format';

function Comment({ item, mine, onDelete, onOpenUser }) {
  const { colors, styles } = useStyles(makeStyles);
  return (
    <View style={styles.comment}>
      <Pressable onPress={() => onOpenUser(item.user.id)} accessibilityRole="button">
        <Avatar name={item.user.username} uri={item.user.avatarUrl} size={34} />
      </Pressable>
      <View style={styles.commentBody}>
        <Text style={styles.commentHead}>
          @{item.user.username} <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
        </Text>
        <Text style={styles.commentText}>{item.body}</Text>
      </View>
      {mine ? (
        <Pressable onPress={() => onDelete(item)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Delete comment">
          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export default function ArtworkDetails() {
  const { colors, styles } = useStyles(makeStyles);
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const art = useFetch(`/submissions/${id}`);
  const comments = usePaged(`/submissions/${id}/comments`, undefined, { limit: 20 });

  // Local overrides so like and comment changes feel instant without refetching.
  const [like, setLike] = useState(null); // { liked, count }
  const [extra, setExtra] = useState([]);
  const [removed, setRemoved] = useState({});
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);
  const [liking, setLiking] = useState(false);
  const [error, setError] = useState('');

  const s = art.data ? art.data.submission : null;
  const liked = like ? like.liked : s ? s.likedByMe : false;
  const likeCount = like ? like.count : s ? s.likeCount : 0;

  const toggleLike = useCallback(async () => {
    if (liking || !s) return;
    setLiking(true);
    const next = !liked;
    setLike({ liked: next, count: Math.max(0, likeCount + (next ? 1 : -1)) });
    try {
      const res = next ? await api.post(`/submissions/${id}/like`) : await api.del(`/submissions/${id}/like`);
      setLike({ liked: res.liked, count: res.likeCount });
    } catch (err) {
      setLike({ liked, count: likeCount });
      Alert.alert('Could not update like', err.message);
    } finally {
      setLiking(false);
    }
  }, [liking, s, liked, likeCount, id]);

  async function post() {
    const body = text.trim();
    if (!body || posting) return;
    setPosting(true);
    setError('');
    try {
      const res = await api.post(`/submissions/${id}/comments`, { body });
      setExtra((e) => [...e, res.comment]);
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  }

  const remove = useCallback((c) => {
    Alert.alert('Delete comment?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.del(`/comments/${c.id}`);
            setRemoved((r) => ({ ...r, [c.id]: true }));
          } catch (err) {
            Alert.alert('Could not delete', err.message);
          }
        },
      },
    ]);
  }, []);

  const mine = !!user && !!s && s.user.id === user.id;
  const removeShowcase = useCallback(() => {
    Alert.alert('Remove this artwork?', 'It will be deleted from the showcase, along with its likes and comments.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.del(`/submissions/${id}`);
            router.back();
          } catch (err) {
            Alert.alert('Could not remove', err.message);
          }
        },
      },
    ]);
  }, [id, router]);

  const openUser = useCallback((uid) => router.push(`/user/${uid}`), [router]);

  if (art.loading) return <StackScreen title="Artwork" scroll={false}><LoadingView /></StackScreen>;
  if (!s) {
    return (
      <StackScreen title="Artwork" scroll={false}>
        <ErrorView message={art.error ? art.error.message : 'Artwork not found.'} onRetry={art.reload} />
      </StackScreen>
    );
  }

  const seen = new Set(comments.items.map((c) => c.id));
  const all = [...comments.items, ...extra.filter((c) => !seen.has(c.id))].filter((c) => !removed[c.id]);

  const header = (
    <View>
      <Img uri={s.imageUrl} contentFit="contain" style={styles.image} />
      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <Text style={styles.title}>{s.title || 'Untitled'}</Text>
          {s.isWinner || s.winnerPlace ? <Text style={styles.winner}>🏆 Challenge winner</Text> : null}
        </View>
        <Pressable onPress={toggleLike} style={styles.likeBtn} accessibilityRole="button" accessibilityLabel={liked ? 'Unlike' : 'Like'} accessibilityState={{ selected: liked }}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={26} color={liked ? colors.pink : colors.textMuted} />
          <Text style={styles.likeCount}>{likeCount}</Text>
        </Pressable>
      </View>
      <Pressable onPress={() => openUser(s.user.id)} style={styles.artist} accessibilityRole="button">
        <Avatar name={s.user.username} uri={s.user.avatarUrl} size={40} />
        <Text style={styles.artistName}>@{s.user.username}</Text>
      </Pressable>
      {s.description ? <Text style={styles.desc}>{s.description}</Text> : null}
      {s.challenge ? (
        <Pressable onPress={() => router.push(`/challenge/${s.challenge.id}`)} style={styles.challenge} accessibilityRole="button">
          <Ionicons name="trophy-outline" size={18} color={colors.primary} />
          <Text style={styles.challengeText} numberOfLines={1}>Submitted to {s.challenge.title}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </Pressable>
      ) : (
        <View style={styles.challenge}>
          <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
          <Text style={styles.challengeText}>Community showcase</Text>
        </View>
      )}
      {mine && s.isShowcase ? (
        <Button title="Remove from showcase" variant="danger" onPress={removeShowcase} style={styles.removeBtn} />
      ) : null}
      <Text style={styles.commentsTitle}>Comments</Text>
    </View>
  );

  let empty = null;
  if (comments.loading) empty = <LoadingView />;
  else if (comments.error) empty = <ErrorView message={comments.error.message} onRetry={comments.reload} />;
  else empty = <EmptyView title="No comments yet" message="Say something nice!" />;

  return (
    <StackScreen title="Artwork" scroll={false}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={all}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => <Comment item={item} mine={!!user && item.user.id === user.id} onDelete={remove} onOpenUser={openUser} />}
          ListHeaderComponent={header}
          ListEmptyComponent={all.length === 0 ? empty : null}
          ListFooterComponent={comments.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.spin} /> : <View style={styles.spin} />}
          onEndReached={comments.loadMore}
          onEndReachedThreshold={0.4}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={8}
          windowSize={5}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.composer}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Add a comment..."
            placeholderTextColor={colors.textMuted}
            maxLength={300}
            style={styles.input}
            accessibilityLabel="Comment"
            editable={!posting}
          />
          <Pressable onPress={post} disabled={!text.trim() || posting} style={[styles.send, (!text.trim() || posting) && styles.sendOff]} accessibilityRole="button" accessibilityLabel="Post comment">
            {posting ? <ActivityIndicator color={colors.white} /> : <Ionicons name="send" size={18} color={colors.white} />}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.lg },
  image: { width: '100%', height: 340, borderRadius: radii.lg, backgroundColor: colors.lavenderSoft },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg },
  title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text },
  winner: { color: colors.orange, fontWeight: fontWeights.bold, fontSize: fontSizes.sm, marginTop: 2 },
  likeBtn: { alignItems: 'center', paddingLeft: spacing.md, minWidth: 48 },
  likeCount: { fontSize: fontSizes.xs, color: colors.textMuted, fontWeight: fontWeights.bold },
  artist: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  artistName: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  desc: { fontSize: fontSizes.md, color: colors.text, marginTop: spacing.md, lineHeight: 22 },
  challenge: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.lavenderSoft, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.lg },
  challengeText: { flex: 1, color: colors.primary, fontWeight: fontWeights.bold, fontSize: fontSizes.sm },
  commentsTitle: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm },
  comment: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm, alignItems: 'flex-start' },
  commentBody: { flex: 1 },
  commentHead: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: colors.text },
  time: { fontWeight: fontWeights.regular, color: colors.textMuted, fontSize: fontSizes.xs },
  commentText: { fontSize: fontSizes.sm, color: colors.text, marginTop: 2, lineHeight: 20 },
  spin: { height: spacing.lg },
  error: { color: colors.danger, fontSize: fontSizes.xs, paddingHorizontal: spacing.lg },
  composer: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.background },
  removeBtn: { marginTop: spacing.md },
  input: { flex: 1, minHeight: 44, borderRadius: radii.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.lg, color: colors.text },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sendOff: { opacity: 0.4 },
});
