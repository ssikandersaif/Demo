import { languageCodes } from './languages';
/**
 * Zod Schemas for API Request/Response Validation
 *
 * Defines typed contracts for all API endpoints.
 * Used for runtime validation of inputs and outputs.
 */

import { z } from 'zod';

/**
 * Common schemas
 */
export const LanguageSchema = z.enum(languageCodes);
export type Language = z.infer<typeof LanguageSchema>;

const DataURISchema = z
  .string()
  .regex(/^data:[a-z]+\/[a-z0-9+.-]+(?:;codecs=[a-z0-9.,-]+)?;base64,[A-Za-z0-9+/]+=*$/, 'Invalid data URI format');

/**
 * POST /api/v1/triage - Disease/Pest Identification
 */
export const TriageRequestSchema = z.object({
  photoDataUri: DataURISchema.describe('Image as base64 data URI (data:image/jpeg;base64,...)'),
  language: LanguageSchema.default('en'),
  cropName: z.string().max(2000).optional().describe('Crop type (e.g., Tomato, Rice)'),
  symptoms: z.string().max(2000).optional().describe('Visible symptoms'),
  symptomsStarted: z.string().max(2000).optional().describe('When symptoms started'),
  nearbyPlantsAffected: z.boolean().optional().describe('Whether nearby plants are affected'),
  district: z.string().max(2000).optional().describe('District/location'),
});
export type TriageRequest = z.infer<typeof TriageRequestSchema>;

export const SolutionSchema = z.object({
  name: z.string(),
  instructions: z.string(),
});

export const DiseaseOrPestIssueSchema = z.object({
  issue: z.string(),
  recommendation: z.string(),
  organic_solutions: z.array(SolutionSchema),
  chemical_solutions: z.array(SolutionSchema),
  uncertainty: z.boolean().optional().default(false),
  urgency: z.enum(['monitor', 'advise_soon', 'urgent']).optional().default('advise_soon'),
  category: z.enum(['disease', 'pest', 'nutrient', 'environment', 'healthy', 'unclear', 'non_crop', 'insufficient_information']).default('unclear'),
});
export type DiseaseOrPestIssue = z.infer<typeof DiseaseOrPestIssueSchema>;

export const TriageResponseSchema = z.object({
  success: z.boolean(),
  possibleIssues: z.array(DiseaseOrPestIssueSchema).default([]),
  error: z.string().max(2000).optional(),
  timestamp: z.string().default(() => new Date().toISOString()),
});
export type TriageResponse = z.infer<typeof TriageResponseSchema>;

/**
 * POST /api/v1/transcribe - Speech-to-Text
 */
export const TranscribeRequestSchema = z.object({
  audio: DataURISchema.describe('Audio as base64 data URI (data:audio/webm;base64,...)'),
  language: LanguageSchema.optional().describe('Language of audio (optional hint)'),
});
export type TranscribeRequest = z.infer<typeof TranscribeRequestSchema>;

export const TranscribeResponseSchema = z.object({
  success: z.boolean(),
  text: z.string().default(''),
  language: LanguageSchema.optional(),
  confidence: z.number().min(0).max(1).optional().describe('Confidence score (0-1)'),
  error: z.string().max(2000).optional(),
  timestamp: z.string().default(() => new Date().toISOString()),
});
export type TranscribeResponse = z.infer<typeof TranscribeResponseSchema>;

/**
 * POST /api/v1/chat - General Chat
 */
export const ChatRequestSchema = z.object({
  prompt: z.string().trim().min(1, 'Prompt cannot be empty').max(8000),
  language: LanguageSchema.default('en'),
  context: z.string().max(2000).optional().describe('Additional context for the conversation'),
});
export type ChatRequest = z.infer<typeof ChatRequestSchema>;

export const ChatResponseSchema = z.object({
  success: z.boolean(),
  response: z.string().default(''),
  error: z.string().max(2000).optional(),
  timestamp: z.string().default(() => new Date().toISOString()),
});
export type ChatResponse = z.infer<typeof ChatResponseSchema>;

/**
 * GET /api/v1/health - Health Check
 */
export const HealthResponseSchema = z.object({
  status: z.enum(['healthy', 'degraded', 'unhealthy']),
  geminiConfigured: z.boolean(),
  providerVerified: z.literal(false).default(false),
  timestamp: z.string().default(() => new Date().toISOString()),
  version: z.string().max(2000).optional(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

/**
 * Error Response (Common)
 */
export const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  timestamp: z.string().default(() => new Date().toISOString()),
});
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
