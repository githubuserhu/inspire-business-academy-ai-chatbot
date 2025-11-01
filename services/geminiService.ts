

import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import { AcademyData } from '../types';

// IMPORTANT: In a production application, the API key must be handled on a backend server
// and not exposed in the client-side code. This implementation assumes the `process.env.API_KEY`
// is securely provided in the build environment.
const API_KEY = process.env.API_KEY;

// FIX: Throw an error if the API key is missing to prevent the app from running in a misconfigured state.
if (!API_KEY) {
  throw new Error("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// FIX: Removed buildPrompt and integrated its logic directly into getBotResponse, following Gemini API best practices.
// The system persona and instructions are now correctly placed in the `systemInstruction` config property.
export const getBotResponse = async (
  message: string,
  academyData: AcademyData
): Promise<string> => {
  try {
    // FIX: Added explicit type for the API response.
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      // FIX: The user's query is the primary content.
      contents: message,
      config: {
        // FIX: Consolidated all system instructions and knowledge base into this property for clarity and better model adherence.
        systemInstruction: `You are THE INSPIRE BUSINESS ACADEMY AI Assistant. You help students by answering their queries about admissions, courses, schedules, and fees. You must answer in the same language as the user's message (e.g., if the user asks in Urdu, respond in Urdu).

Use the following academy data to answer accurately.
If the information is not found in the knowledge base, use your general reasoning to provide a helpful answer, but clearly state that the information is not from the official academy data.

Knowledge Base:
${JSON.stringify(academyData, null, 2)}`,
      }
    });
    // FIX: Directly access the `text` property for the response, as per Gemini API guidelines.
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Sorry, I encountered an error. Please try again later.";
  }
};

export const getBotResponseFromAudio = async (
  audio: { data: string; mimeType: string },
  academyData: AcademyData
): Promise<string> => {
  try {
    const audioPart = {
      inlineData: {
        data: audio.data,
        mimeType: audio.mimeType,
      },
    };

    const textPart = {
      text: "The user has provided an audio query. Please process it and provide a helpful response.",
    };

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: { parts: [audioPart, textPart] },
      config: {
        systemInstruction: `You are THE INSPIRE BUSINESS ACADEMY AI Assistant. You help students by answering their queries about admissions, courses, schedules, and fees. You must answer in the same language as the user's message (e.g., if the user asks in Urdu, respond in Urdu).

Use the following academy data to answer accurately.
If the information is not found in the knowledge base, use your general reasoning to provide a helpful answer, but clearly state that the information is not from the official academy data.

Knowledge Base:
${JSON.stringify(academyData, null, 2)}`,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API with audio:", error);
    return "Sorry, I had trouble understanding the audio. Please try again.";
  }
};

export const getTextToSpeechAudio = async (text: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              // A natural, clear female voice as requested.
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data received from TTS API.");
    }
    return base64Audio;
  } catch (error) {
    console.error("Error calling Gemini TTS API:", error);
    throw error;
  }
};