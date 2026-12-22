
const API = "https://api.telegram.org/bot";

function mainMenu() {
  return [
    [{ text: "🎁 Найти подарки", callback_data: "gifts" }],
    [
      { text: "💎 NFT и Stars", callback_data: "nft" },
      { text: "🪙 Airdrop", callback_data: "airdrop" }
    ],
    [{ text: "🎮 Игровые бонусы", callback_data: "games" }],
    [{ text: "🔎 Найти всё", callback_data: "all" }],
    [
      { text: "📋 Мои находки", callback_data: "saved" },
      { text: "⚙️ Настройки", callback_data: "settings" }
    ]
  ];
}

async function sendMessage(token, chatId, text, keyboard = null) {
  const body = {
    chat_id: chatId,
    text,
    parse_mode: "HTML"
  };

  if (keyboard) {
    body.reply_markup = { inline_keyboard: keyboard };
  }

  const response = await fetch(`${API}${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    console.error("Telegram sendMessage error:", await response.text());
  }
}

async function answerCallback(token, queryId) {
  await fetch(`${API}${token}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: queryId })
  });
}

async function handleUpdate(update, token) {
  if (update.message?.text) {
    const chatId = update.message.chat.id;
    const command = update.message.text.split(/\s+/)[0].split("@")[0];

    if (command === "/start") {
      await sendMessage(
        token,
        chatId,
        "🐺 <b>SHAKAL FREE</b>\n\n" +
        "Охотник за настоящей бесплатной халявой!\n\n" +
        "🎁 Подарки\n💎 NFT и Stars\n🪙 Airdrop\n🎮 Игровые бонусы\n\n" +
        "Никаких оплат, заданий, скачиваний и приглашений.",
        mainMenu()
      );
    }
  }

  if (update.callback_query) {
    const query = update.callback_query;
    const chatId = query.message?.chat?.id;

    await answerCallback(token, query.id);

    if (!chatId) return;

    const sections = {
      gifts: "🎁 <b>ПОДАРКИ</b>\n\nПоиск бесплатных Telegram-подарков.",
      nft: "💎 <b>NFT И STARS</b>\n\nПоиск бесплатных цифровых предметов.",
      airdrop: "🪙 <b>AIRDROP</b>\n\nПоиск бесплатных раздач криптовалюты.",
      games: "🎮 <b>ИГРОВЫЕ БОНУСЫ</b>\n\nПоиск бесплатных игровых предметов.",
      all: "🔎 <b>ПОИСК ВСЕЙ ХАЛЯВЫ</b>\n\nБудем искать бесплатные предложения.",
      saved: "📋 <b>МОИ НАХОДКИ</b>\n\nПока находок нет.",
      settings: "⚙️ <b>НАСТРОЙКИ</b>\n\nНастройки поиска появятся позже."
    };

    await sendMessage(
      token,
      chatId,
      sections[query.data] || "Неизвестный раздел.",
      mainMenu()
    );
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "GET") {
      return new Response("🐺 SHAKAL FREE is running!");
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    if (!env.BOT_TOKEN) {
      return new Response("BOT_TOKEN is missing", { status: 500 });
    }

    if (
      env.WEBHOOK_SECRET &&
      request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET
    ) {
      return new Response("Unauthorized", { status: 401 });
    }

    try {
      const update = await request.json();
      await handleUpdate(update, env.BOT_TOKEN);
      return new Response("OK");
    } catch (error) {
      console.error("Webhook error:", error);
      return new Response("Internal error", { status: 500 });
    }
  }
};
