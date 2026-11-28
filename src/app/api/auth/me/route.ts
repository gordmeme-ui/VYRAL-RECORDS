import { NextResponse } from "next/server";
import { getCurrentUser, isAdminEmail } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null, isAdmin: false });
  return NextResponse.json({
    user: { id: user.id, email: user.email, role: user.role },
    isAdmin: isAdminEmail(user.email),
  });
}
