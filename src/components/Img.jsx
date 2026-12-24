import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { useTheme } from '../theme';

// Every remote picture goes through here: disk + memory cache, a soft placeholder colour,
// and recyclingKey so FlatList cells do not flash the previous image on low-end phones.
function Img({ uri, style, contentFit = 'cover', transition = 120, accessibilityLabel }) {
  const { colors } = useTheme();
  if (!uri) return <View style={[{ backgroundColor: colors.lavenderSoft }, style]} />;
  return (
    <Image
      source={{ uri }}
      style={[{ backgroundColor: colors.lavenderSoft }, style]}
      contentFit={contentFit}
      transition={transition}
      cachePolicy="memory-disk"
      recyclingKey={uri}
      accessibilityLabel={accessibilityLabel}
      accessible={!!accessibilityLabel}
    />
  );
}

export default React.memo(Img);
