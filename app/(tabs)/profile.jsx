import React, { useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { usePaged, useFetch } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { ProfileView, LoadingView } from '../../src/components';
import { useStyles } from '../../src/theme';

export default function Profile() {
  const { styles } = useStyles(makeStyles);
  const router = useRouter();
  const { user } = useAuth();
  const artworks = usePaged('/me/submissions', undefined, { limit: 20 });
  const tutorials = usePaged('/me/tutorials', undefined, { limit: 10 });
  const me = useFetch(user ? `/users/${user.id}` : null);

  const openArtwork = useCallback((a) => router.push(`/artwork/${a.id}`), [router]);
  const openTutorial = useCallback((t) => router.push(`/tutorial/${t.id}`), [router]);
  const edit = useCallback(() => router.push('/settings/edit-profile'), [router]);
  const share = useCallback(() => router.push('/showcase/new'), [router]);
  const settings = useCallback(() => router.push('/settings'), [router]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {user ? (
        <ProfileView
          own
          user={user}
          stats={me.data ? me.data.stats : null}
          artworks={artworks}
          tutorials={tutorials}
          onOpenArtwork={openArtwork}
          onOpenTutorial={openTutorial}
          onEdit={edit}
          onSettings={settings}
          onShare={share}
        />
      ) : (
        <LoadingView />
      )}
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background } });
