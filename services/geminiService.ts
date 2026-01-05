
import { GoogleGenAI, Type } from "@google/genai";
import { Priority, Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  async decomposeTask(title: string, description: string): Promise<string[]> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Break down the following task into a list of 4-7 actionable sub-tasks:
      Task: ${title}
      Description: ${description}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    try {
      return JSON.parse(response.text);
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return [];
    }
  },

  async getProductivityTips(tasks: Task[]): Promise<string> {
    const taskSummary = tasks
      .filter(t => t.status !== "completed")
      .map(t => `- ${t.title} (${t.priority} priority)`)
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze my current pending tasks and give me a short, 2-sentence productivity tip to stay focused:
      ${taskSummary}`,
      config: {
        systemInstruction: "You are a professional productivity coach. Be brief, encouraging, and practical."
      }
    });

    return response.text || "Keep pushing forward! One task at a time.";
  }
};
