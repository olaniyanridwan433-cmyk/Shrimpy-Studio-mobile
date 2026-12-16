import React, { useCallback } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFetch, usePaged } from '../../src/api';
import { ErrorView, LoadingView, ProfileView, StackScreen } from '../../src/components';

// Only public content comes back from the server for other users.
export default function UserProfile() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const info = useFetch(`/users/${id}`);
  const artworks = usePaged('/submissions', { userId: id }, { limit: 20 });
  const characters = usePaged('/characters', { userId: id }, { limit: 20 });

  const openArtwork = useCallback((a) => router.push(`/artwork/${a.id}`), [router]);
  const openCharacter = useCallback((c) => router.push(`/character/${c.id}`), [router]);

  if (info.loading) return <StackScreen title="Artist" scroll={false}><LoadingView /></StackScreen>;
  if (!info.data) {
    return (
      <StackScreen title="Artist" scroll={false}>
        <ErrorView message={info.error ? info.error.message : 'Artist not found.'} onRetry={info.reload} />
      </StackScreen>
    );
  }
  return (
    <StackScreen title={`@${info.data.user.username}`} scroll={false}>
      <ProfileView
        user={info.data.user}
        stats={info.data.stats}
        artworks={artworks}
        characters={characters}
        onOpenArtwork={openArtwork}
        onOpenCharacter={openCharacter}
      />
    </StackScreen>
  );
}
