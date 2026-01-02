import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from "@google/genai";

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private ai: GoogleGenAI;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env['API_KEY'] || '';
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
  }

  async generateMission(prompt: string): Promise<any> {
    if (!this.apiKey) return this.mockMission(prompt);

    const systemPrompt = `
      You are a Family Quest Manager. Convert the parent's simple task request into a gamified mission.
      Return JSON only.
      Fields: title (string), description (string, fun tone), points (number, 10-1000), timerDuration (number in minutes, estimate).
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              points: { type: Type.NUMBER },
              timerDuration: { type: Type.NUMBER }
            }
          }
        }
      });
      
      const text = response.text;
      return JSON.parse(text || '{}');
    } catch (e) {
      console.error('AI Gen Failed', e);
      return this.mockMission(prompt);
    }
  }

  async processVoiceCommand(audioBase64: string): Promise<string> {
    if (!this.apiKey) return "I can't hear you without an API key, sorry!";

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { mimeType: 'audio/wav', data: audioBase64 } },
            { text: "You are a helpful family assistant named 'Kit'. Listen to the user. If they ask to create a task, say 'I will add that to the board'. If they ask for advice, give it briefly. Keep responses under 20 words." }
          ]
        }
      });
      return response.text || "I didn't catch that.";
    } catch (e) {
      console.error('Voice AI Failed', e);
      return "Systems are offline temporarily.";
    }
  }

  private mockMission(prompt: string) {
    return {
      title: `Mission: ${prompt}`,
      description: "A mysterious task has appeared! Complete it for glory.",
      points: 100,
      timerDuration: 15
    };
  }
}