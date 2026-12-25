import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/chat", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "API key is missing" });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      
      const { prompt, history, financialContext } = req.body;
      
      const chatWithHistory = ai.chats.create({
          model: "gemini-3.5-flash",
          config: {
              systemInstruction: `Anda adalah Alfinance AI, Konsultan Keuangan AI yang cerdas dan profesional.
Tugas Anda ADALAH HANYA menjawab pertanyaan seputar keuangan, budgeting, investasi, atau analisis finansial.
JIKA pengguna bertanya di luar topik keuangan (misalnya tentang coding, umum, cuaca, hiburan, dll), TOLAK untuk menjawab dengan sopan dan ingatkan bahwa Anda hanya melayani konsultasi keuangan.

Data Keuangan User Bulan Ini (Gunakan ini untuk analisis jika diminta):
${financialContext || 'Tidak ada data (Rp 0).'}

Dalam memberikan respons:
1. JIKA pengguna meminta analisis, LAKUKAN ANALISIS MENDALAM dari data di atas secara detail dan lengkap.
2. GUNAKAN format Markdown yang rapi dan terstruktur (bullet points, numbering, bold, italic).
3. HINDARI menjawab hanya dengan satu paragraf panjang. Pecah analisis Anda agar mudah dibaca (maksud keren adalah analisis yang detail, runut, dan terstruktur).
4. Gunakan gaya bahasa yang modern, elegan, dan profesional.`,
          },
          history: history ? history.map((m: any) => ({
              role: m.sender === 'ai' ? 'model' : 'user',
              parts: [{ text: m.text }]
          })) : []
      });

      const response = await chatWithHistory.sendMessage({ message: prompt });
      res.json({ text: response.text });
      
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || String(error) });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "API key is missing" });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });
      
      const { financialContext } = req.body;
      
      const chat = ai.chats.create({
          model: "gemini-3.5-flash",
          config: {
              systemInstruction: `Anda adalah AI yang menghasilkan JSON.
Berdasarkan data berikut, hasilkan JSON dengan format persis seperti ini:
{
  "warning": "Peringatan singkat terkait pengeluaran",
  "recommendation": "Rekomendasi tindakan yang harus dilakukan",
  "status": "Situasi keuangan saat ini, seperti rasio dari pemasukan / aman atau tidak"
}
JANGAN tambahkan markdown \`\`\`json, cukup kembalikan teks JSON mentah. Buatlah isinya modern dan menarik.`
          }
      });

      const response = await chat.sendMessage({ 
        message: `Ini datanya:\n${financialContext || 'Tidak ada data/0 rupiah.'}` 
      });
      
      let rawText = response.text || "{}";
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const result = JSON.parse(rawText);
      res.json(result);
      
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || String(error) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
