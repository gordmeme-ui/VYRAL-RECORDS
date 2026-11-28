import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, createSession, isAdminEmail } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.parse(await req.json());
    const email = parsed.email.trim().toLowerCase();
    const password = parsed.password;
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return NextResponse.json({ error: "Email уже зарегистрирован" }, { status: 400 });
    const isAdmin = isAdminEmail(email);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword(password),
        role: isAdmin ? "admin" : "user",
      },
    });
    await createSession(user.id);
    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, role: user.role }, isAdmin });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Bad request" }, { status: 400 });
  }
}
