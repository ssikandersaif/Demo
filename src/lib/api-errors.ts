/**
 * API Error Handling Utilities
 *
 * Provides consistent error responses across all API endpoints.
 * Never exposes sensitive information or raw provider errors to clients.
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class APIError extends Error {
  constructor(
    public statusCode: number,
    public clientMessage: string,
    public logMessage?: string
  ) {
    super(clientMessage);
    this.name = 'APIError';
  }
}

/**
 * Handle validation errors (Zod)
 */
export function handleValidationError(error: ZodError) {
  const issues = error.errors.map((err) => ({
    path: err.path.join('.'),
    message: err.message,
  }));

  return new APIError(
    400,
    'Invalid request format',
    `Validation failed: ${JSON.stringify(issues)}`
  );
}

/**
 * Handle API errors from Gemini
 */
export function handleGeminiError(error: unknown) {
  if (error instanceof APIError) return error;
  if (error instanceof SyntaxError) return new APIError(400, 'Invalid JSON request');
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    // Rate limiting
    if (message.includes('quota') || message.includes('429')) {
      return new APIError(429, 'Service temporarily unavailable. Please try again later.');
    }

    // Authentication
    if (message.includes('unauthenticated') || message.includes('401')) {
      return new APIError(500, 'Service configuration error');
    }

    // Timeout
    if (message.includes('timeout') || message.includes('deadline')) {
      return new APIError(504, 'Request timeout. Please try again.');
    }

    // Generic error (don't expose provider details)
    return new APIError(502, 'AI service unavailable. Please try again.');
  }

  return new APIError(500, 'Unknown error occurred');
}

/**
 * Send error response
 */
export function sendErrorResponse(error: APIError) {
  // Log the full error server-side
  // Do not log provider bodies, farmer inputs, or credentials.

  // Send sanitized error to client
  return NextResponse.json(
    {
      success: false,
      error: error.clientMessage,
      timestamp: new Date().toISOString(),
    },
    { status: error.statusCode }
  );
}

/**
 * Send success response
 */
export function sendSuccessResponse(data: Record<string, unknown>, statusCode = 200) {
  return NextResponse.json(
    {
      success: true,
      ...data,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode }
  );
}
