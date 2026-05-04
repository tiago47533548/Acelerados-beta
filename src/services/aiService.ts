import { GoogleGenAI } from "@google/genai";
import { DEFAULT_SYSTEM_PROMPT } from "../lib/constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface ActivityStep {
  numero: number;
  texto: string;
  apoyoVisual: string;
  palabraClave: string;
}

export interface GeneratedActivity {
  nombre: string;
  duracion: string;
  agrupamiento: string;
  objetivo: string;
  materiales: string[];
  preparacion: string;
  pasos: ActivityStep[];
  movimiento: string;
  señalAtencion: string;
  anticipacion: string;
  valoracion: string;
  componenteSocial: string;
  adaptacion: string;
  consejo: string;
  textoCompleto: string;
}

export interface GenerationResult {
  actividad1: GeneratedActivity;
  actividad2: GeneratedActivity;
}

export async function generateActivities(
  stimuli: string[],
  resources: string[],
  skill: string
): Promise<GenerationResult> {
  const userMessage = `
    Estímulo: ${stimuli.join(" + ")}
    Recursos disponibles: ${resources.join(", ")}
    Habilidad: ${skill}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      { parts: [{ text: DEFAULT_SYSTEM_PROMPT }] },
      { parts: [{ text: userMessage }] }
    ],
    config: {
      responseMimeType: "application/json"
    }
  });

  const text = response.text || "";
  
  try {
    return JSON.parse(text);
  } catch (e) {
    // If not direct JSON, try matching
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("La IA no devolvió un formato válido.");
    }
    return JSON.parse(jsonMatch[0]);
  }
}
