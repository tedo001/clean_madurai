import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const classifyComplaint = async (description: string, imageUrl?: string) => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this civic complaint for Madurai city.
    Description: ${description}
    
    Tasks:
    1. Classify the issue type (Garbage, Drainage, Sewage, or Other).
    2. Determine severity (Low, Medium, High, Critical).
    3. Estimate the ward number (1-100) if possible from context, otherwise return null.
    4. Detect if this is likely a duplicate of common issues.
    
    Return the result in JSON format.
  `;

  const contents: any[] = [{ text: prompt }];
  
  if (imageUrl) {
    // In a real app, you'd convert the image to base64
    // For now, we'll just send the text prompt.
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: contents },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            issueType: { type: Type.STRING },
            severity: { type: Type.STRING },
            ward: { type: Type.NUMBER, nullable: true },
            isDuplicate: { type: Type.BOOLEAN },
            reasoning: { type: Type.STRING }
          },
          required: ["issueType", "severity", "isDuplicate"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Classification Error:", error);
    return null;
  }
};

export const predictHotspots = async (complaints: any[]) => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Based on the following list of recent complaints in Madurai, predict the next likely hotspot zones for civic issues.
    Complaints: ${JSON.stringify(complaints.map(c => ({ type: c.issueType, ward: c.ward, date: c.createdAt })))}
    
    Return a list of predicted hotspot wards and the reason.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              ward: { type: Type.NUMBER },
              probability: { type: Type.NUMBER },
              reason: { type: Type.STRING }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Prediction Error:", error);
    return [];
  }
};
