/**
 * Health Check Endpoint
 *
 * GET /api/v1/health
 *
 * Returns the health status of the API and verifies that the Gemini API is configured.
 */

import { NextResponse } from 'next/server';
import { HealthResponseSchema } from '@/lib/api-schemas';

export async function GET() {
  try {
    // Check if Gemini API key is configured
    const geminiConfigured = !!process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    const health = {
      status: geminiConfigured ? ('healthy' as const) : ('degraded' as const),
      geminiConfigured,
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };

    // Validate response format
    const validated = HealthResponseSchema.parse(health);

    return NextResponse.json(validated, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[/api/v1/health] Error:', errorMessage);

    return NextResponse.json(
      {
        success: false,
        status: 'unhealthy' as const,
        geminiConfigured: false,
        error: 'Health check failed',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
