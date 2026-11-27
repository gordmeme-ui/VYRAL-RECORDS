# VYRAL RECORDS — Phonk & Funk Label Service

Веб-сервис лейбла VYRAL RECORDS: приём релизов, модерация через Telegram, веб-админка.

## Стек
- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- SQLite (Prisma)
- Telegram Bot (grammy)

## Запуск на Windows

1. Установить Node.js (>=18) и npm.
2. Скопировать `.env.example` в `.env` и заполнить:
   - `TELEGRAM_BOT_TOKEN` — токен бота от @BotFather
   - `TELEGRAM_MOD_CHAT_ID` — ID закрытого чата модераторов
   - `ADMIN_PASSWORD` — пароль админки
   - `NEXT_PUBLIC_APP_URL` — URL (локально http://localhost:3000)
3. Установить зависимости:
   ```
   npm install
   ```
4. Создать базу данных:
   ```
   npm run db:push
   ```
5. Запустить веб-сервер:
   ```
   npm run dev
   ```
   Сайт: http://localhost:3000
6. В отдельном терминале запустить Telegram-бота (long polling):
   ```
   npm run bot
   ```

## Продакшен (webhook)
- Установить `BOT_MODE=webhook` и указать webhook URL в Telegram на `${NEXT_PUBLIC_APP_URL}/api/telegram/webhook`.
- Запустить `npm run build && npm run start`.

## Структура
- `/` — публичный сайт: форма отправки релиза + проверка статуса
- `/admin` — веб-админка (вход по паролю)
- `/api/releases` — создание и список заявок
- `/api/upload` — загрузка аудио/обложки
- `/api/telegram/webhook` — webhook для бота

## Форматы
- Аудио: .wav / .mp3
- Обложка: квадрат 1:1, минимум 1400×1400 px

## Принимаются только жанры
Brazilian Funk, Montagem, Drift Phonk, Aggressive Phonk, Chill Phonk, Funk Automotivo.