import React, { useCallback, useRef } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { usePaged } from '../../src/api';
import { Button, CharacterTile, EmptyView, ErrorView, LoadingView } from '../../src/components';
import { colors, fontSizes, fontWeights, radii, spacing } from '../../src/theme';

const GAP = spacing.md;

export default function Create() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const size = Math.floor((width - spacing.lg * 2 - GAP) / 2);
  const mine = usePaged('/me/characters', undefined, { limit: 20 });

  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) { first.current = false; return; }
      mine.refresh();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  const open = useCallback((c) => router.push(`/character/${c.id}`), [router]);
  const renderItem = useCallback(({ item }) => <CharacterTile item={item} size={size} onPress={open} showCreator={false} />, [size, open]);

  let empty;
  if (mine.loading) empty = <LoadingView />;
  else if (mine.error) empty = <ErrorView message={mine.error.message} onRetry={mine.reload} />;
  else empty = <EmptyView title="No characters yet" message="Build your first one above. You can design it without a connection and save it when you are online." />;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={mine.items}
        keyExtractor={(c) => c.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={renderItem}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Create</Text>
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Character Creator</Text>
              <Text style={styles.heroText}>Mix bodies, faces, hair, clothes and scenes to make your own character.</Text>
              <Button title="New character" onPress={() => router.push('/character/edit/new')} />
            </View>
            <Text style={styles.sub}>My characters</Text>
          </View>
        }
        ListEmptyComponent={empty}
        ListFooterComponent={mine.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : <View style={styles.footer} />}
        onEndReached={mine.loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={<RefreshControl refreshing={mine.refreshing} onRefresh={mine.refresh} colors={[colors.primary]} />}
        contentContainerStyle={styles.content}
        windowSize={5}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  row: { gap: GAP, marginBottom: GAP },
  title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, marginBottom: spacing.md },
  hero: { backgroundColor: colors.lavenderSoft, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.sm },
  heroTitle: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.primary },
  heroText: { color: colors.textMuted, fontSize: fontSizes.sm, marginBottom: spacing.sm, lineHeight: 20 },
  sub: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  footer: { height: spacing.xl },
});
