import { Client, GatewayIntentBits, Partials, ChannelType } from "discord.js";
import fetch from "node-fetch";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Channel, Partials.Message]
});

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

client.on("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (message.channel.type !== ChannelType.DM) return; 

  const prompt = `
You are a translation engine.

Step 1: Detect the language of the input text.
Possible languages:
- Japanese
- English
- Mongolian

Step 2:
- If Japanese → translate into English and Mongolian
- If English → translate into Japanese
- If Mongolian → translate into Japanese

Step 3:
Return ONLY in this format:

Detected Language: <language>

Translations:
<translations>

Input Text:
${message.content}
`;

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0
      })
    });

    const data = await response.json();
    const result = data.choices[0].message.content;

    await message.channel.send(result);
  } catch (error) {
    console.error(error);
    await message.channel.send("❌ Translation failed.");
  }
});

client.login(DISCORD_TOKEN);
