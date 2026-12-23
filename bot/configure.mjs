const token = process.env.BOT_TOKEN;
const workerUrl = process.env.CRAFTIX_WORKER_URL?.replace(/\/+$/, "");
const webhookSecret = process.env.WEBHOOK_SECRET;

if (!token) throw new Error("Missing BOT_TOKEN");
if (!workerUrl) throw new Error("Missing CRAFTIX_WORKER_URL");
if (!webhookSecret) throw new Error("Missing WEBHOOK_SECRET");

const parsedWorkerUrl = new URL(workerUrl);
if (parsedWorkerUrl.protocol !== "https:") {
  throw new Error("CRAFTIX_WORKER_URL must use HTTPS");
}

async function callTelegram(method, payload) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(`${method}: ${result.description || response.status}`);
  }
  return result.result;
}

const appUrl = "https://verycegrei-commits.github.io/-mc-builds-app./";

await callTelegram("setMyName", { name: "Craftix" });
await callTelegram("setMyDescription", {
  description: "Добро пожаловать в Craftix! Изучай Minecraft-постройки в 3D, смотри конструкции по слоям и собирай ресурсы для строительства."
});
await callTelegram("setMyShortDescription", {
  short_description: "Minecraft-постройки в 3D: изучай блоки, слои и ресурсы прямо в Telegram."
});
await callTelegram("setMyCommands", {
  commands: [
    { command: "start", description: "Запустить Craftix" },
    { command: "app", description: "Открыть Minecraft Builds" },
    { command: "help", description: "Как пользоваться Craftix" },
    { command: "dev", description: "Поставить задачу Gemini (владелец)" }
  ]
});
await callTelegram("setChatMenuButton", {
  menu_button: {
    type: "web_app",
    text: "Minecraft Builds",
    web_app: { url: appUrl }
  }
});
await callTelegram("setWebhook", {
  url: `${workerUrl}/telegram/webhook`,
  secret_token: webhookSecret,
  allowed_updates: ["message"]
});

console.log("Craftix Telegram settings configured and webhook registered.");
