import assert from "node:assert/strict";
import test from "node:test";
import worker from "../worker.mjs";

const env = {
  TELEGRAM_BOT_TOKEN: "123456:test-token",
  TELEGRAM_WEBHOOK_SECRET: "test-secret",
  OWNER_TELEGRAM_ID: "777",
  GITHUB_DISPATCH_TOKEN: "test-github-token",
  GITHUB_REPOSITORY: "verycegrei-commits/-mc-builds-app."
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


test("Gemini task dispatch is restricted to the configured owner", async () => {
  const originalFetch = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url, options) => {
    sent.push({ url: String(url), options });
    if (String(url).includes("api.telegram.org")) {
      return new Response(JSON.stringify({ ok: true, result: true }));
    }
    return new Response(null, { status: 204 });
  };
  try {
    const denied = await worker.fetch(webhookRequest({
      chat: { id: 42, type: "private" },
      from: { id: 999 },
      text: "/dev Проверь приложение"
    }), env);
    assert.equal(denied.status, 200);
    assert.equal(sent.length, 1);
    assert.ok(JSON.parse(sent[0].options.body).text.includes("только владельцу"));

    const allowed = await worker.fetch(webhookRequest({
      chat: { id: 42, type: "private" },
      from: { id: 777 },
      text: "/dev Проверь мобильную версию приложения"
    }), env);
    assert.equal(allowed.status, 200);
    assert.equal(sent.length, 3);
    const dispatch = sent.find((item) => item.url.endsWith("/dispatches"));
    assert.ok(dispatch);
    assert.equal(dispatch.options.method, "POST");
    const payload = JSON.parse(dispatch.options.body);
    assert.equal(payload.event_type, "craftix_gemini_task");
    assert.equal(payload.client_payload.requester_telegram_id, "777");
    assert.equal(payload.client_payload.task, "Проверь мобильную версию приложения");
    assert.equal(dispatch.options.headers.authorization, "Bearer test-github-token");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Gemini task dispatch requires a private chat and rejects oversized tasks", async () => {
  const originalFetch = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url, options) => {
    sent.push({ url: String(url), payload: JSON.parse(options.body) });
    return new Response(JSON.stringify({ ok: true, result: true }), { status: 200 });
  };
  try {
    await worker.fetch(webhookRequest({
      chat: { id: -100, type: "group" },
      from: { id: 777 },
      text: "/dev Сделай работу в репозитории"
    }), env);
    assert.equal(sent.length, 1);
    assert.ok(sent[0].payload.text.includes("только владельцу"));

    sent.length = 0;
    await worker.fetch(webhookRequest({
      chat: { id: 42, type: "private" },
      from: { id: 777 },
      text: "/dev " + "x".repeat(4001)
    }), env);
    assert.equal(sent.length, 1);
    assert.ok(sent[0].payload.text.includes("4000"));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
