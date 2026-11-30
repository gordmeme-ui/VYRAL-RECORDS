"use client";
import { useState } from "react";

const GENRES = [
  "Brazilian Funk",
  "Montagem",
  "Drift Phonk",
  "Aggressive Phonk",
  "Chill Phonk",
  "Funk Automotivo",
  "House",
  "Techno",
  "EDM",
  "Drum & Bass",
  "Trap",
  "Hip-Hop",
  "Pop",
  "Synthwave",
  "Hyperpop",
  "Другой жанр",
];

export default function ReleaseForm() {
  const [artistName, setArtistName] = useState("");
  const [trackTitle, setTrackTitle] = useState("");
  const [genre, setGenre] = useState(GENRES[0]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUrl, setCoverUrl] = useState("");
  const [telegram, setTelegram] = useState("");
  const [email, setEmail] = useState("");
  const [spotifyUrl, setSpotifyUrl] = useState("");
const [spotifyTrackId, setSpotifyTrackId] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [commission, setCommission] = useState(0);
  const [explicit, setExplicit] = useState(false);
  const [rights, setRights] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ publicId: string; upc?: string } | null>(null);
  const [error, setError] = useState("");

  async function uploadFiles() {
    const fd = new FormData();
    if (audioFile) fd.append("audio", audioFile);
    if (coverFile) fd.append("cover", coverFile);
    if (audioUrl) fd.append("audioUrl", audioUrl);
    if (coverUrl) fd.append("coverUrl", coverUrl);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || "Upload failed");
    return j as { audioUrl: string; coverUrl: string };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const up = await uploadFiles();
      const res = await fetch("/api/releases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artistName,
          trackTitle,
          genre,
          audioUrl: up.audioUrl,
          coverUrl: up.coverUrl,
          telegram,
          email,
          spotifyUrl,
          spotifyTrackId,
          commission,
          releaseDate,
          explicit,
          rightsConfirmed: rights,
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Submit failed");
      setResult({ publicId: j.publicId });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="glow-border rounded-2xl bg-card p-6 text-center">
        <h3 className="text-2xl font-bold text-accent">Заявка отправлена!</h3>
        <p className="mt-2 text-muted">Ваш ID заявки:</p>
        <div className="mt-3 font-mono text-3xl font-black text-accent2">{result.publicId}</div>
        {result.upc && (
          <div className="mt-3">
            <p className="text-muted">UPC релиза:</p>
            <div className="font-mono text-xl font-bold text-accent2">{result.upc}</div>
          </div>
        )}
        <p className="mt-3 text-sm text-muted">
          Сохраните ID и UPC — по ним можно проверить статус релиза.
        </p>
        <button
          onClick={() => setResult(null)}
          className="mt-4 rounded-lg border border-[#1f2f23] px-4 py-2 text-sm text-muted hover:text-accent"
        >
          Отправить ещё
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="glow-border space-y-4 rounded-2xl bg-card p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted">Имя артиста и фиты *</label>
          <input value={artistName} onChange={(e) => setArtistName(e.target.value)} required className="w-full px-3 py-2" placeholder="DJ X feat. Y" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Название трека *</label>
          <input value={trackTitle} onChange={(e) => setTrackTitle(e.target.value)} required className="w-full px-3 py-2" placeholder="Track name" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-muted">Жанр *</label>
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="w-full px-3 py-2">
          {GENRES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted">Аудиофайл (.wav / .mp3) или ссылка</label>
          <input type="file" accept=".wav,.mp3,audio/*" onChange={(e) => setAudioFile(e.target.files?.[0] || null)} className="w-full px-3 py-2 text-sm" />
          <input value={audioUrl} onChange={(e) => setAudioUrl(e.target.value)} className="mt-2 w-full px-3 py-2 text-sm" placeholder="https://drive.google.com/..." />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Обложка (квадрат 1:1, от 1400×1400)</label>
          <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="w-full px-3 py-2 text-sm" />
          <input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} className="mt-2 w-full px-3 py-2 text-sm" placeholder="https://..." />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted">Telegram (@username) *</label>
          <input value={telegram} onChange={(e) => setTelegram(e.target.value)} required className="w-full px-3 py-2" placeholder="@artist" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Email *</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2" placeholder="artist@mail.com" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-muted">Ссылка на артиста в Spotify (опц.)</label>
          <input value={spotifyUrl} onChange={(e) => setSpotifyUrl(e.target.value)} className="w-full px-3 py-2 text-sm" placeholder="https://open.spotify.com/artist/..." />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Желаемая дата релиза (опц.)</label>
          <input type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} className="w-full px-3 py-2 text-sm" />
        </div>
      </div>

      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" checked={explicit} onChange={(e) => setExplicit(e.target.checked)} className="mt-1" />
        <span>Трек содержит нецензурную лексику (explicit / маты)</span>
      </label>

      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} className="mt-1" />
        <span>Подтверждаю авторские права на трек и очистку всех сэмплов/акапелл. Принимаю оферту VYRAL RECORDS.</span>
      </label>

      <div className="mt-3">
        <label className="block text-sm text-muted">Комиссия дистрибьютора</label>
        <input type="number" min={0} max={100} value={commission} onChange={(e) => setCommission(Number(e.target.value))} className="w-full px-3 py-2 text-sm" placeholder="0" />
        <small className="text-xs text-muted mt-1">Процент комиссии VYRAL RECORDS. По умолчанию 0 — всё артисту.</small>
      </div>

      <div className="mt-3">
        <label className="block text-sm text-muted">Spotify Track ID (опц.)</label>
        <input value={spotifyTrackId} onChange={(e) => setSpotifyTrackId(e.target.value)} className="w-full px-3 py-2 text-sm" placeholder="Spotify Track ID (после публикации)" />
        <small className="text-xs text-muted mt-1">Оставьте пустым, если ещё не публиковали. Можно увидеть в Spotify for Artists после распределения.</small>
      </div>

      {error && <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</div>}

      <button type="submit" disabled={loading || !rights} className="btn-primary w-full py-3">
        {loading ? "Отправка..." : "Отправить релиз"}
      </button>
    </form>
  );
}