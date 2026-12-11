/**
 * POST /api/v1/triage
 *
 * Disease and pest identification from crop images.
 * Uses Gemini's vision capabilities to analyze crop photos.
 */

import { NextRequest, NextResponse } from 'next/server';
import { TriageRequestSchema, TriageResponseSchema } from '@/lib/api-schemas';
import { getGenerativeModel } from '@/lib/gemini-client';
import { prepareImageForGemini } from '@/lib/media-validation';
import { APIError, handleValidationError, handleGeminiError, sendErrorResponse, sendSuccessResponse } from '@/lib/api-errors';
import { ZodError } from 'zod';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate request
    let validatedInput;
    try {
      validatedInput = TriageRequestSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return sendErrorResponse(handleValidationError(error));
      }
      throw error;
    }

    // Prepare image for Gemini
    let imageData;
    try {
      imageData = prepareImageForGemini(validatedInput.photoDataUri);
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Invalid image');
      return sendErrorResponse(new APIError(400, err.message));
    }

    // Build the prompt
    const contextParts: string[] = [];
    if (validatedInput.cropName) contextParts.push(`Crop: ${validatedInput.cropName}`);
    if (validatedInput.symptoms) contextParts.push(`Symptoms: ${validatedInput.symptoms}`);
    if (validatedInput.symptomsStarted) contextParts.push(`Started: ${validatedInput.symptomsStarted}`);
    if (validatedInput.nearbyPlantsAffected) contextParts.push('Nearby plants affected: Yes');
    if (validatedInput.district) contextParts.push(`Location: ${validatedInput.district}`);

    const contextString = contextParts.length > 0 ? `\n\nAdditional Context:\n${contextParts.join('\n')}` : '';

    const prompt = `You are an expert agronomist specializing in crop health and disease identification for Indian farmers.

Analyze the provided crop image and identify potential diseases, pests, or other problems affecting the plant.

For each potential issue identified:
1. Provide a brief name of the issue (disease, pest, or condition)
2. Explain what it is and why it occurs
3. List 2-3 practical organic solutions with specific application instructions
4. List 2-3 practical chemical solutions with specific product names, dosages, and application methods
5. Indicate if you're uncertain about the diagnosis
6. Recommend urgency level: "monitor" (watch closely), "advise_soon" (get expert advice within days), or "urgent" (get expert advice immediately)

Response Language: ${validatedInput.language === 'en' ? 'English' : getLanguageName(validatedInput.language)}

${contextString}

Respond ONLY with valid JSON in this exact format:
{
  "possibleIssues": [
    {
      "issue": "Issue name",
      "recommendation": "What it is and why it occurs",
      "organic_solutions": [
        {"name": "Solution name", "instructions": "How to apply"}
      ],
      "chemical_solutions": [
        {"name": "Product name (chemical)", "instructions": "Dosage and application"}
      ],
      "uncertainty": false,
      "urgency": "monitor|advise_soon|urgent"
    }
  ]
}

If you cannot identify clear issues, return an empty possibleIssues array.`;

    // Call Gemini
    const model = getGenerativeModel('gemini-2.0-flash-vision');
    const result = await model.generateContent([
      {
        inlineData: imageData.inlineData,
      },
      {
        text: prompt,
      },
    ]);

    const responseText = result.response.text();

    // Parse and validate response
    let parsedResponse;
    try {
      // Extract JSON from response (in case there's extra text)
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      parsedResponse = JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('[/api/v1/triage] Failed to parse Gemini response:', responseText);
      return sendErrorResponse(new APIError(500, 'Failed to process image. Please try with a clearer photo.', `JSON parse error: ${error instanceof Error ? error.message : 'Unknown'}`));
    }

    // Validate response schema
    const validatedResponse = TriageResponseSchema.parse({
      success: true,
      possibleIssues: parsedResponse.possibleIssues || [],
    });

    return sendSuccessResponse(validatedResponse);
  } catch (error) {
    console.error('[/api/v1/triage] Error:', error);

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
