import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';
import { selectAsset, selectColor } from './config';
import { CATEGORY_META, EDITOR_ORDER, MANIFEST, getAsset } from './manifest';

// Category tabs, the parts for the active tab and a colour row. Controlled: parent owns `config`.
export default function CharacterEditor({ config, onChange }) {
  const [category, setCategory] = useState('body');
  const layer = config.layers[category];
  const asset = layer ? getAsset(category, layer.assetId) : null;
  const palette = asset && asset.colors ? asset.colors : null;

  const pickAsset = useCallback((id) => onChange(selectAsset(config, category, id)), [config, category, onChange]);
  const pickColor = useCallback((c) => onChange(selectColor(config, category, c)), [config, category, onChange]);

  return (
    <View>
      <FlatList
        horizontal
        data={EDITOR_ORDER}
        keyExtractor={(c) => c}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
        renderItem={({ item }) => {
          const on = item === category;
          return (
            <Pressable onPress={() => setCategory(item)} style={[styles.tab, on && styles.tabOn]} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={CATEGORY_META[item].label}>
              <Ionicons name={CATEGORY_META[item].icon} size={20} color={on ? colors.white : colors.primary} />
              <Text style={[styles.tabText, on && styles.tabTextOn]}>{CATEGORY_META[item].label}</Text>
            </Pressable>
          );
        }}
      />

      {category === 'skin' ? (
        <View style={styles.swatches}>
          {MANIFEST.skin.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => pickAsset(a.id)}
              accessibilityRole="button"
              accessibilityLabel={a.label}
              accessibilityState={{ selected: layer.assetId === a.id }}
              style={[styles.swatch, { backgroundColor: a.swatch }, layer.assetId === a.id && styles.swatchOn]}
            />
          ))}
        </View>
      ) : (
        <FlatList
          key={category}
          horizontal
          data={MANIFEST[category]}
          keyExtractor={(a) => a.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.parts}
          renderItem={({ item }) => {
            const on = layer && layer.assetId === item.id;
            return (
              <Pressable onPress={() => pickAsset(item.id)} style={[styles.part, on && styles.partOn]} accessibilityRole="button" accessibilityState={{ selected: !!on }} accessibilityLabel={item.label}>
                <Text style={[styles.partText, on && styles.partTextOn]}>{item.label}</Text>
              </Pressable>
            );
          }}
        />
      )}

      {palette && category !== 'skin' ? (
        <View style={styles.swatches}>
          {palette.map((c) => (
            <Pressable
              key={c}
              onPress={() => pickColor(c)}
              accessibilityRole="button"
              accessibilityLabel={`Colour ${c}`}
              accessibilityState={{ selected: layer.color === c }}
              style={[styles.swatch, { backgroundColor: c }, layer.color === c && styles.swatchOn]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingVertical: spacing.sm },
  tab: { alignItems: 'center', justifyContent: 'center', minWidth: 68, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.md, backgroundColor: colors.lavenderSoft },
  tabOn: { backgroundColor: colors.primary },
  tabText: { fontSize: fontSizes.xs, color: colors.primary, fontWeight: fontWeights.bold, marginTop: 2 },
  tabTextOn: { color: colors.white },
  parts: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingVertical: spacing.sm },
  part: { minHeight: 44, paddingHorizontal: spacing.lg, borderRadius: radii.pill, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  partOn: { borderColor: colors.primary, backgroundColor: colors.lavenderSoft },
  partText: { color: colors.text, fontWeight: fontWeights.medium, fontSize: fontSizes.sm },
  partTextOn: { color: colors.primary, fontWeight: fontWeights.bold },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: colors.border },
  swatchOn: { borderColor: colors.primary, borderWidth: 4 },
});
