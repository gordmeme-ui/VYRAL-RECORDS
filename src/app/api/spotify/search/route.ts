import { NextRequest, NextResponse } from "next/server";

let cachedToken: { token: string; exp: number } | null = null;

async function getToken(): Promise<string | null> {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) return null;
  if (cachedToken && cachedToken.exp > Date.now()) return cachedToken.token;
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) return null;
  const j = await res.json();
  cachedToken = { token: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000 };
  return cachedToken.token;
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  if (!q) return NextResponse.json({ error: "q required" }, { status: 400 });
  const token = await getToken();
  if (!token) {
    return NextResponse.json({ error: "Spotify не настроен (SPOTIFY_CLIENT_ID/SECRET)" }, { status: 500 });
  }
  const res = await fetch(
    `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=10`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) return NextResponse.json({ error: "Spotify error" }, { status: 502 });
  const j = await res.json();
  const tracks = (j.tracks?.items || []).map((t: any) => ({
    id: t.id,
    name: t.name,
    artist: t.artists?.map((a: any) => a.name).join(", "),
    album: t.album?.name,
    url: t.external_urls?.spotify,
    preview: t.preview_url,
    cover: t.album?.images?.[1]?.url || t.album?.images?.[0]?.url,
  }));
  return NextResponse.json({ tracks });
}