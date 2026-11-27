import "dotenv/config";
import { bot, registerHandlers } from "./lib/telegram";

async function main() {
  if (!bot) {
    console.error("TELEGRAM_BOT_TOKEN is not set");
    process.exit(1);
  }
  registerHandlers();
  console.log("Bot starting (long polling)...");
  await bot.start({
    onStart: (info) => console.log(`Bot @${info.username} started`),
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});