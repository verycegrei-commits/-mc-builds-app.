import assert from "node:assert/strict";
import test from "node:test";
import worker from "../worker.mjs";

const env = {
  TELEGRAM_BOT_TOKEN: "123456:test-token",
  TELEGRAM_WEBHOOK_SECRET: "test-secret"
};

function webhookRequest(message, secret = "test-secret") {
  return new Request("https://craftix.example/telegram/webhook", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-Telegram-Bot-Api-Secret-Token": secret
    },
    body: JSON.stringify({ message })
  });
}

test("GET /health reports service status", async () => {
  const response = await worker.fetch(
    new Request("https://craftix.example/health"),
    {}
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: "craftix-bot" });
});

test("webhook rejects requests with an invalid secret", async () => {
  const response = await worker.fetch(
    webhookRequest({ chat: { id: 1 }, text: "/start" }, "wrong-secret"),
    env
  );
  assert.equal(response.status, 401);
});

test("webhook rejects malformed JSON", async () => {
  const request = new Request("https://craftix.example/telegram/webhook", {
    method: "POST",
    headers: { "X-Telegram-Bot-Api-Secret-Token": "test-secret" },
    body: "{"
  });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 400);
});

test("commands reply with the expected text and Mini App button", async (t) => {
  const originalFetch = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url, options) => {
    sent.push({ url: String(url), payload: JSON.parse(options.body) });
    return new Response(JSON.stringify({ ok: true, result: true }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };

  try {
    const cases = [
      { command: "/start", includes: "Привет! Я Craftix" },
      { command: "/help", includes: "Как пользоваться Craftix" },
      { command: "/app", includes: "Открывай свои Minecraft-постройки" }
    ];

    for (const item of cases) {
      const response = await worker.fetch(
        webhookRequest({ chat: { id: 42, type: "private" }, text: item.command }),
        env
      );
      assert.equal(response.status, 200);
      const sentMessage = sent.at(-1).payload;
      assert.equal(sentMessage.chat_id, 42);
      assert.ok(sentMessage.text.includes(item.includes));
      assert.equal(
        sentMessage.reply_markup.inline_keyboard[0][0].web_app.url,
        "https://verycegrei-commits.github.io/-mc-builds-app./"
      );
    }
    assert.equal(sent.length, 3);
    assert.ok(sent.every((item) => item.url.endsWith("/sendMessage")));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("non-command messages are safely ignored", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    return new Response(JSON.stringify({ ok: true, result: true }));
  };

  try {
    const response = await worker.fetch(
      webhookRequest({ chat: { id: 42 }, text: "Привет" }),
      env
    );
    assert.equal(response.status, 200);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
