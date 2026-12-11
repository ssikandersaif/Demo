/**
 * POST /api/v1/transcribe
 *
 * Speech-to-text transcription using Gemini's audio capabilities.
 */

import { NextRequest, NextResponse } from 'next/server';
import { TranscribeRequestSchema, TranscribeResponseSchema } from '@/lib/api-schemas';
import { getGenerativeModel } from '@/lib/gemini-client';
import { prepareAudioForGemini } from '@/lib/media-validation';
import { APIError, handleValidationError, handleGeminiError, sendErrorResponse, sendSuccessResponse } from '@/lib/api-errors';
import { ZodError } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request
    let validatedInput;
    try {
      validatedInput = TranscribeRequestSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return sendErrorResponse(handleValidationError(error));
      }
      throw error;
    }

    // Prepare audio for Gemini
    let audioData;
    try {
      audioData = prepareAudioForGemini(validatedInput.audio);
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Invalid audio');
      return sendErrorResponse(new APIError(400, err.message));
    }

    // Call Gemini with audio
    const model = getGenerativeModel('gemini-3.8-flash');
    const result = await model.generateContent([
      {
        inlineData: audioData.inlineData,
      },
      {
        text: 'Transcribe this audio. Return ONLY the transcribed text, nothing else.',
      },
    ]);

    const transcribedText = result.response.text().trim();

    // Validate response
    const validatedResponse = TranscribeResponseSchema.parse({
      success: true,
      text: transcribedText,
      language: validatedInput.language,
    });

    return sendSuccessResponse(validatedResponse);
  } catch (error) {
    console.error('[/api/v1/transcribe] Error:', error);

    if (error instanceof ZodError) {
      return sendErrorResponse(handleValidationError(error));
    }

    const apiError = handleGeminiError(error);
    return sendErrorResponse(apiError);
  }
}
