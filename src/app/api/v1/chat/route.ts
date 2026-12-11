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
    const body = await request.json();

    let validatedInput;
    try {
      validatedInput = ChatRequestSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return sendErrorResponse(handleValidationError(error));
      }
      throw error;
    }

    const systemPrompt = `You are an expert agricultural advisor for Indian farmers. You provide practical, helpful advice about farming, crops, pest management, weather patterns, government schemes, and agricultural best practices. Keep responses concise and actionable. Use simple language. Respond in ${getLanguageName(validatedInput.language)}.`;

    const model = getGenerativeModel('gemini-2.0-flash');
    const result = await model.generateContent({
      contents: [
        {
          parts: [{ text: validatedInput.prompt }],
          role: 'user',
        },
      ],
      systemInstruction: systemPrompt,
    });

    const response = result.response.text();

    const validatedResponse = ChatResponseSchema.parse({
      success: true,
      response,
    });

    return sendSuccessResponse(validatedResponse);
  } catch (error) {
    console.error('[/api/v1/chat] Error:', error);

    if (error instanceof ZodError) {
      return sendErrorResponse(handleValidationError(error));
    }

    const apiError = handleGeminiError(error);
    return sendErrorResponse(apiError);
  }
}

function getLanguageName(code: string): string {
  const languages: Record<string, string> = {
    en: 'English',
    hi: 'Hindi',
    ml: 'Malayalam',
    ta: 'Tamil',
    te: 'Telugu',
    kn: 'Kannada',
    bn: 'Bengali',
    mr: 'Marathi',
    gu: 'Gujarati',
    pa: 'Punjabi',
  };
  return languages[code] || 'English';
}
