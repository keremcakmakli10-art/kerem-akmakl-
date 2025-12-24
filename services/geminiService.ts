import { GoogleGenAI } from "@google/genai";
import { Vehicle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateVehicleDescription = async (brand: string, model: string, year: number, category: string): Promise<{ text: string, sources?: any[] }> => {
  try {
    const prompt = `İnternet üzerinden ${year} model ${brand} ${model} (${category}) aracı hakkında teknik özellikler ve donanım detaylarını araştır. 
    Bu bilgiler ışığında, bir galeri ilanı için etkileyici, ikna edici ve maksimum 60 kelimelik profesyonel bir satış açıklaması yaz. 
    Dil: Türkçe. 
    Önemli: Aracın bilinen konfor, performans ve güvenlik özelliklerine değin.`;

    // Use gemini-3-pro-preview for tasks requiring internet search (grounding)
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text || "Açıklama oluşturulamadı.";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    return { text, sources };
  } catch (error) {
    console.error("Gemini description error:", error);
    return { text: "Yapay zeka bağlantı hatası. Lütfen manuel giriş yapınız." };
  }
};

export const analyzeStockInventory = async (vehicles: Vehicle[]): Promise<string> => {
  try {
    const inventorySummary = vehicles.map(v => ({
      brand: v.brand,
      model: v.model,
      total: v.totalStock,
      colors: v.stockByColor
    }));

    const prompt = `
      Sen profesyonel bir galeri yöneticisisin. Aşağıdaki stok verilerini analiz et ve Türkçe olarak kısa bir stratejik rapor ver.
      
      Veri: ${JSON.stringify(inventorySummary)}
      
      Şunlara odaklan:
      1. Hangi marka/model çok fazla veya çok az?
      2. Renk çeşitliliği nasıl?
      3. Eksik olan kategoriler neler olabilir?
      
      Cevabı Markdown formatında, madde işaretleri kullanarak ver.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });

    return response.text || "Analiz yapılamadı.";
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return "Stok analizi sırasında bir hata oluştu.";
  }
};