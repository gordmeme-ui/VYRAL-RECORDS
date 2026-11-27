import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const release = await prisma.release.findFirst({
    where: { OR: [{ id }, { publicId: id }] },
  });
  if (!release) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json({ release });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const body = await req.json();
  const release = await prisma.release.update({
    where: { id },
    data: body,
  });
  return NextResponse.json({ release });
}