import { NextRequest, NextResponse } from "next/server";
import { bot, handleCallback } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  if (!bot) return NextResponse.json({ ok: false }, { status: 500 });
  const update = await req.json();
  // handle callback queries coming via webhook
  if (update.callback_query) {
    const cq = update.callback_query;
    const moderator = cq.from?.username ? `@${cq.from.username}` : cq.from?.first_name || "moderator";
    await handleCallback(cq.data, moderator, cq.message?.message_id);
    await bot.api.answerCallbackQuery(cq.id, { text: "OK" }).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, mode: "webhook" });
}