import { GoogleGenAI, Type, Modality } from "@google/genai";
import { CampaignData, ReferenceDocument } from "../types";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

// Helper to analyze multiple images and a document
const analyzeProductContext = async (
  referenceImages: string[], 
  referenceDocument?: ReferenceDocument
): Promise<string> => {
  try {
    const parts: any[] = [];

    // Process Images
    referenceImages.forEach((imgBase64) => {
      // Remove header if present to get pure base64
      const base64Data = imgBase64.split(',')[1];
      const mimeType = imgBase64.match(/data:([^;]+);base64,/)?.[1] || 'image/jpeg';
      
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      });
    });

    // Process Document
    if (referenceDocument) {
      const base64Data = referenceDocument.data.includes(',') 
        ? referenceDocument.data.split(',')[1] 
        : referenceDocument.data;
        
      // If it's a PDF, we use inlineData. If it's text, we can decode it or send as inlineData (text/plain)
      // Gemini 2.5 supports text/plain in inlineData too, or application/pdf
      parts.push({
        inlineData: {
          mimeType: referenceDocument.mimeType,
          data: base64Data
        }
      });
    }

    // If no files, return empty
    if (parts.length === 0) return "";

    // Add prompt
    parts.push({ 
      text: "Analyze the provided product images and/or documentation. Provide a comprehensive description of the product, including its physical appearance (colors, shape, materials), key features, technical specifications, and unique selling points. This description will be used to write an email marketing campaign and generate promotional images. Be detailed and factual." 
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: parts
      }
    });

    return response.text || "";
  } catch (error) {
    console.error("Error analyzing context:", error);
    // If analysis fails, we proceed without context rather than blocking the whole app
    return ""; 
  }
};

export const generateCampaignText = async (
  topic: string, 
  audience: string, 
  tone: string,
  referenceImages: string[] = [],
  referenceDocument?: ReferenceDocument,
  language: 'en' | 'zh' = 'en'
): Promise<CampaignData> => {
  try {
    let productContext = "";

    // If we have images or a doc, analyze them first using Flash
    if (referenceImages.length > 0 || referenceDocument) {
      productContext = await analyzeProductContext(referenceImages, referenceDocument);
    }

    const languageInstruction = language === 'zh' 
      ? "IMPORTANT: You MUST write all generated content (Subject Lines, Preheader, Headline, Body Content, Call To Action) in Simplified Chinese (zh-CN). However, the 'visualDescription' field MUST remain in English for better image generation results."
      : "IMPORTANT: Write all content in English.";

    const prompt = `
      Act as a world-class email marketing copywriter. 
      Create a complete email marketing campaign for the following scenario:
      
      Topic/Product: ${topic}
      Target Audience: ${audience}
      Tone of Voice: ${tone}
      Target Language: ${language === 'zh' ? 'Simplified Chinese' : 'English'}
      ${languageInstruction}

      ${productContext ? `\nPRODUCT CONTEXT (Analyzed from user uploaded images/docs): ${productContext}\n\nIMPORTANT: You MUST incorporate the specific details from the Product Context above (features, appearance, specs) into the copy and the visual description below.` : ''}

      I need you to generate:
      1. 3 distinct, catchy subject lines (high open rate potential).
      2. A short, intriguing preheader text.
      3. A powerful main headline.
      4. The main body copy (approx 150-200 words). Use Markdown formatting for bolding key points.
      5. A strong Call to Action (CTA) button text.
      6. A detailed, high-quality image generation prompt that depicts the essence of this campaign for a header image. ${productContext ? 'The image prompt MUST include the specific physical visual details of the product from the context provided.' : ''}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjectLines: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Three catchy subject lines"
            },
            preheader: { type: Type.STRING, description: "Preview text shown in inbox" },
            headline: { type: Type.STRING, description: "Main email headline" },
            bodyContent: { type: Type.STRING, description: "Main email body copy in Markdown" },
            callToAction: { type: Type.STRING, description: "Button text" },
            visualDescription: { type: Type.STRING, description: "Prompt for image generator (Always in English)" }
          },
          required: ["subjectLines", "preheader", "headline", "bodyContent", "callToAction", "visualDescription"]
        }
      }
    });

    if (!response.text) {
        throw new Error("No text returned from Gemini");
    }

    const data = JSON.parse(response.text) as CampaignData;
    return data;

  } catch (error) {
    console.error("Error generating campaign text:", error);
    throw error;
  }
};

export const generateCampaignImage = async (
  visualDescription: string, 
  referenceImages: string[] = []
): Promise<string> => {
  try {
    const parts: any[] = [];

    // Add reference images if available to ensure "real restoration" of the product
    referenceImages.forEach((imgBase64) => {
      const base64Data = imgBase64.split(',')[1];
      const mimeType = imgBase64.match(/data:([^;]+);base64,/)?.[1] || 'image/jpeg';
      
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      });
    });

    // Construct the prompt
    const prompt = referenceImages.length > 0
      ? `Create a professional marketing image featuring the product shown in the input images. Context: ${visualDescription}. The product appearance must match the reference images exactly. High quality, 4k, commercial lighting.`
      : `${visualDescription}. Professional photography, high quality, 4k, email header style, commercial lighting`;

    parts.push({ text: prompt });

    // Use Gemini 2.5 Flash Image (Nano Banana) for multimodal generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
        const base64ImageBytes = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
    }
    
    throw new Error("No image returned from Gemini Flash Image");

  } catch (error) {
    console.error("Error generating campaign image:", error);
    // Return a placeholder if image generation fails
    return "https://picsum.photos/800/450";
  }
};
