import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Img from './Img';
import { colors, fontSizes, fontWeights, radii, shadows, spacing } from '../theme';

// Square artwork tile for grids (Explore, challenge submissions, profiles).
function ArtworkTileBase({ item, size, onPress, showCreator = true }) {
  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.title || 'Artwork'} by ${item.user.username}`}
      style={({ pressed }) => [styles.tile, { width: size }, pressed && styles.pressed]}
    >
      <Img uri={item.thumbUrl} style={{ width: size, height: size }} />
      {item.winnerPlace ? (
        <View style={styles.trophy}><Ionicons name="trophy" size={14} color={colors.white} /></View>
      ) : item.featured ? (
        <View style={[styles.trophy, styles.star]}><Ionicons name="star" size={14} color={colors.white} /></View>
      ) : null}
      {item.moderationStatus === 'hidden' ? (
        <View style={styles.hidden}><Text style={styles.hiddenText}>Hidden by moderators</Text></View>
      ) : null}
      {showCreator ? (
        <View style={styles.caption}>
          <Text style={styles.captionText} numberOfLines={1}>@{item.user.username}</Text>
          <View style={styles.likes}>
            <Ionicons name="heart" size={12} color={colors.pink} />
            <Text style={styles.likesText}>{item.likeCount}</Text>
          </View>
        </View>
      ) : null}
    </Pressable>
  );
}
export const ArtworkTile = React.memo(ArtworkTileBase);

// Tile for a published or saved character. Uses the exported image when there is one.
function CharacterTileBase({ item, size, onPress, showCreator = true }) {
  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`Character ${item.name}`}
      style={({ pressed }) => [styles.tile, { width: size }, pressed && styles.pressed]}
    >
      {item.imageUrl ? (
        <Img uri={item.imageUrl} contentFit="cover" style={{ width: size, height: size }} />
      ) : (
        <View style={[styles.noImage, { width: size, height: size }]}>
          <Ionicons name="person" size={size * 0.4} color={colors.violet} />
          <Text style={styles.noImageText}>Not exported yet</Text>
        </View>
      )}
      <View style={styles.caption}>
        <Text style={styles.captionText} numberOfLines={1}>{item.name}</Text>
        {item.visibility === 'private' ? <Ionicons name="lock-closed" size={12} color={colors.textMuted} /> : null}
      </View>
      {showCreator ? <Text style={styles.sub} numberOfLines={1}>@{item.creator.username}{item.remixOf ? ' · remix' : ''}</Text> : null}
    </Pressable>
  );
}
export const CharacterTile = React.memo(CharacterTileBase);

const styles = StyleSheet.create({
  tile: { backgroundColor: colors.surface, borderRadius: radii.md, overflow: 'hidden', ...shadows.soft },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  caption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm, paddingTop: spacing.sm, paddingBottom: spacing.sm, gap: 6 },
  captionText: { flex: 1, fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: colors.text },
  sub: { fontSize: fontSizes.xs, color: colors.textMuted, paddingHorizontal: spacing.sm, paddingBottom: spacing.sm, marginTop: -4 },
  likes: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  likesText: { fontSize: fontSizes.xs, color: colors.textMuted, fontWeight: fontWeights.medium },
  trophy: { position: 'absolute', top: 8, right: 8, backgroundColor: colors.orange, borderRadius: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  star: { backgroundColor: colors.pink },
  hidden: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: 'rgba(30,27,58,0.75)', paddingVertical: 4 },
  hiddenText: { color: colors.white, fontSize: fontSizes.xs, textAlign: 'center', fontWeight: fontWeights.bold },
  noImage: { backgroundColor: colors.lavenderSoft, alignItems: 'center', justifyContent: 'center' },
  noImageText: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 4 },
});
