"use client";
import { useEffect, useState } from "react";

type Release = {
  id: string;
  publicId: string;
  upc?: string;
  spotifyTrackId?: string;
  commission?: number;
  label?: string;
  artistName: string;
  trackTitle: string;
  genre: string;
  audioUrl: string;
  coverUrl: string;
  spotifyUrl?: string;
  releaseDate?: string;
  explicit?: boolean;
  telegram: string;
  email: string;
  status: string;
  moderator?: string;
  moderatedAt?: string;
  licenseText?: string;
  createdAt: string;
};

const STATUSES = ["", "pending", "approved", "revision", "rejected_ap", "rejected_format"];
const GENRES = ["", "Brazilian Funk", "Montagem", "Drift Phonk", "Aggressive Phonk", "Chill Phonk", "Funk Automotivo", "House", "Techno", "EDM", "Drum & Bass", "Trap", "Hip-Hop", "Pop", "Synthwave", "Hyperpop", "Другой жанр"];

export default function AdminPage() {
  const [user, setUser] = useState<{ id: string; email: string; role: string } | null>(null);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formErr, setFormErr] = useState("");
  const [releases, setReleases] = useState<Release[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [spQuery, setSpQuery] = useState("");
  const [spResults, setSpResults] = useState<any[]>([]);
  const [spLoading, setSpLoading] = useState(false);

  async function searchSpotify() {
    if (!spQuery.trim()) return;
    setSpLoading(true);
    try {
      const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(spQuery.trim())}`);
      const j = await res.json();
      setSpResults(j.artists || []);
    } catch {
      setSpResults([]);
    } finally {
      setSpLoading(false);
    }
  }

  async function loadMe() {
    const res = await fetch("/api/auth/me");
    const j = await res.json();
    if (j.isAdmin === true) {
      setUser(j.user);
      setAuthed(true);
      loadReleases();
    } else {
      setUser(j.user);
      setAuthed(false);
    }
  }

  async function loadReleases() {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (genreFilter) params.set("genre", genreFilter);
    const res = await fetch(`/api/releases?${params.toString()}`);
    if (!res.ok) { setAuthed(false); return; }
    const j = await res.json();
    setReleases(j.releases || []);
  }

  useEffect(() => { loadMe(); }, []);
  useEffect(() => { if (authed) loadReleases(); }, [statusFilter, genreFilter, authed]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormErr("");
    const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const j = await res.json();
    if (!res.ok) { setFormErr(j.error || "Ошибка"); return; }
    loadMe();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setAuthed(false);
    setReleases([]);
  }

  if (authed === null) return <div className="p-10 text-muted">Загрузка...</div>;

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-4">
        <form onSubmit={submit} className="glow-border w-full max-w-sm rounded-2xl bg-card p-6">
          <h1 className="text-2xl font-bold text-accent">VYRAL Admin</h1>
          <p className="mt-1 text-sm text-muted">
            {mode === "login" ? "Вход" : "Регистрация"} · только администраторы
          </p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-4 w-full px-3 py-2"
            placeholder="Email"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full px-3 py-2"
            placeholder="Пароль (мин. 6)"
            required
          />
          {formErr && <p className="mt-2 text-sm text-red-300">{formErr}</p>}
          <button type="submit" className="btn-primary mt-4 w-full py-2">
            {mode === "login" ? "Войти" : "Зарегистрироваться"}
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="mt-2 w-full text-sm text-muted hover:text-accent"
          >
            {mode === "login" ? "Нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}
          </button>
          {user && !authed && (
            <p className="mt-3 text-xs text-red-300">
              Аккаунт {user.email} не имеет прав администратора.
            </p>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-accent">Админка VYRAL</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted">{user?.email}</span>
            <button onClick={logout} className="rounded-md border border-[#1f2f23] px-3 py-1 text-sm text-muted hover:text-accent">
              Выйти
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 text-sm">
            <option value="">Все статусы</option>
            <option value="pending">На модерации</option>
            <option value="approved">Одобрено</option>
            <option value="revision">На доработке</option>
            <option value="rejected_ap">Отклонено (АП)</option>
            <option value="rejected_format">Отклонено (формат)</option>
          </select>
          <select value={genreFilter} onChange={(e) => setGenreFilter(e.target.value)} className="px-3 py-2 text-sm">
            <option value="">Все жанры</option>
            {GENRES.filter(Boolean).map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <span className="ml-auto text-sm text-muted">Всего: {releases.length}</span>
        </div>

        <div className="mb-4 glow-border rounded-xl bg-card p-4">
          <h2 className="text-sm font-bold text-accent">Поиск артистов в Spotify</h2>
          <div className="mt-2 flex gap-2">
            <input
              value={spQuery}
              onChange={(e) => setSpQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchSpotify()}
              className="flex-1 px-3 py-2 text-sm"
              placeholder="Артист или название трека"
            />
            <button onClick={searchSpotify} disabled={spLoading} className="btn-primary px-4 py-2 text-sm">
              {spLoading ? "..." : "Искать"}
            </button>
          </div>
          {spResults.length > 0 && (
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {spResults.map((t) => (
                <a
                  key={t.id}
                  href={t.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-lg border border-[#1f2f23] bg-bg2 p-2 hover:border-accent"
                >
                  {t.cover && (
                    <img src={t.cover} alt="" className="h-12 w-12 rounded object-cover" />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-fg">{t.name}</div>
                    <div className="truncate text-xs text-muted">{t.genres || "—"}</div>
                    <div className="truncate text-xs text-muted">
                      {t.followers?.toLocaleString()} подписчиков · популярность {t.popularity}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#1f2f23]">
          <table className="w-full text-sm">
            <thead className="bg-card text-muted">
              <tr>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">UPC</th>
                <th className="px-3 py-2 text-left">Артист</th>
                <th className="px-3 py-2 text-left">Трек</th>
                <th className="px-3 py-2 text-left">Жанр</th>
                <th className="px-3 py-2 text-left">Дата релиза</th>
                <th className="px-3 py-2 text-left">Spotify</th>
                <th className="px-3 py-2 text-left">Explicit</th>
                <th className="px-3 py-2 text-left">Статус</th>
                <th className="px-3 py-2 text-left">Плеер</th>
                <th className="px-3 py-2 text-left">Файлы</th>
              </tr>
            </thead>
            <tbody>
              {releases.map((r) => (
                <tr key={r.id} className="border-t border-[#1f2f23] hover:bg-card/50">
                  <td className="px-3 py-2 font-mono text-accent2">{r.publicId}</td>
                  <td className="px-3 py-2 font-mono text-muted">{r.upc || "—"}</td>
                  <td className="px-3 py-2">{r.artistName}</td>
                  <td className="px-3 py-2">{r.trackTitle}</td>
                  <td className="px-3 py-2 text-muted">{r.genre}</td>
                  <td className="px-3 py-2 text-muted">{r.releaseDate ? new Date(r.releaseDate).toLocaleDateString("ru-RU") : "—"}</td>
                  <td className="px-3 py-2">
                    {r.spotifyTrackId ? (
                      <a href={`https://open.spotify.com/track/${r.spotifyTrackId}`} target="_blank" rel="noreferrer" className="text-accent hover:underline">Трек</a>
                    ) : r.spotifyUrl ? (
                      <a href={r.spotifyUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">Профиль</a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2">{r.explicit ? "⚠️ Да" : "Нет"}</td>
                  <td className="px-3 py-2">
                    <span className={`status-badge status-${r.status === "pending" ? "pending" : r.status === "approved" ? "approved" : r.status === "revision" ? "revision" : "rejected"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <audio src={r.audioUrl} controls className="h-8 w-48" />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <a href={r.coverUrl} target="_blank" className="text-accent hover:underline">Обложка</a>
                      {r.licenseText && (
                        <a
                          href={`data:text/plain;charset=utf-8,${encodeURIComponent(r.licenseText)}`}
                          download={`${r.publicId}.txt`}
                          className="text-accent hover:underline"
                        >
                          Договор
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {releases.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-3 py-6 text-center text-muted">Нет заявок</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}