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
  releaseDate: z.string().optional().or(z.literal("")),
  explicit: z.boolean().optional().default(false),
  rightsConfirmed: z.boolean().refine((v) => v === true, "Необходимо подтвердить права"),
});

function genPublicId() {
  return `VR-${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = createSchema.parse(body);

    let publicId = genPublicId();
    // ensure unique
    while (await prisma.release.findUnique({ where: { publicId } })) {
      publicId = genPublicId();
    }

    const release = await prisma.release.create({
      data: {
        publicId,
        artistName: data.artistName,
        trackTitle: data.trackTitle,
        genre: data.genre,
        audioUrl: data.audioUrl,
        coverUrl: data.coverUrl,
        telegram: data.telegram,
        email: data.email,
        spotifyUrl: data.spotifyUrl || null,
        releaseDate: data.releaseDate ? new Date(data.releaseDate) : null,
        explicit: data.explicit ?? false,
        rightsConfirmed: data.rightsConfirmed,
        status: "pending",
      },
    });

    // notify moderators async (don't block response)
    notifyModerators(release).catch((e) => console.error("notify failed", e));

    return NextResponse.json({ ok: true, publicId: release.publicId, id: release.id });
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