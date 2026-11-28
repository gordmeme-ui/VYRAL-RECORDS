import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isAdminEmail } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const release = await prisma.release.findFirst({
      where: { OR: [{ id }, { publicId: id }, { upc: id }] },
    });
    if (!release) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
    return NextResponse.json({ release });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Ошибка базы данных" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  const body = await req.json();
  const allowed = [
    "status",
    "moderator",
    "moderatedAt",
    "licenseText",
    "telegramMsgId",
    "spotifyUrl",
    "spotifyTrackId",
  ];
  const data: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }

  const release = await prisma.release.update({ where: { id }, data });
  return NextResponse.json({ release });
}
