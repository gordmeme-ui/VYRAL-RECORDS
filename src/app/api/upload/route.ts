import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const AUDIO_EXT = ["wav", "mp3"];
const COVER_EXT = ["jpg", "jpeg", "png", "webp"];

async function saveFile(file: File, kind: "audio" | "cover") {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const allowed = kind === "audio" ? AUDIO_EXT : COVER_EXT;
  if (!allowed.includes(ext)) throw new Error(`Недопустимый формат: ${ext}`);
  if (file.size > 50 * 1024 * 1024) throw new Error("Файл слишком большой (макс 50MB)");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${kind}-${randomUUID()}.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${name}`;
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const audio = form.get("audio") as File | null;
    const cover = form.get("cover") as File | null;
    const audioUrlInput = (form.get("audioUrl") as string) || "";
    const coverUrlInput = (form.get("coverUrl") as string) || "";

    let audioUrl = audioUrlInput;
    let coverUrl = coverUrlInput;

    if (audio && audio.size > 0) audioUrl = await saveFile(audio, "audio");
    if (cover && cover.size > 0) {
      // validate square-ish + min 1400x1400 if possible (server-side via sharp not available; skip strict)
      coverUrl = await saveFile(cover, "cover");
    }

    if (!audioUrl) return NextResponse.json({ error: "Нужен аудиофайл или ссылка" }, { status: 400 });
    if (!coverUrl) return NextResponse.json({ error: "Нужна обложка" }, { status: 400 });

    return NextResponse.json({ audioUrl, coverUrl });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Upload failed" }, { status: 400 });
  }
}