import React, { useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { usePaged, useFetch } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { ProfileView, LoadingView } from '../../src/components';
import { colors } from '../../src/theme';

export default function Profile() {
  const router = useRouter();
  const { user } = useAuth();
  const artworks = usePaged('/me/submissions', undefined, { limit: 20 });
  const characters = usePaged('/me/characters', undefined, { limit: 20 });
  const me = useFetch(user ? `/users/${user.id}` : null);

  const openArtwork = useCallback((a) => router.push(`/artwork/${a.id}`), [router]);
  const openCharacter = useCallback((c) => router.push(`/character/${c.id}`), [router]);
  const edit = useCallback(() => router.push('/settings/edit-profile'), [router]);
  const settings = useCallback(() => router.push('/settings'), [router]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {user ? (
        <ProfileView
          own
          user={user}
          stats={me.data ? me.data.stats : null}
          artworks={artworks}
          characters={characters}
          onOpenArtwork={openArtwork}
          onOpenCharacter={openCharacter}
          onEdit={edit}
          onSettings={settings}
        />
      ) : (
        <LoadingView />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background } });
