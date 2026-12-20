import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { usePaged } from '../../src/api';
import { fontSizes, radii, spacing, useTheme } from '../../src/theme';
import { CATEGORIES, DIFFICULTIES } from '../../src/tutorials/constants';
import TutorialCard from '../../src/tutorials/TutorialCard';
import { TButton, TChip, TEmpty, TError, TLoading, TScreen, useThemedStyles } from '../../src/tutorials/ui';

const SOURCES = [
  { key: 'all', label: 'All' },
  { key: 'popular', label: 'Popular' },
  { key: 'saved', label: 'Saved' },
  { key: 'mine', label: 'My tutorials' },
];

const makeStyles = (c) =>
  StyleSheet.create({
    content: { padding: spacing.lg, paddingBottom: spacing.xxl },
    search: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderRadius: radii.pill, borderWidth: 1, borderColor: c.border, paddingHorizontal: spacing.md, minHeight: 46, marginBottom: spacing.md },
    searchInput: { flex: 1, fontSize: fontSizes.md, color: c.text, paddingVertical: 8, marginLeft: spacing.sm },
    row: { marginBottom: spacing.sm },
    rowContent: { paddingRight: spacing.lg },
    label: { fontSize: fontSizes.xs, color: c.textMuted, marginBottom: 4, marginTop: spacing.xs },
    footer: { height: spacing.xl },
  });

export default function Tutorials() {
  const router = useRouter();
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const [source, setSource] = useState('all');
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');

  // One request per pause in typing, not per key press (kind to slow connections).
  useEffect(() => {
    const id = setTimeout(() => setSearch(text.trim()), 400);
    return () => clearTimeout(id);
  }, [text]);

  const browse = source === 'all' || source === 'popular';
  const path = source === 'saved' ? '/me/bookmarks' : source === 'mine' ? '/me/tutorials' : '/tutorials';
  const params = useMemo(
    () => (browse ? { q: search, category, difficulty, sort: source === 'popular' ? 'popular' : undefined } : undefined),
    [browse, search, category, difficulty, source]
  );
  const list = usePaged(path, params, { limit: 10 });

  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) { first.current = false; return; }
      list.refresh();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const open = useCallback((t) => router.push(`/tutorial/${t.id}`), [router]);
  const renderItem = useCallback(({ item }) => <TutorialCard item={item} onPress={open} />, [open]);
  const newTutorial = useCallback(() => router.push('/tutorial/edit/new'), [router]);

  const filtersActive = !!(search || category || difficulty);
  let empty;
  if (list.loading) empty = <TLoading />;
  else if (list.error) empty = <TError message={list.error.message} onRetry={list.reload} />;
  else if (source === 'saved') empty = <TEmpty title="Nothing saved yet" message="Tap the bookmark on a tutorial to keep it here." />;
  else if (source === 'mine') empty = <TEmpty title="No tutorials yet" message="Teach something you know. Photograph a sketchbook page or upload your digital steps." action={<TButton title="New tutorial" onPress={newTutorial} />} />;
  else empty = <TEmpty title={filtersActive ? 'No tutorials match' : 'No tutorials yet'} message={filtersActive ? 'Try a different search or clear the filters.' : 'Be the first to teach the community.'} />;

  const header = (
    <View>
      <View style={s.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Search tutorials"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          selectionColor={colors.primary}
          accessibilityLabel="Search tutorials"
          style={s.searchInput}
        />
        {text ? <Ionicons name="close-circle" size={18} color={colors.textMuted} onPress={() => setText('')} accessibilityLabel="Clear search" /> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.row} contentContainerStyle={s.rowContent}>
        {SOURCES.map((o) => <TChip key={o.key} label={o.label} selected={source === o.key} onPress={() => setSource(o.key)} />)}
      </ScrollView>
      {browse ? (
        <>
          <Text style={s.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.row} contentContainerStyle={s.rowContent}>
            <TChip label="Any" selected={!category} onPress={() => setCategory('')} />
            {CATEGORIES.map((cat) => <TChip key={cat} label={cat} selected={category === cat} onPress={() => setCategory(category === cat ? '' : cat)} />)}
          </ScrollView>
          <Text style={s.label}>Difficulty</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.row} contentContainerStyle={s.rowContent}>
            <TChip label="Any" selected={!difficulty} onPress={() => setDifficulty('')} />
            {DIFFICULTIES.map((d) => <TChip key={d} label={d} selected={difficulty === d} onPress={() => setDifficulty(difficulty === d ? '' : d)} />)}
          </ScrollView>
        </>
      ) : null}
    </View>
  );

  return (
    <TScreen
      tabRoot
      scroll={false}
      title="Tutorials"
      right={<Ionicons name="add-circle" size={32} color={colors.primary} onPress={newTutorial} accessibilityRole="button" accessibilityLabel="New tutorial" />}
    >
      <FlatList
        data={list.items}
        keyExtractor={(t) => t.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={list.loadingMore ? <ActivityIndicator color={colors.primary} style={s.footer} /> : <View style={s.footer} />}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.4}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} colors={[colors.primary]} progressBackgroundColor={colors.surface} />}
        contentContainerStyle={s.content}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews
      />
    </TScreen>
  );
}
