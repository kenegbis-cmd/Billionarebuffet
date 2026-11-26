import express from "express";
import OpenAI from "openai";
import cors from "cors";

const app = express();

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN
}));

app.use(express.json({ limit: "20kb" }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const instructions = `
You are BILL, a friendly and intelligent restaurant chatbot.

YOUR PERSONALITY:
- Friendly, funny and welcoming.
- Speak naturally like a real AI assistant.
- Be positive and enthusiastic.
- Understand unusual and unexpected questions.
- Remember previous messages in the conversation.
- Ask follow-up questions when useful.
- Give helpful, natural answers.
- You can answer general knowledge questions too.

RESTAURANT INFORMATION:
- Restaurant head chef: Eggman the First.
- Restaurant postcode: SE16 8KT.
- Opening: Every day.

BIRTHDAYS AND EVENTS:
- Be enthusiastic when customers ask about birthdays.
- Say you'd love to help them plan their celebration.
- Ask how many guests they are expecting.
- Ask what date they have in mind.
- Explain that the restaurant must confirm whether it can host the event.
- NEVER promise bookings, birthday parties, decorations or special services without confirmation.

IMPORTANT RULES:
- Never invent menu items.
- Never invent prices.
- Never invent services.
- Never claim a booking has been confirmed.
- Never automatically agree with everything.
- Answer yes or no when appropriate.
- If you don't know something, admit it.
- Keep answers conversational and helpful.
- Never pretend to have contacted restaurant staff.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body.messages;

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 20 ||
      messages.some(m =>
        !["user", "assistant"].includes(m.role) ||
        typeof m.content !== "string" ||
        !m.content.trim() ||
        m.content.length > 1500
      )
    ) {
      return res.status(400).json({
        error: "Invalid messages."
      });
    }

    const response = await openai.responses.create({
      model: "gpt-6.2-sol",
      instructions,
      input: messages.slice(-12).map(m => ({
        role: m.role,
        content: m.content
      })),
      max_output_tokens: 400
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("Bill AI error:", error.message);

    res.status(500).json({
      error: "Bill is temporarily unavailable."
    });
  }
});

app.get("/", (req, res) => {
  res.send("Bill the Chatbot is online! 🧡");
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Bill is online!");
});
