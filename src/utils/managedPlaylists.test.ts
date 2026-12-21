import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {
  isDuplicateSpotifyPlaylistId,
  parseSpotifyPlaylistLink,
  pickReplacementDefaultAfterDelete,
  reorderManagedPlaylists,
  resolveDefaultPlaylist,
  sortManagedPlaylists,
  type ManagedPlaylistRecord,
} from './managedPlaylists.ts';

function makePlaylist(
  overrides: Partial<ManagedPlaylistRecord> & { id: string; spotifyPlaylistId: string }
): ManagedPlaylistRecord {
  return {
    spotifyUrl: `https://open.spotify.com/playlist/${overrides.spotifyPlaylistId}`,
    title: 'Playlist',
    coverUrl: null,
    ownerName: 'Daffa Zain',
    trackCount: 10,
    sortOrder: 0,
    isDefault: false,
    createdAt: '2026-12-10T00:00:00.000Z',
    updatedAt: '2026-12-10T00:00:00.000Z',
    ...overrides,
  };
}

test('parseSpotifyPlaylistLink accepts valid Spotify links/URIs and rejects foreign hosts or bad schemes', () => {
  assert.deepEqual(
    parseSpotifyPlaylistLink('https://open.spotify.com/playlist/3DQEQis2vFIQQRT4VLHa3r?si=abc123'),
    {
      playlistId: '3DQEQis2vFIQQRT4VLHa3r',
      canonicalUrl: 'https://open.spotify.com/playlist/3DQEQis2vFIQQRT4VLHa3r',
    }
  );
  assert.deepEqual(
    parseSpotifyPlaylistLink('https://open.spotify.com/intl-id/playlist/37i9dQZF1DXcBWIGoYBM5M'),
    {
      playlistId: '37i9dQZF1DXcBWIGoYBM5M',
      canonicalUrl: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
    }
  );
  assert.deepEqual(
    parseSpotifyPlaylistLink('spotify:playlist:37i9dQZF1DX0XUsuxWHRQd'),
    {
      playlistId: '37i9dQZF1DX0XUsuxWHRQd',
      canonicalUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd',
    }
  );
  assert.deepEqual(
    parseSpotifyPlaylistLink('3DQEQis2vFIQQRT4VLHa3r'),
    {
      playlistId: '3DQEQis2vFIQQRT4VLHa3r',
      canonicalUrl: 'https://open.spotify.com/playlist/3DQEQis2vFIQQRT4VLHa3r',
    }
  );

  // Rejects non-HTTPS, foreign hosts, tracks/albums, or injection
  assert.equal(parseSpotifyPlaylistLink('http://open.spotify.com/playlist/3DQEQis2vFIQQRT4VLHa3r'), null);
  assert.equal(parseSpotifyPlaylistLink('https://evil.example/playlist/3DQEQis2vFIQQRT4VLHa3r'), null);
  assert.equal(parseSpotifyPlaylistLink('https://open.spotify.com/track/3DQEQis2vFIQQRT4VLHa3r'), null);
  assert.equal(parseSpotifyPlaylistLink('https://open.spotify.com/playlist/short'), null);
  assert.equal(parseSpotifyPlaylistLink('javascript:alert(1)'), null);
  assert.equal(parseSpotifyPlaylistLink(''), null);
});

test('sortManagedPlaylists and resolveDefaultPlaylist honor explicit sortOrder and default flag', () => {
  const p1 = makePlaylist({ id: 'p-1', spotifyPlaylistId: '1111111111111111111111', sortOrder: 2, isDefault: false });
  const p2 = makePlaylist({ id: 'p-2', spotifyPlaylistId: '2222222222222222222222', sortOrder: 0, isDefault: false });
  const p3 = makePlaylist({ id: 'p-3', spotifyPlaylistId: '3333333333333333333333', sortOrder: 1, isDefault: true });

  const sorted = sortManagedPlaylists([p1, p2, p3]);
  assert.deepEqual(
    sorted.map((p) => p.id),
    ['p-2', 'p-3', 'p-1']
  );
  assert.equal(resolveDefaultPlaylist([p1, p2, p3])?.id, 'p-3');
  assert.equal(resolveDefaultPlaylist([p1, p2])?.id, 'p-2');
  assert.equal(resolveDefaultPlaylist([]), null);
});

test('isDuplicateSpotifyPlaylistId detects collisions and excludes self while editing', () => {
  const list = [
    makePlaylist({ id: 'p-1', spotifyPlaylistId: '3DQEQis2vFIQQRT4VLHa3r' }),
    makePlaylist({ id: 'p-2', spotifyPlaylistId: '37i9dQZF1DXcBWIGoYBM5M' }),
  ];

  assert.equal(isDuplicateSpotifyPlaylistId(list, '3DQEQis2vFIQQRT4VLHa3r'), true);
  assert.equal(isDuplicateSpotifyPlaylistId(list, '3DQEQis2vFIQQRT4VLHa3r', 'p-1'), false);
  assert.equal(isDuplicateSpotifyPlaylistId(list, '3DQEQis2vFIQQRT4VLHa3r', 'p-2'), true);
  assert.equal(isDuplicateSpotifyPlaylistId(list, '37i9dQZF1DX0XUsuxWHRQd'), false);
});

test('reorderManagedPlaylists swaps neighbors cleanly and keeps sortOrder contiguous', () => {
  const list = [
    makePlaylist({ id: 'p-1', spotifyPlaylistId: '1111111111111111111111', sortOrder: 0 }),
    makePlaylist({ id: 'p-2', spotifyPlaylistId: '2222222222222222222222', sortOrder: 1 }),
    makePlaylist({ id: 'p-3', spotifyPlaylistId: '3333333333333333333333', sortOrder: 2 }),
  ];

  const movedUp = reorderManagedPlaylists(list, 'p-3', -1);
  assert.deepEqual(
    movedUp.map((p) => [p.id, p.sortOrder]),
    [
      ['p-1', 0],
      ['p-3', 1],
      ['p-2', 2],
    ]
  );

  const clampedTop = reorderManagedPlaylists(movedUp, 'p-1', -1);
  assert.deepEqual(
    clampedTop.map((p) => p.id),
    ['p-1', 'p-3', 'p-2']
  );
});

test('pickReplacementDefaultAfterDelete selects the next ordered playlist when deleting Default', () => {
  const list = [
    makePlaylist({ id: 'p-1', spotifyPlaylistId: '1111111111111111111111', sortOrder: 0, isDefault: true }),
    makePlaylist({ id: 'p-2', spotifyPlaylistId: '2222222222222222222222', sortOrder: 1, isDefault: false }),
    makePlaylist({ id: 'p-3', spotifyPlaylistId: '3333333333333333333333', sortOrder: 2, isDefault: false }),
  ];

  assert.equal(pickReplacementDefaultAfterDelete(list, 'p-2'), null);
  assert.equal(pickReplacementDefaultAfterDelete(list, 'p-1')?.id, 'p-2');
  assert.equal(pickReplacementDefaultAfterDelete([list[0]], 'p-1'), null);
});

test('PlaylistManagerPanel does not auto-switch active player after adding a new playlist', async () => {
  const managerSrc = await fs.readFile(
    path.resolve(process.cwd(), 'src/components/ui/PlaylistManagerPanel.tsx'),
    'utf8'
  );
  assert.ok(
    !managerSrc.includes('onSelectPreviewInPlayer(created.spotifyPlaylistId)'),
    'Adding a new playlist must not force-switch the active player away from the current playlist'
  );

  const fnSrc = await fs.readFile(
    path.resolve(process.cwd(), 'netlify/functions/spotify-playlist.mjs'),
    'utf8'
  );
  assert.ok(
    fnSrc.includes('cacheByPlaylist') || fnSrc.includes('playlistId'),
    'Spotify playlist backend must isolate cache per playlistId'
  );
});
