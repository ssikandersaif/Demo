# Phase 2: Reliable AI Backend — Development Plan

**Status:** Pre-Implementation Planning  
**Objective:** Migrate from Genkit to direct Gemini API and create typed server-side API layer

---

## 1. Current Architecture Analysis

### 1.1 Genkit Flows (5 total)

**Client-side Direct Calls (Current):**
```
Client Component (scan-crop, voice-query, talk-to-ai, crop-doctor)
  ↓
  identifyDiseaseOrPest() / getCropAdvice() / etc.
  ↓
  Genkit Flow (src/ai/flows/*.ts)
  ↓
  Google AI Model
```

**Current Flows:**
1. `identifyDiseaseOrPest()` — Image disease/pest identification
2. `getCropAdvice()` — Farming advice based on question + context
3. `generalChat()` — General conversation
4. `speechToText()` — Audio transcription
5. `textToSpeech()` — Text-to-speech synthesis

### 1.2 Consumers (All Client-Side)

- `src/app/(main)/scan-crop/page.tsx` — Uses `identifyDiseaseOrPest`
- `src/app/(main)/crop-doctor/page.tsx` — Uses `getCropAdvice`
- `src/app/(main)/voice-query/page.tsx` — Uses `speechToText`, `getCropAdvice`, `textToSpeech`
- `src/app/(main)/talk-to-ai/page.tsx` — Uses `generalChat`

---

## 2. Proposed Architecture

### 2.1 New Server-Side API Layer

```
Client Component
  ↓
POST /api/v1/triage (image + context)
POST /api/v1/transcribe (audio)
POST /api/v1/chat (text)
GET /api/v1/health
GET /api/v1/officers
  ↓
API Route Handler (app/api/v1/[endpoint].ts)
  ↓
Gemini API (@google/genai SDK)
  ↓
LLM Response
```

### 2.2 Benefits

✅ Server-side API key protection  
✅ Request/response validation and typing  
✅ Rate limiting and retry logic  
✅ Image/audio server-side validation  
✅ Request size limits enforced  
✅ Reusable for future mobile clients  
✅ Error handling standardized  
✅ No raw provider errors exposed to client  

---

## 3. Implementation Phases

### Phase 2A: Infrastructure (This Task)

**What to Create:**
1. Install `@google/generative-ai` SDK
2. Create `src/lib/gemini-client.ts` — Singleton Gemini instance
3. Create `src/lib/api-schemas.ts` — Zod schemas for request/response validation
4. Create `src/app/api/v1/health.ts` — Health check endpoint
5. Document API contracts

**What to Preserve:**
- All existing Genkit flows (unused but keep for reference during migration)
- All client components unchanged
- All UI functionality

### Phase 2B: API Endpoints (Next Task)

**Endpoints to Create:**
1. `POST /api/v1/triage` — Disease identification (replaces `identifyDiseaseOrPest`)
2. `POST /api/v1/transcribe` — Speech-to-text (replaces `speechToText`)
3. `POST /api/v1/chat` — General chat (replaces `generalChat`)
4. `GET /api/v1/officers` — Officer directory (replaces mock data)

Each endpoint will:
- Validate inputs with Zod
- Call Gemini API directly
- Validate outputs
- Handle errors gracefully
- Return typed responses

### Phase 2C: Client Migration (Future Task)

**Update Client Components to Use API:**
1. `scan-crop/page.tsx` → Call `POST /api/v1/triage`
2. `voice-query/page.tsx` → Call `POST /api/v1/transcribe` → `POST /api/v1/chat`
3. `talk-to-ai/page.tsx` → Call `POST /api/v1/chat`
4. `crop-doctor/page.tsx` → Call `POST /api/v1/triage` variant

**Update Existing AI Flows:**
- Keep `textToSpeech()` (no server-side change needed, uses Genkit)
- Remove dependency on Genkit for other flows

### Phase 2D: Validation & Testing (Future Task)

**Manual Testing:**
- Test with real crop images
- Test with real audio
- Test error scenarios
- Test rate limiting
- Test size limits

---

## 4. API Contracts (Draft)

### 4.1 POST /api/v1/triage

**Request:**
```typescript
{
  photoDataUri: string;        // data:image/jpeg;base64,...
  language: string;            // "en", "hi", "ml", etc.
  cropName?: string;
  symptoms?: string;
  symptomsStarted?: string;
  nearbyPlantsAffected?: boolean;
  district?: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  possibleIssues: Array<{
    issue: string;
    recommendation: string;
    organic_solutions: Array<{ name: string; instructions: string }>;
    chemical_solutions: Array<{ name: string; instructions: string }>;
    uncertainty?: boolean;
    urgency: "monitor" | "advise_soon" | "urgent";
  }>;
  error?: string;
}
```

### 4.2 POST /api/v1/transcribe

**Request:**
```typescript
{
  audio: string;  // data:audio/webm;base64,...
  language?: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  text: string;
  error?: string;
}
```

### 4.3 POST /api/v1/chat

**Request:**
```typescript
{
  prompt: string;
  language: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  response: string;
  error?: string;
}
```

### 4.4 GET /api/v1/health

**Response:**
```typescript
{
  status: "healthy" | "degraded" | "unhealthy";
  geminiConfigured: boolean;
  timestamp: string;
}
```

---

## 5. Installation & Setup

**New Dependencies:**
```bash
npm install @google/generative-ai
```

**Environment Variables Needed:**
```env
# Google AI API key (server-side only)
GOOGLE_GENERATIVE_AI_API_KEY=
```

---

## 6. File Structure After Phase 2A

```
src/
  app/
    api/
      v1/
        health.ts          [NEW]
        triage.ts          [WILL CREATE Phase 2B]
        transcribe.ts      [WILL CREATE Phase 2B]
        chat.ts            [WILL CREATE Phase 2B]
  lib/
    gemini-client.ts       [NEW]
    api-schemas.ts         [NEW]
    api-types.ts           [NEW]
  ai/
    flows/                 [KEEP - will be unused]
      *.ts
```

---

## 7. Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| Breaking existing features | Keep Genkit flows; migrate incrementally |
| API key exposure | Use server-side env vars only |
| Invalid responses from Gemini | Validate all responses with Zod |
| Oversized uploads | Enforce limits in middleware |
| Provider timeouts | Implement bounded retries + timeouts |
| Duplicate submissions | Add idempotency keys (Phase 3) |

---

## 8. Success Criteria for Phase 2

✅ `@google/generative-ai` installed  
✅ Gemini client singleton created and tested  
✅ Zod schemas defined for all API contracts  
✅ `/api/v1/health` endpoint working  
✅ All endpoints accept requests and validate inputs  
✅ All endpoints call Gemini and validate responses  
✅ Error handling implemented for all endpoints  
✅ No sensitive information logged to client  
✅ API documentation completed  
✅ All existing features still functional  

---

## 9. Next Steps

**Phase 2A (This Session):**
1. Install `@google/generative-ai`
2. Create Gemini client singleton
3. Create Zod API schemas
4. Create `/api/v1/health` endpoint
5. Test health check

**Phase 2B (Continuation):**
1. Create `/api/v1/triage` endpoint
2. Create `/api/v1/transcribe` endpoint
3. Create `/api/v1/chat` endpoint
4. Test all endpoints

**Phase 2C (Client Migration):**
1. Update scan-crop page to use API
2. Update voice-query page to use API
3. Update talk-to-ai page to use API
4. Update crop-doctor page to use API
5. Test all flows

---

**Ready to proceed with Phase 2A implementation.**
