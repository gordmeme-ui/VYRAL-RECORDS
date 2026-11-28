"use client";
import { useState } from "react";

export default function StatusChecker() {
  const [id, setId] = useState("");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function check() {
    setErr("");
    setData(null);
    if (!id.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/releases/${encodeURIComponent(id.trim())}`);
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Не найдено");
      setData(j.release);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glow-border rounded-2xl bg-card p-6">
      <h3 className="text-lg font-bold text-accent">Проверить статус заявки</h3>
      <div className="mt-3 flex gap-2">
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="VR-902089" className="flex-1 px-3 py-2" />
        <button onClick={check} disabled={loading} className="btn-primary px-4 py-2 text-sm">
          {loading ? "..." : "Проверить"}
        </button>
      </div>
      {err && <p className="mt-3 text-sm text-red-300">{err}</p>}
      {data && (
        <div className="mt-4 space-y-1 text-sm">
          <div className="font-mono text-accent2">{data.publicId}</div>
          <div>Артист: {data.artistName}</div>
          <div>Трек: {data.trackTitle}</div>
          <div>Жанр: {data.genre}</div>
          {data.upc && <div>UPC: {data.upc}</div>}
          {data.releaseDate && <div>Дата релиза: {new Date(data.releaseDate).toLocaleDateString("ru-RU")}</div>}
          <div>Explicit (маты): {data.explicit ? "Да" : "Нет"}</div>
          <div>Комиссия: {data.commission ?? 0}%</div>
          <div>Дистрибьютор: {data.label || "VYRAL RECORDS"}</div>
          {data.spotifyTrackId && (
            <div>
              <a href={`https://open.spotify.com/track/${data.spotifyTrackId}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                Открыть трек на Spotify
              </a>
            </div>
          )}
          {data.spotifyUrl && (
            <div>
              <a href={data.spotifyUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                Профиль артиста в Spotify
              </a>
            </div>
          )}
          <div>
            Статус:{" "}
            <span className={`status-badge status-${data.status === "pending" ? "pending" : data.status === "approved" ? "approved" : data.status === "revision" ? "revision" : "rejected"}`}>
              {data.status}
            </span>
          </div>
          {data.moderator && <div>Модератор: {data.moderator}</div>}
          {data.licenseText && (
            <details className="mt-2">
              <summary className="cursor-pointer text-accent">Договор</summary>
              <pre className="mt-2 whitespace-pre-wrap rounded bg-bg2 p-3 text-xs text-muted">{data.licenseText}</pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
}