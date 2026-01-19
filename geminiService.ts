
import { GoogleGenAI } from "@google/genai";
import { PurchaseRecord } from "./types";

export const analyzeInventory = async (records: PurchaseRecord[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze the following purchase history for an e-commerce fashion business:
    ${JSON.stringify(records, null, 2)}

    Please provide 3 key insights regarding:
    1. Cash flow trends (increase/decrease patterns).
    2. Purchasing efficiency (top products, highest volume locations).
    3. Strategic recommendations for inventory optimization or payment handling.
    
    Response must be in English, professional, and concise using bullet points.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Analysis currently unavailable. Please try again later.";
  }
};
