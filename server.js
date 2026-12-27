import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(here, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.OPENROUTER_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  const message = String(req.body?.message ?? "").trim();
  if (!message) return res.status(400).json({ error: "اكتب رسالة أولًا." });
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return res.status(503).json({ error: "الاتصال غير مُعد بعد. أضف المفتاح إلى .env على الخادم." });

  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        "X-Title": "VONREX AI STUDIO"
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          { role: "system", content: "أنت VONREX AI STUDIO، مساعد عربي واضح ومفيد في التعلم والبرمجة وتحليل الأفكار. لا تدّع تنفيذ عمليات لم تنفذها." },
          { role: "user", content: message }
        ]
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.error?.message || "تعذر إكمال الطلب من مزود الذكاء الاصطناعي." });
    }
    res.json({ reply: data?.choices?.[0]?.message?.content || "لم يصل نص في الرد." });
  } catch {
    res.status(502).json({ error: "تعذر الاتصال بمزود الذكاء الاصطناعي. حاول لاحقًا." });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`VONREX AI STUDIO: http://localhost:${port}`));
