
const BOT_TOKEN = process.env.BOT_TOKEN;

const API = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function sendMessage(chatId, text, keyboard = null) {
  const body = {
    chat_id: chatId,
    text,
    parse_mode: "HTML"
  };

  if (keyboard) {
    body.reply_markup = {
      inline_keyboard: keyboard
    };
  }

  const response = await fetch(`${API}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const result = await response.json();

  if (!result.ok) {
    console.error("Telegram error:", result.description);
  }
}

function mainMenu() {
  return [
    [
      { text: "🎁 Найти подарки", callback_data: "gifts" }
    ],
    [
      { text: "💎 NFT и Stars", callback_data: "nft" },
      { text: "🪙 Airdrop", callback_data: "airdrop" }
    ],
    [
      { text: "🎮 Игровые бонусы", callback_data: "games" }
    ],
    [
      { text: "🔎 Найти всё", callback_data: "all" }
    ],
    [
      { text: "📋 Мои находки", callback_data: "saved" },
      { text: "⚙️ Настройки", callback_data: "settings" }
    ]
  ];
}

async function handleUpdate(update) {
  if (update.message?.text) {
    const chatId = update.message.chat.id;
    const command = update.message.text.split(/\s+/)[0].split("@")[0];

    if (command === "/start") {
      await sendMessage(
        chatId,
        "🐺 <b>SHAKAL FREE</b>\n\n" +
        "Охотник за настоящей бесплатной халявой!\n\n" +
        "🎁 Подарки\n" +
        "💎 NFT и Stars\n" +
        "🪙 Airdrop\n" +
        "🎮 Игровые бонусы\n\n" +
        "Никаких оплат, заданий, скачиваний и приглашений.",
        mainMenu()
      );
    }
  }

  if (update.callback_query) {
    const query = update.callback_query;
    const chatId = query.message.chat.id;

    const sections = {
      gifts: "🎁 <b>ПОДАРКИ</b>\n\nПоиск бесплатных Telegram-подарков.",
      nft: "💎 <b>NFT И STARS</b>\n\nПоиск бесплатных цифровых предметов.",
      airdrop: "🪙 <b>AIRDROP</b>\n\nПоиск бесплатных раздач криптовалюты.",
      games: "🎮 <b>ИГРОВЫЕ БОНУСЫ</b>\n\nПоиск бесплатных игровых предметов.",
      all: "🔎 <b>ПОИСК ВСЕЙ ХАЛЯВЫ</b>\n\nБудем искать бесплатные предложения.",
      saved: "📋 <b>МОИ НАХОДКИ</b>\n\nПока находок нет.",
      settings: "⚙️ <b>НАСТРОЙКИ</b>\n\nНастройки поиска появятся позже."
    };

    await fetch(`${API}/answerCallbackQuery`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        callback_query_id: query.id
      })
    });

    await sendMessage(
      chatId,
      sections[query.data] || "Неизвестный раздел.",
      mainMenu()
    );
  }
}

async function startBot() {
  if (!BOT_TOKEN) {
    throw new Error("BOT_TOKEN не установлен!");
  }

  const response = await fetch(`${API}/deleteWebhook`, {
    method: "POST"
  });

  const result = await response.json();

  if (!result.ok) {
    throw new Error(result.description);
  }

  let offset = 0;

  console.log("🐺 SHAKAL FREE запущен!");

  while (true) {
    try {
      const response = await fetch(
        `${API}/getUpdates?timeout=30&offset=${offset}`,
        { signal: AbortSignal.timeout(40000) }
      );

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.description);
      }

      for (const update of data.result) {
        offset = update.update_id + 1;

        try {
          await handleUpdate(update);
        } catch (error) {
          console.error("Update error:", error.message);
        }
      }
    } catch (error) {
      console.error("Polling error:", error.message);
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
}

startBot().catch(error => {
  console.error("Bot startup error:", error);
  process.exit(1);
});
