import 'dotenv/config';
import { createClient, type NormalizeOAS } from 'fets';
import type spotifyOas from './spotify-oas.ts';

type SpotifyOAS = NormalizeOAS<typeof spotifyOas>;

const client = createClient<SpotifyOAS>({
  endpoint: 'https://api.spotify.com/v1',
});

async function getToken() {
  const clientId = process.env.CLIENT_ID;
  if (!clientId) {
    throw new Error('Please set CLIENT_ID env');
  }
  const clientSecret = process.env.CLIENT_SECRET;
  if (!clientSecret) {
    throw new Error('Please set CLIENT_SECRET env');
  }
  const res = await client['https://accounts.spotify.com/api/token'].post({
    formUrlEncoded: {
      grant_type: 'client_credentials',
    },
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
    },
  });
  if (res.ok) {
    const data = await res.json();
    return data.access_token;
  }
  const errData = await res.json();
  throw new Error(errData.error_description);
}

// For testing purposes
export async function getRecommendations(token: string, artistId: string, trackId: string) {
  const res = await client['/search'].get({
    query: {
      q: `${artistId} ${trackId}`,
      type: ['track'],
      limit: 3,
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error.message);
  }
  const data = await res.json();
  return data;
}

export async function createPlaylist(token: string, userId: string, name: string) {
  void userId;
  const res = await client['/me/playlists'].post({
    json: {
      name,
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error.message);
  }
  return res.json();
}

async function main() {
  const token = await getToken();
  const res = await client['/search'].get({
    query: {
      q: 'dance monkey',
      type: ['track'],
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errData = await res.json();
    console.error(errData);
    return;
  }
  const data = await res.json();
  console.table(
    data.tracks?.items?.map(item => ({
      artist: item.artists?.map(artist => artist.name).join(', '),
      album: item.album?.name,
      name: item.name,
    })),
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
