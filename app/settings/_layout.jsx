import React from 'react';
import { Stack } from 'expo-router';

// Settings screens draw their own header (StackScreen), so the native one stays off.
export default function SettingsLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
