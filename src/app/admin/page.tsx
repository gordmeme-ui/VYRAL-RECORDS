"use client";
import { useEffect, useState } from "react";

type Release = {
  id: string;
  publicId: string;
  artistName: string;
  trackTitle: string;
  genre: string;
  audioUrl: string;
  coverUrl: string;
  telegram: string;
  email: string;
  status: string;
  moderator?: string;
  moderatedAt?: string;
  licenseText?: string;
  createdAt: string;
};

const STATUSES = ["", "pending", "approved", "revision", "rejected_ap", "rejected_format"];
const GENRES = ["", "Brazilian Funk", "Montagem", "Drift Phonk", "Aggressive Phonk", "Chill Phonk", "Funk Automotivo"];

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [releases, setReleases] = useState<Release[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);

  async function load() {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (genreFilter) params.set("genre", genreFilter);
    const res = await fetch(`/api/releases?${params.toString()}`);
    if (res.status === 401) { setAuthed(false); return; }
    const j = await res.json();
    setReleases(j.releases || []);
    setAuthed(true);
  }

  useEffect(() => { load(); }, [statusFilter, genreFilter]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) { setLoginErr("Неверный пароль"); return; }
    setAuthed(true);
    load();
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
  }

  if (authed === null) return <div className="p-10 text-muted">Загрузка...</div>;

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-4">
        <form onSubmit={login} className="glow-border w-full max-w-sm rounded-2xl bg-card p-6">
          <h1 className="text-2xl font-bold text-accent">VYRAL Admin</h1>
          <p className="mt-1 text-sm text-muted">Вход по паролю</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-4 w-full px-3 py-2"
            placeholder="Пароль"
          />
          {loginErr && <p className="mt-2 text-sm text-red-300">{loginErr}</p>}
          <button type="submit" className="btn-primary mt-4 w-full py-2">Войти</button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-accent">Админка VYRAL</h1>
          <button onClick={logout} className="rounded-md border border-[#1f2f23] px-3 py-1 text-sm text-muted hover:text-accent">
            Выйти
          </button>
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

        <div className="overflow-x-auto rounded-xl border border-[#1f2f23]">
          <table className="w-full text-sm">
            <thead className="bg-card text-muted">
              <tr>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Артист</th>
                <th className="px-3 py-2 text-left">Трек</th>
                <th className="px-3 py-2 text-left">Жанр</th>
                <th className="px-3 py-2 text-left">Статус</th>
                <th className="px-3 py-2 text-left">Плеер</th>
                <th className="px-3 py-2 text-left">Файлы</th>
              </tr>
            </thead>
            <tbody>
              {releases.map((r) => (
                <tr key={r.id} className="border-t border-[#1f2f23] hover:bg-card/50">
                  <td className="px-3 py-2 font-mono text-accent2">{r.publicId}</td>
                  <td className="px-3 py-2">{r.artistName}</td>
                  <td className="px-3 py-2">{r.trackTitle}</td>
                  <td className="px-3 py-2 text-muted">{r.genre}</td>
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
                  <td colSpan={7} className="px-3 py-6 text-center text-muted">Нет заявок</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}