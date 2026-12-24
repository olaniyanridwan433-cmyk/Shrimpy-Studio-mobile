import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Img from './Img';
import { fontWeights, useStyles } from '../theme';

// Shows the profile picture when there is one, otherwise the first letter of the name.
function Avatar({ name = '?', uri, size = 40, style }) {
  const { styles } = useStyles(makeStyles);
  const initial = (String(name).trim()[0] || '?').toUpperCase();
  const box = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return (
      <View style={[box, styles.clip, style]} accessibilityLabel={`${name} avatar`}>
        <Img uri={uri} style={box} />
      </View>
    );
  }
  return (
    <View accessibilityLabel={`${name} avatar`} style={[styles.circle, box, style]}>
      <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{initial}</Text>
    </View>
  );
}

export default React.memo(Avatar);

const makeStyles = (colors, isDark) => StyleSheet.create({
  clip: { overflow: 'hidden' },
  circle: { backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  initial: { color: colors.primaryDark, fontWeight: fontWeights.bold },
});
