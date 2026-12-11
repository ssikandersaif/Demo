/**
 * Gemini API Client Singleton
 *
 * Provides centralized access to the Google Generative AI API.
 * Server-side only. API key stored in environment variables.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

let genaiInstance: GoogleGenerativeAI | null = null;

function initializeGenai() {
  if (genaiInstance) return genaiInstance;

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_GENERATIVE_AI_API_KEY environment variable is not set');
  }

  genaiInstance = new GoogleGenerativeAI(apiKey);
  return genaiInstance;
}

/**
 * Get the Generative AI client instance
 *
 * Uses a default model for text generation tasks.
 * Models can be overridden per request if needed.
 */
export function getGeminiClient() {
  return initializeGenai();
}

/**
 * Get a generative model instance
 *
 * @param modelName - The model to use (default: gemini-2.0-flash)
 * @returns GenerativeModel instance
 */
export function getGenerativeModel(modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite') {
  const genai = initializeGenai();
  return genai.getGenerativeModel({ model: modelName }, { timeout: 30000 });
}

/**
 * Models available for different tasks
 */
export const MODELS = {
  // General purpose - balanced speed and quality
  GENERAL: 'gemini-3.5-flash-lite',

  // Vision tasks - image analysis
  VISION: 'gemini-3.5-flash-lite',

  // Legacy models (available but not recommended for new projects)
  LEGACY_FAST: 'gemini-3.5-flash-lite',
  LEGACY_STANDARD: 'gemini-1.5-pro',
} as const;

export type ModelName = typeof MODELS[keyof typeof MODELS];

