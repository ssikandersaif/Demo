import { aiLanguageNames, type Language } from '@/lib/languages';
const getLanguageName = (code: Language) => aiLanguageNames[code];
import { readApiBody } from '@/lib/request-guard';
/**
 * POST /api/v1/chat
 *
 * General conversation endpoint for agricultural advice and queries.
 */

import { NextRequest } from 'next/server';
import { ChatRequestSchema, ChatResponseSchema } from '@/lib/api-schemas';
import { getGenerativeModel } from '@/lib/gemini-client';
import { handleValidationError, handleGeminiError, sendErrorResponse, sendSuccessResponse } from '@/lib/api-errors';
import { ZodError } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const body = await readApiBody(request, 16384);

    let validatedInput;
    try {
      validatedInput = ChatRequestSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return sendErrorResponse(handleValidationError(error));
      }
      throw error;
    }

    const systemPrompt = `You are an expert agricultural advisor for Indian farmers. You provide practical, helpful advice about farming, crops, pest management, weather patterns, government schemes, and agricultural best practices. Never recommend pesticide dosages, guaranteed treatments or claim confirmed outbreaks. Refer chemical treatment decisions to a local agricultural expert. Keep responses concise and actionable. Use simple language. Respond in ${getLanguageName(validatedInput.language)}.`;

    const model = getGenerativeModel();

    // Build prompt with system instruction included
    const fullPrompt = `${systemPrompt}\n\nUser question: ${validatedInput.prompt}`;

    const result = await model.generateContent(fullPrompt);

    const response = result.response.text();

    const validatedResponse = ChatResponseSchema.parse({
      success: true,
      response,
    });

    return sendSuccessResponse(validatedResponse);
  } catch (error) {
    console.error('[/api/v1/chat] provider failure:', error instanceof Error ? error.message : 'unknown error');
    if (error instanceof ZodError) {
      return sendErrorResponse(handleValidationError(error));
    }

    const apiError = handleGeminiError(error);
    return sendErrorResponse(apiError);
  }
}

