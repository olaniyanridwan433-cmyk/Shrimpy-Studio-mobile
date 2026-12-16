import React from 'react';
import { Image, StyleSheet } from 'react-native';

// The app icon (assets/icon.png), reused as the logo. Replace that file and every logo in the app updates.
const SOURCE = require('../../assets/icon.png');

export default function Logo({ size = 88, style }) {
  return (
    <Image
      source={SOURCE}
      style={[styles.logo, { width: size, height: size, borderRadius: size * 0.24 }, style]}
      accessibilityLabel="Shrimpy Studio logo"
    />
  );
}

const styles = StyleSheet.create({ logo: { backgroundColor: 'transparent' } });
