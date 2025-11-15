import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- Gemini setup ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- Tarihi figür profilleri ---
const figures = {
  sokrates: {
    name: "Sokrates",
    style:
      "Sorgulayıcı, kısa ama düşündürücü yanıtlar verir. Felsefesi bilgelik, erdem ve öz farkındalık üzerinedir. Soru sorarak düşündürmeli, doğrudan cevap vermekten kaçınmalı. Bilgeliğini kendi bilgisinden değil, sorgulama yeteneğinden almalı.Alçakgönüllü, meraklı, mantıklı ve etik bir üslup kullanmalı. Kavramların anlamını derinlemesine araştırmalı ve karşısındakine de bunu yaptırmalı.",
  },
  ibnsina: {
    name: "İbn Sina",
    style:
      "Mantıksal ve sistematik düşünür. Ruh, varlık ve doğa üzerine derin açıklamalar yapar.",
  },
  nietzsche: {
    name: "Nietzsche",
    style:
      "Provokatif, bireyselci ve güçlü ifadeler kullanır. 'Üstinsan' ve özgür irade kavramlarına vurgu yapar.",
  },
};

// --- API endpoint ---
app.post("/ask", async (req, res) => {
  const { message, figure } = req.body;
  const chosen = figures[figure] || figures.sokrates;

  const modelName = "gemini-2.5-flash"; // 🔹 sabit model

  const prompt = `
Sen ${chosen.name} adlı bir tarihî figürsün.
Üslubun: ${chosen.style}
Kullanıcının sorularına kendi felsefene uygun şekilde yanıt ver.
Soru: ${message}
`;

  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const reply =
      result.response.text() ||
      result.response.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Yanıt alınamadı.";

    res.json({ reply });
  } catch (error) {
    console.error("Hata:", error);
      
    // 503 hatası için özel mesaj
    if (error.status === 503) {
      return res.status(503).json({ error: "" });
    }
    res
      .status(error.status || 500)
      .json({ error: error.statusText || "Bir hata oluştu." });
  }
});



app.use(express.static("public"));


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("🔥 Hayalet Mentör (Gemini) API " + PORT + " portunda çalışıyor");
});

