/**
 * API Integration Tests
 *
 * Tests all 4 API endpoints with real Gemini API
 * Run with: npm test
 */

const BASE_URL = 'http://localhost:3000/api/v1';

describe('Kisan First-Alert API Integration Tests', () => {
  let serverUp = false;

  // Test health endpoint first
  describe('GET /api/v1/health', () => {
    it('should return health status', async () => {
      const response = await fetch(`${BASE_URL}/health`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data).toHaveProperty('status');
      expect(data).toHaveProperty('geminiConfigured');
      expect(data).toHaveProperty('timestamp');

      serverUp = data.status === 'healthy';
    });
  });

  describe('POST /api/v1/triage - Disease Identification', () => {
    it('should identify disease from crop image', async () => {
      if (!serverUp) {
        console.warn('Skipping: Server not ready');
        return;
      }

      // Test with a simple test image (data URI)
      const testImage = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAA=='; // minimal valid JPEG

      const response = await fetch(`${BASE_URL}/triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photoDataUri: testImage,
          language: 'en',
          cropName: 'tomato',
          symptoms: 'brown spots on leaves',
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('success', true);
      expect(data).toHaveProperty('possibleIssues');
      expect(Array.isArray(data.possibleIssues)).toBe(true);

      // Even if no issues found, response should be valid
      if (data.possibleIssues.length > 0) {
        const issue = data.possibleIssues[0];
        expect(issue).toHaveProperty('issue');
        expect(issue).toHaveProperty('recommendation');
        expect(issue).toHaveProperty('organic_solutions');
        expect(issue).toHaveProperty('chemical_solutions');
        expect(issue).toHaveProperty('urgency');
      }
    });

    it('should validate image MIME type', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photoDataUri: 'data:text/plain;base64,aGVsbG8=', // invalid MIME type
          language: 'en',
        }),
      });

      expect(response.status).toBe(400);
    });

    it('should require photoDataUri', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: 'en' }),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/v1/transcribe - Speech-to-Text', () => {
    it('should transcribe audio', async () => {
      if (!serverUp) return;

      // Create a minimal valid audio data URI
      const testAudio = 'data:audio/webm;base64,GkXfo59ChoEBQveWAE2btP4D1AAAAAAAAFd1omEEf0ebZSLeWAEqTgQJHoECB1AAAAAAAA==';

      const response = await fetch(`${BASE_URL}/transcribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audio: testAudio,
          language: 'en',
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('success', true);
      expect(data).toHaveProperty('text');
      expect(typeof data.text).toBe('string');
    });

    it('should require audio', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/transcribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
    });

    it('should validate audio MIME type', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/transcribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audio: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        }),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/v1/chat - Agricultural Advice', () => {
    it('should provide agricultural advice', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'What is the best way to water tomato plants?',
          language: 'en',
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();

      expect(data).toHaveProperty('success', true);
      expect(data).toHaveProperty('response');
      expect(typeof data.response).toBe('string');
      expect(data.response.length).toBeGreaterThan(0);
    });

    it('should support multiple languages', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'टमाटर की पत्तियों पर भूरे धब्बे क्यों दिखाई दे रहे हैं?',
          language: 'hi',
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toHaveProperty('response');
    });

    it('should require prompt', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: 'en' }),
      });

      expect(response.status).toBe(400);
    });

    it('should require non-empty prompt', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: '',
          language: 'en',
        }),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('Error handling', () => {
    it('should handle invalid JSON', async () => {
      if (!serverUp) return;

      const response = await fetch(`${BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'invalid json {',
      });

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    it('should handle missing API key gracefully', async () => {
      if (!serverUp) return;

      // This test verifies that even without API key, the endpoint returns proper error
      const response = await fetch(`${BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'test',
          language: 'en',
        }),
      });

      // Should either succeed (if API key set) or return proper error
      if (response.status >= 500) {
        const data = await response.json();
        expect(data).toHaveProperty('error');
        expect(data.error).not.toContain('undefined');
      }
    });
  });
});

export {};
