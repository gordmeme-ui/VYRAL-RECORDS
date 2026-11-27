import { Bot, InputFile } from "grammy";
import { prisma } from "./db";
import { generateLicense } from "./license";

const TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const MOD_CHAT = process.env.TELEGRAM_MOD_CHAT_ID || "";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const bot = TOKEN ? new Bot(TOKEN) : null;

function absUrl(u: string) {
  if (u.startsWith("http")) return u;
  return `${APP_URL}${u.startsWith("/") ? "" : "/"}${u}`;
}

export function statusLabel(s: string) {
  return (
    {
      pending: "⏳ На модерации",
      approved: "✅ Одобрено",
      revision: "🛠 На доработку",
      rejected_ap: "❌ Отклонено (Нарушение АП / Сэмплы)",
      rejected_format: "❌ Отклонено (Не формат)",
    }[s] || s
  );
}

export async function notifyModerators(release: {
  id: string;
  publicId: string;
  artistName: string;
  trackTitle: string;
  genre: string;
  audioUrl: string;
  coverUrl: string;
  telegram: string;
  email: string;
}) {
  if (!bot || !MOD_CHAT) {
    console.warn("Telegram not configured; skipping notify");
    return null;
  }
  const caption =
    `🎵 Новый релиз — VYRAL RECORDS\n` +
    `ID: ${release.publicId}\n` +
    `Артист: ${release.artistName}\n` +
    `Трек: ${release.trackTitle}\n` +
    `Жанр: ${release.genre}\n` +
    `TG: ${release.telegram}\n` +
    `Email: ${release.email}\n` +
    `Статус: ⏳ На модерации`;

  const kb = {
    inline_keyboard: [
      [
        { text: "✅ Одобрить", callback_data: `approve:${release.id}` },
        { text: "🛠 На доработку", callback_data: `revision:${release.id}` },
      ],
      [
        { text: "❌ Отклонить (АП/Сэмплы)", callback_data: `reject_ap:${release.id}` },
        { text: "❌ Отклонить (Не формат)", callback_data: `reject_format:${release.id}` },
      ],
    ],
  };

  // send cover photo first
  await bot.api.sendPhoto(MOD_CHAT, absUrl(release.coverUrl), { caption }).catch(async () => {
    // fallback: send as document
    await bot.api.sendDocument(MOD_CHAT, absUrl(release.coverUrl), { caption });
  });

  // send audio
  const audioMsg = await bot.api.sendAudio(MOD_CHAT, absUrl(release.audioUrl), {
    title: release.trackTitle,
    performer: release.artistName,
  });

  // send card with buttons (separate message for callback handling)
  const cardMsg = await bot.api.sendMessage(MOD_CHAT, `Карточка релиза ${release.publicId}\nНажмите кнопку для решения:`, {
    reply_markup: kb,
  });

  await prisma.release.update({
    where: { id: release.id },
    data: { telegramMsgId: cardMsg.message_id },
  });

  return cardMsg.message_id;
}

async function updateStatus(releaseId: string, status: string, moderator: string) {
  const release = await prisma.release.findUnique({ where: { id: releaseId } });
  if (!release) return null;
  const now = new Date();
  const data: any = { status, moderator, moderatedAt: now };
  if (status === "approved") {
    data.licenseText = generateLicense({
      artistName: release.artistName,
      trackTitle: release.trackTitle,
      genre: release.genre,
      date: now,
      publicId: release.publicId,
    });
  }
  const updated = await prisma.release.update({ where: { id: releaseId }, data });
  return { release: updated, prev: release };
}

export async function handleCallback(callbackData: string, moderator: string, messageId?: number) {
  const [action, id] = callbackData.split(":");
  const statusMap: Record<string, string> = {
    approve: "approved",
    revision: "revision",
    reject_ap: "rejected_ap",
    reject_format: "rejected_format",
  };
  const status = statusMap[action];
  if (!status || !id) return { ok: false, error: "unknown action" };

  const res = await updateStatus(id, status, moderator);
  if (!res) return { ok: false, error: "release not found" };

  // edit the card message in mod chat
  if (bot && MOD_CHAT && (messageId || res.release.telegramMsgId)) {
    const mid = messageId || res.release.telegramMsgId!;
    const text =
      `Карточка релиза ${res.release.publicId}\n` +
      `Решение: ${statusLabel(status)}\n` +
      `Модератор: ${moderator}\n` +
      `Время: ${res.release.moderatedAt?.toLocaleString("ru-RU")}`;
    try {
      await bot.api.editMessageText(MOD_CHAT, mid, text);
    } catch (e) {
      console.error("editMessageText failed", e);
    }
  }

  return { ok: true, status, release: res.release };
}

export function registerHandlers() {
  if (!bot) return;
  bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    const moderator = ctx.from?.username
      ? `@${ctx.from.username}`
      : ctx.from?.first_name || "moderator";
    const res = await handleCallback(data, moderator, ctx.callbackQuery.message?.message_id);
    await ctx.answerCallbackQuery({ text: res.ok ? statusLabel(res.status!) : "Ошибка" });
  });
}