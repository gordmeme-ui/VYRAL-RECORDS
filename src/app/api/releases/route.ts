import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { notifyModerators } from "@/lib/telegram";
import { getCurrentUser, isAdminEmail } from "@/lib/auth";
import { z } from "zod";

const createSchema = z.object({
  artistName: z.string().min(1),
  trackTitle: z.string().min(1),
  genre: z.string().min(1),
  audioUrl: z.string().min(1),
  coverUrl: z.string().min(1),
  telegram: z.string().min(1),
  email: z.string().email(),
  spotifyUrl: z.string().optional().or(z.literal("")),
  spotifyTrackId: z.string().optional().or(z.literal("")),
  releaseDate: z.string().optional().or(z.literal("")),
  explicit: z.boolean().optional().default(false),
  rightsConfirmed: z.boolean().refine((v) => v === true, "Необходимо подтвердить права"),
  commission: z.number().min(0).max(100).default(0),
  label: z.string().default("VYRAL RECORDS"),
});

function genPublicId() {
  return `VR-${Math.floor(100000 + Math.random() * 900000)}`;
}

function upcCheckDigit(base: string) {
  const sum = base
    .split("")
    .map(Number)
    .reduce((acc, digit, i) => acc + digit * (i % 2 === 0 ? 3 : 1), 0);
  return String((10 - (sum % 10)) % 10);
}

function genUpc() {
  const base = `0${Math.floor(10000000000 + Math.random() * 89999999999)}`;
  return `${base}${upcCheckDigit(base)}`;
}

function normalizeSpotifyTrackId(value?: string | null) {
  const v = (value || "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) {
    return v.match(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/i)?.[1] || null;
  }
  return /^[A-Za-z0-9]+$/.test(v) ? v : null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = createSchema.parse(body);

    let publicId = genPublicId();
    while (await prisma.release.findUnique({ where: { publicId } })) {
      publicId = genPublicId();
    }

    let upc = genUpc();
    while (await prisma.release.findUnique({ where: { upc } })) {
      upc = genUpc();
    }

    const release = await prisma.release.create({
      data: {
        publicId,
        upc,
        artistName: data.artistName,
        trackTitle: data.trackTitle,
        genre: data.genre,
        audioUrl: data.audioUrl,
        coverUrl: data.coverUrl,
        telegram: data.telegram,
        email: data.email,
        spotifyUrl: data.spotifyUrl || null,
        spotifyTrackId: normalizeSpotifyTrackId(data.spotifyTrackId),
        releaseDate: data.releaseDate ? new Date(data.releaseDate) : null,
        explicit: data.explicit ?? false,
        rightsConfirmed: data.rightsConfirmed,
        commission: data.commission,
        label: data.label,
        status: "pending",
      },
    });

    notifyModerators(release).catch((e) => console.error("notify failed", e));

    return NextResponse.json({
      ok: true,
      publicId: release.publicId,
      upc: release.upc,
      id: release.id,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Bad request" }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const genre = searchParams.get("genre");
  const q = searchParams.get("q");

  const where: any = {};
  if (status) where.status = status;
  if (genre) where.genre = genre;
  if (q) {
    where.OR = [
      { artistName: { contains: q } },
      { trackTitle: { contains: q } },
      { publicId: { contains: q } },
      { upc: { contains: q } },
    ];
  }

  try {
    const releases = await prisma.release.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({ releases });
  } catch {
    return NextResponse.json({ releases: [] });
  }
}
