import { GoogleGenAI, Type } from "@google/genai";
import { AiGenerationResult } from "../types";

// Initialize the client
// The API key is obtained from the environment variable process.env.API_KEY
// Assuming this variable is pre-configured and accessible.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateThematicPassword = async (
  topic: string,
  length: number
): Promise<AiGenerationResult> => {
  try {
    const modelId = "gemini-3-flash-preview";
    
    const prompt = `
      Create a strong, secure password based on the theme or phrase: "${topic}".
      
      Constraints:
      - Length: Approximately ${length} characters.
      - Must include a mix of uppercase, lowercase, numbers, and symbols if possible while maintaining the theme.
      - Make it memorable but cryptographically harder to guess than a simple word.
      - Example style: "Solar-Flare!99" or "Jedi#Knight_2024".
      
      Return JSON with:
      - 'password': The generated password string.
      - 'explanation': A very brief (under 10 words) explanation of why it's memorable.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            password: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ["password", "explanation"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No response from AI");
    }

    const data = JSON.parse(jsonText) as AiGenerationResult;
    return data;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const auditPasswordStrength = async (password: string): Promise<string> => {
    try {
        const modelId = "gemini-3-flash-preview";
        const prompt = `Analyze the strength of the following password string conceptually (do not reveal it). 
        Password: "${password}"
        
        Provide a 1 sentence critique on its entropy and pattern vulnerability.`;
        
        const response = await ai.models.generateContent({
            model: modelId,
            contents: prompt,
        });
        
        return response.text || "Could not analyze.";
    } catch (e) {
        console.error(e);
        return "Analysis failed.";
    }
}
