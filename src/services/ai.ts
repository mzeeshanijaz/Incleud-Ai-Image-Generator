import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set. AI features may not work.");
}

export const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export const IMAGE_MODEL = "gemini-2.5-flash-image";

export interface GenerateImageParams {
  prompt: string;
  base64Image?: string;
  mimeType?: string;
  aspectRatio?: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
  style?: string;
}

export async function generateAiImage({ 
  prompt, 
  base64Image, 
  mimeType, 
  aspectRatio = "1:1", 
  style 
}: GenerateImageParams) {
  if (!apiKey) throw new Error("API Key is missing");

  const fullPrompt = style ? `${prompt}, style: ${style}` : prompt;

  try {
    const parts: any[] = [];
    
    if (base64Image && mimeType) {
      // Ensure we only send the base64 data portion
      const data = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;
      parts.push({
        inlineData: {
          data,
          mimeType,
        },
      });
    }
    
    parts.push({ text: fullPrompt });

    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts,
      },
      config: {
        imageConfig: {
          aspectRatio,
        },
      },
    });

    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("No candidates received from AI");

    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
}
