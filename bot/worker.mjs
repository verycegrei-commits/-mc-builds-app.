const APP_URL = "https://verycegrei-commits.github.io/-mc-builds-app./";
const BOT_TITLE = "Craftix";

const START_TEXT = [
  "Привет! Я Craftix — твой помощник по Minecraft-постройкам. 🧱",
  "",
  "Открывай каталог, вращай 3D-модели, изучай постройки по слоям и собирай список ресурсов.",
  "",
  "Нажми кнопку ниже, чтобы начать."
].join("\n");

const HELP_TEXT = [
  "Как пользоваться Craftix:",
  "",
  "/start — приветствие и запуск",
  "/app — открыть Minecraft Builds",
  "/help — эта инструкция",
  "",
  "В приложении можно просматривать 3D-постройки, разбирать их по слоям и отмечать нужные ресурсы."
].join("\n");

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

async function telegram(method, payload, env) {
  if (!env.TELEGRAM_BOT_TOKEN) throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  const response = await fetch(
    `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    }
  );
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(`Telegram API ${method} failed: ${result.description || response.status}`);
  }
  return result.result;
}

function appKeyboard() {
  return {
    inline_keyboard: [[
      {
        text: "Открыть Minecraft Builds",
        web_app: { url: APP_URL }
      }
    ]]
  };
}

async function handleMessage(message, env) {
  if (!message?.chat?.id || typeof message.text !== "string") return;
  const rawCommand = message.text.trim().split(/\s+/, 1)[0];
  if (!rawCommand.startsWith("/")) return;

  const command = rawCommand.split("@", 1)[0].slice(1).toLowerCase();
  const chatId = message.chat.id;

  if (command === "start") {
    await telegram("sendMessage", {
      chat_id: chatId,
      text: START_TEXT,
      reply_markup: appKeyboard()
    }, env);
    return;
  }

  if (command === "app") {
    await telegram("sendMessage", {
      chat_id: chatId,
      text: "Открывай свои Minecraft-постройки в 3D:",
      reply_markup: appKeyboard()
    }, env);
    return;
  }

  if (command === "help") {
    await telegram("sendMessage", {
      chat_id: chatId,
      text: HELP_TEXT,
      reply_markup: appKeyboard()
    }, env);
    return;
  }

  await telegram("sendMessage", {
    chat_id: chatId,
    text: `Я пока понимаю команды /start, /app и /help.\n\n${BOT_TITLE} поможет открыть каталог Minecraft Builds.`,
    reply_markup: appKeyboard()
  }, env);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "craftix-bot" });
    }

    if (request.method !== "POST" || url.pathname !== "/telegram/webhook") {
      return json({ ok: false, error: "Not found" }, 404);
    }

    const expectedSecret = env.TELEGRAM_WEBHOOK_SECRET;
    const receivedSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (!expectedSecret || receivedSecret !== expectedSecret) {
      return json({ ok: false, error: "Unauthorized" }, 401);
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return json({ ok: false, error: "Invalid JSON" }, 400);
    }

    try {
      await handleMessage(update.message, env);
      return json({ ok: true });
    } catch (error) {
      return json({ ok: false, error: "Telegram request failed" }, 502);
    }
  }
};
