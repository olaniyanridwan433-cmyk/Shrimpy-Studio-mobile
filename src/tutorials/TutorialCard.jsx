import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Img from '../components/Img';
import Avatar from '../components/Avatar';
import { fontSizes, fontWeights, lightColors, radii, shadows, spacing, useTheme } from '../theme';

const make = (c, isDark) =>
  StyleSheet.create({
    card: { backgroundColor: c.surface, borderRadius: radii.lg, overflow: 'hidden', marginBottom: spacing.md, ...(isDark ? { borderWidth: 1, borderColor: c.border } : shadows.soft) },
    pressed: { opacity: 0.94 },
    thumb: { width: '100%', height: 160, backgroundColor: c.lavenderSoft },
    body: { padding: spacing.md },
    title: { fontSize: fontSizes.md, fontWeight: fontWeights.heavy, color: c.text },
    desc: { fontSize: fontSizes.sm, color: c.textMuted, marginTop: 4, lineHeight: 20 },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
    tag: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radii.pill, backgroundColor: c.lavenderSoft },
    tagText: { fontSize: fontSizes.xs, fontWeight: fontWeights.medium, color: c.primary },
    level: { backgroundColor: c.pinkSoft },
    levelText: { color: c.pink },
    foot: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: spacing.sm },
    creator: { flex: 1, fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: c.text },
    stat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    statText: { fontSize: fontSizes.xs, color: c.textMuted, fontWeight: fontWeights.medium },
    ribbon: { position: 'absolute', top: 8, left: 8, flexDirection: 'row', gap: 6 },
    badge: { backgroundColor: 'rgba(30,27,58,0.8)', borderRadius: radii.pill, paddingHorizontal: 9, paddingVertical: 3, flexDirection: 'row', alignItems: 'center', gap: 4 },
    badgeText: { color: '#FFFFFF', fontSize: fontSizes.xs, fontWeight: fontWeights.bold },
    star: { backgroundColor: c.pink },
    warn: { backgroundColor: c.danger },
  });

// Feed card: optimized 480px thumbnail only. forceLight is for the profile screen, which is always light.
function TutorialCardBase({ item, onPress, forceLight = false }) {
  const theme = useTheme();
  const c = forceLight ? lightColors : theme.colors;
  const isDark = !forceLight && theme.isDark;
  const s = useMemo(() => make(c, isDark), [c, isDark]);
  const hidden = item.moderationStatus === 'hidden';
  const draft = item.status === 'draft';

  return (
    <Pressable
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${item.difficulty}, by ${item.creator.username}`}
      style={({ pressed }) => [s.card, pressed && s.pressed]}
    >
      <View>
        <Img uri={item.thumbUrl} style={s.thumb} />
        <View style={s.ribbon}>
          {item.featured ? <View style={[s.badge, s.star]}><Ionicons name="star" size={11} color="#FFFFFF" /><Text style={s.badgeText}>Featured</Text></View> : null}
          {draft ? <View style={s.badge}><Text style={s.badgeText}>Draft</Text></View> : null}
          {hidden ? <View style={[s.badge, s.warn]}><Text style={s.badgeText}>Hidden by moderators</Text></View> : null}
          {item.hasVideo ? <View style={s.badge}><Ionicons name="logo-youtube" size={12} color="#FFFFFF" /><Text style={s.badgeText}>Video</Text></View> : null}
        </View>
      </View>
      <View style={s.body}>
        <Text style={s.title} numberOfLines={2}>{item.title}</Text>
        {item.description ? <Text style={s.desc} numberOfLines={2}>{item.description}</Text> : null}
        <View style={s.tags}>
          <View style={s.tag}><Text style={s.tagText}>{item.category}</Text></View>
          <View style={[s.tag, s.level]}><Text style={[s.tagText, s.levelText]}>{item.difficulty}</Text></View>
          <View style={s.tag}><Text style={s.tagText}>{item.stepCount} step{item.stepCount === 1 ? '' : 's'}</Text></View>
        </View>
        <View style={s.foot}>
          <Avatar name={item.creator.username} uri={item.creator.avatarUrl} size={26} />
          <Text style={s.creator} numberOfLines={1}>@{item.creator.username}</Text>
          <View style={s.stat}><Ionicons name="heart" size={13} color={c.pink} /><Text style={s.statText}>{item.likeCount}</Text></View>
          <View style={s.stat}><Ionicons name="chatbubble" size={12} color={c.textMuted} /><Text style={s.statText}>{item.commentCount}</Text></View>
        </View>
      </View>
    </Pressable>
  );
}

export default React.memo(TutorialCardBase);
