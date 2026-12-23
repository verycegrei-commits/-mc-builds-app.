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
  "/dev <задача> — поставить задачу Gemini (только владелец)",
  "",
  "Gemini создаёт изменения только в отдельной ветке и PR. Слияние и публикация требуют отдельного решения владельца."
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

async function dispatchGeminiTask(task, update, env) {
  if (!env.GITHUB_DISPATCH_TOKEN) throw new Error("GITHUB_DISPATCH_TOKEN is not configured");
  const repository = env.GITHUB_REPOSITORY || "verycegrei-commits/-mc-builds-app.";
  const response = await fetch(`https://api.github.com/repos/${repository}/dispatches`, {
    method: "POST",
    headers: {
      "accept": "application/vnd.github+json",
      "authorization": `Bearer ${env.GITHUB_DISPATCH_TOKEN}`,
      "content-type": "application/json",
      "x-github-api-version": "2022-11-28"
    },
    body: JSON.stringify({
      event_type: "craftix_gemini_task",
      client_payload: {
        task,
        requester_telegram_id: String(update.message.from.id),
        update_id: String(update.update_id ?? "")
      }
    })
  });
  if (response.status !== 204) {
    const detail = await response.text();
    throw new Error(`GitHub dispatch failed (${response.status}): ${detail.slice(0, 300)}`);
  }
}

async function handleMessage(update, env) {
  const message = update?.message;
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

  if (command === "dev") {
    const ownerId = String(env.OWNER_TELEGRAM_ID || "");
    const senderId = String(message.from?.id ?? "");
    if (!ownerId || senderId !== ownerId || message.chat.type !== "private") {
      await telegram("sendMessage", {
        chat_id: chatId,
        text: "Команда разработчика доступна только владельцу в личном чате."
      }, env);
      return;
    }
    const task = message.text.trim().replace(/^\/dev(?:@[^\s]+)?\s*/i, "").trim();
    if (task.length < 8) {
      await telegram("sendMessage", {
        chat_id: chatId,
        text: "Напиши задачу после команды. Например: /dev Проверь мобильную версию и исправь ошибки в тестах."
      }, env);
      return;
    }
    if (task.length > 4000) {
      await telegram("sendMessage", {
        chat_id: chatId,
        text: "Задача слишком длинная. Ограничение — 4000 символов."
      }, env);
      return;
    }
    await dispatchGeminiTask(task, update, env);
    await telegram("sendMessage", {
      chat_id: chatId,
      text: "Задача передана Gemini. Он будет работать в отдельной ветке, запустит доступные проверки и подготовит PR. В main ничего не сольётся, production не будет опубликован."
    }, env);
    return;
  }

  await telegram("sendMessage", {
    chat_id: chatId,
    text: `Я понимаю команды /start, /app, /help и /dev.\n\n${BOT_TITLE} поможет открыть каталог Minecraft Builds.`,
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
      await handleMessage(update, env);
      return json({ ok: true });
    } catch {
      return json({ ok: false, error: "Request failed" }, 502);
    }
  }
};
