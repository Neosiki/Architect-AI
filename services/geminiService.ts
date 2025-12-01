import { GoogleGenAI } from "@google/genai";
import { BlueprintConfig } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a blueprint infographic based on the uploaded image and config.
 */
export const generateBlueprint = async (
  imageBase64: string,
  config: BlueprintConfig
): Promise<string> => {
  try {
    const { landmarkName, additionalDetails } = config;

    // Construct a highly detailed prompt based on the user's request structure
    const prompt = `
      Create a [${landmarkName}] infographic image combining the original photo with blueprint style technical annotations and hyper-detailed diagrams.
      
      Requirements:
      1. Image Composition: Use the provided image as the base. Overlay a blueprint/technical aesthetic.
      2. Title: Include a title box in the corner explicitly saying "${landmarkName}".
      3. Content: Add white chalk-style sketches over the photo showing:
         - Key structural data and measurements.
         - Material quantities.
         - Internal diagrams and cross-sections.
         - Load flow arrows.
         - Floor plans if applicable.
         - Significant architectural or engineering features.
      4. Style: Technical architectural annotation style. Educational infographic feel. The real environment from the photo should still be visible behind the annotations, but integrated with the blueprint aesthetic.
      
      ${additionalDetails ? `Additional User Instructions: ${additionalDetails}` : ''}
    `;

    // Extract the base64 data without the prefix if present
    const base64Data = imageBase64.split(',')[1] || imageBase64;
    // Determine mime type or default to jpeg
    const mimeTypeMatch = imageBase64.match(/^data:(.*);base64,/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Extract the generated image from the response
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image generated in the response.");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};