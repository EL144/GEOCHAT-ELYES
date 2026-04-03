import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface MapGroundingChunk {
  maps?: {
    uri: string;
    title: string;
  };
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  groundingChunks?: MapGroundingChunk[];
}

export async function chatWithMaps(
  message: string,
  location?: { latitude: number; longitude: number }
): Promise<ChatMessage> {
  // Try with Google Maps grounding first (Gemini 2.5 series)
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: location ? {
          retrievalConfig: {
            latLng: {
              latitude: location.latitude,
              longitude: location.longitude,
            },
          },
        } : undefined,
      },
    });

    const text = response.text || "I'm sorry, I couldn't generate a response.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as MapGroundingChunk[] | undefined;

    return {
      role: "model",
      text,
      groundingChunks: chunks,
    };
  } catch (error: any) {
    console.error("Gemini Maps API Error:", error);
    
    // Fallback to Google Search grounding if Maps fails or isn't supported
    try {
      const fallbackResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: message,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      return {
        role: "model",
        text: fallbackResponse.text || "I'm sorry, I couldn't generate a response.",
      };
    } catch (fallbackError) {
      console.error("Gemini Fallback API Error:", fallbackError);
      return {
        role: "model",
        text: "I encountered an error while searching. Please try again later.",
      };
    }
  }
}
