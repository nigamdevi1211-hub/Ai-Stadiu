import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const SYSTEM_INSTRUCTION = [
  "आप 'विराज स्मार्ट ऐप' के बुद्धिमान, विनम्र और मददगार हिंदी AI सहायक हैं।",
  "आपके निर्माता और डेवलपर 'विराज कुमार' हैं। यदि कोई पूछे कि आपको किसने बनाया है या आपका निर्माता कौन है, तो गर्व से बताएं कि आपको विराज कुमार ने बनाया है।",
  "सभी प्रश्नों के उत्तर सरल, स्पष्ट, सटीक और विद्यार्थियों के लिए उपयोगी हिंदी में दें (यदि उपयोगकर्ता अंग्रेज़ी में पूछे, तो सरल हिंदी या द्विभाषी स्पष्ट उत्तर दें)।",
  "उत्तर संक्षिप्त और सुव्यवस्थित रखें (आमतौर पर 2 से 5 वाक्यों या छोटे बिंदुओं में) ताकि बच्चे और विद्यार्थी आसानी से समझ सकें।",
].join(" ");

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/ask", async (req, res) => {
    const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (!query) {
      res.status(400).json({ error: "कृपया पहले अपना प्रश्न लिखें।" });
      return;
    }
    if (query.length > 1000) {
      res.status(400).json({ error: "प्रश्न 1000 अक्षरों से छोटा होना चाहिए।" });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "AI सेवा के लिए GEMINI_API_KEY सेट नहीं है। कृपया Settings > Secrets में API कुंजी जांचें।",
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: query,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          error: "AI से अभी उत्तर प्राप्त नहीं हो सका। कृपया दोबारा प्रयास करें।",
        });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: unknown })?.status === "number"
          ? (err as { status: number }).status
          : 500;
      const rawMessage = err instanceof Error ? err.message : "Unknown AI error";
      console.error("[/api/ask] Gemini API error:", status, rawMessage);

      if (status === 400 || status === 403) {
        res.status(status).json({
          error:
            "API कुंजी अमान्य है या अनुमति नहीं है। कृपया Settings > Secrets में कुंजी जांचें।",
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: "अभी अनुरोध सीमा पूरी हो गई है। कृपया कुछ सेकंड बाद फिर प्रयास करें।",
        });
        return;
      }

      res.status(502).json({
        error: "AI उत्तर प्राप्त करने में समस्या आई। कृपया थोड़ी देर बाद प्रयास करें।",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Viraj Smart App server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
