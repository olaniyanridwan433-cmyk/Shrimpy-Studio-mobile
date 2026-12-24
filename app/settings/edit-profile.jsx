import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { Avatar, Button, StackScreen, TextField } from '../../src/components';
import { AVATAR_MAX_WIDTH } from '../../src/config';
import { fontSizes, fontWeights, spacing, useStyles } from '../../src/theme';
import { appendFile, compressImage, pickImage } from '../../src/utils/images';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export default function EditProfile() {
  const { styles } = useStyles(makeStyles);
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [username, setUsername] = useState(user ? user.username : '');
  const [bio, setBio] = useState(user ? user.bio || '' : '');
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState('');

  async function changePhoto() {
    try {
      const asset = await pickImage();
      if (!asset) return;
      setPhotoBusy(true);
      const small = await compressImage(asset, AVATAR_MAX_WIDTH, 0.8);
      const form = new FormData();
      appendFile(form, 'image', small.uri, { name: 'avatar.jpg' });
      const res = await api.upload('/me/avatar', form);
      setUser(res.user);
    } catch (err) {
      Alert.alert('Could not update photo', err.message || 'Please try again.');
    } finally {
      setPhotoBusy(false);
    }
  }

  async function save() {
    const name = username.trim().toLowerCase();
    if (!USERNAME_RE.test(name)) {
      setError('Username must be 3-20 characters: lowercase letters, numbers and underscores.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await api.patch('/me', { username: name, bio: bio.trim() });
      setUser(res.user);
      router.back();
    } catch (err) {
      setError(err.code === 'CONFLICT' ? 'That username is taken. Try another.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <StackScreen title="Edit profile">
      <View style={styles.photo}>
        <Avatar name={username || '?'} uri={user ? user.avatarUrl : ''} size={96} />
        <Pressable onPress={changePhoto} disabled={photoBusy} accessibilityRole="button">
          <Text style={styles.link}>{photoBusy ? 'Uploading...' : 'Change photo'}</Text>
        </Pressable>
      </View>
      <TextField label="Username" value={username} onChangeText={(t) => { setUsername(t); setError(''); }} autoCapitalize="none" autoCorrect={false} maxLength={20} />
      <TextField label="Bio" value={bio} onChangeText={setBio} multiline maxLength={160} hint={`${bio.length}/160`} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Save changes" onPress={save} loading={busy} />
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  photo: { alignItems: 'center', marginBottom: spacing.xl, gap: spacing.sm },
  link: { color: colors.primary, fontWeight: fontWeights.bold, fontSize: fontSizes.sm },
  error: { color: colors.danger, fontSize: fontSizes.sm, marginBottom: spacing.md },
});
