import { GoogleGenAI, Modality } from "@google/genai";
import { ImageFile } from '../types';

interface GenerationSettings {
    proportion: 'automatic' | 'taller' | 'equal';
    background: 'automatic' | 'studio_a' | 'studio_b' | 'studio_c';
    pose: 'automatic' | 'professional' | 'family';
    expression: 'poker_face' | 'poker_face_sinis' | 'smile' | 'automatic';
}

const buildPrompt = (settings: GenerationSettings): string => {
    let prompt = "Combine these two product images into a single, professional e-commerce photograph. The photo should present them as a complementary 'couple set'. Ensure realistic lighting and shadows to make it look like a real photoshoot. Do not add any text or watermarks. The final composition should be balanced and aesthetically pleasing.";

    // Background
    if (settings.background === 'automatic') {
        prompt += " For the background, you MUST use the background from one of the source images. Analyze both source images, select the most suitable background from one of them, and seamlessly extend it to create a cohesive backdrop for the combined couple photo. The goal is to make it look like both models were photographed in the same location.";
    }
    // Note: Studio backgrounds are not implemented in the prompt as they are 'coming soon'.

    // Proportion
    if (settings.proportion === 'taller') {
        prompt += " The male model must be exactly 7cm taller than the female model. Adhere strictly to this height difference.";
    } else if (settings.proportion === 'equal') {
        prompt += " The male and female products/figures should be presented at an equal height.";
    }

    // Pose
    if (settings.pose === 'professional') {
        prompt += " Arrange the products in a professional pose suitable for an e-commerce catalog.";
    } else if (settings.pose === 'family') {
        prompt += " Arrange the products in a warm, friendly pose, as if they are a couple in a family photo.";
    } else {
        prompt += " The pose should be natural and balanced, taking inspiration from the source images if appropriate.";
    }

    // Expression
    if (settings.expression === 'poker_face') {
        prompt += " The models should have a neutral, 'poker face' expression.";
    } else if (settings.expression === 'poker_face_sinis') {
        prompt += " The models should have a neutral 'poker face' expression, with a subtle hint of a cynical or wry look.";
    } else if (settings.expression === 'smile') {
        prompt += " The models should have a gentle, warm, and pleasant smile.";
    } else if (settings.expression === 'automatic') {
        prompt += " The models' expressions should be natural and appropriate for the context of the photo, taking cues from the original images if possible.";
    }


    return prompt;
};

export const generateCoupleImage = async (
  femaleImage: ImageFile,
  maleImage: ImageFile,
  apiKey: string,
  settings: GenerationSettings,
): Promise<string | null> => {
  if (!apiKey) {
    throw new Error("API Key is not provided.");
  }
  const ai = new GoogleGenAI({ apiKey });

  const model = 'gemini-2.5-flash-image';
  
  const prompt = buildPrompt(settings);

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: femaleImage.base64,
              mimeType: femaleImage.mimeType,
            },
          },
          {
            inlineData: {
              data: maleImage.base64,
              mimeType: maleImage.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image with Gemini:", error);
    throw error;
  }
};