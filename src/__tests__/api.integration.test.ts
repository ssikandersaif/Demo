import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { languageCodes } from '@/lib/languages';
import { ChatRequestSchema } from '@/lib/api-schemas';
import { prepareImageForGemini, prepareAudioForGemini } from '@/lib/media-validation';
import { regions, states, schemesForRegion } from '@/lib/schemes';
const generateContent = vi.hoisted(() => vi.fn());
vi.mock('@/lib/gemini-client', () => ({ getGenerativeModel: () => ({ generateContent }) }));
import { POST as chat } from '@/app/api/v1/chat/route';
import { POST as triage } from '@/app/api/v1/triage/route';
import { POST as transcribe } from '@/app/api/v1/transcribe/route';
function request(body: unknown) {
  return new NextRequest('http://localhost/api/v1/test', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
}
beforeEach(() => { generateContent.mockReset(); });
describe('API contracts with mocked provider (no live credentials)', () => {
  it.each(languageCodes)('accepts %s and passes the requested language to the model', async language => {
    generateContent.mockResolvedValue({ response: { text: () => 'Test answer' } });
    const response = await chat(request({ prompt: 'Help with rice', language }));
    expect(response.status).toBe(200);
    expect((await response.json()).response).toBe('Test answer');
    const { aiLanguageNames } = await import('@/lib/languages');
    expect(generateContent.mock.calls[0][0]).toContain(aiLanguageNames[language]);
  });
  it('rejects invalid language and oversized text', () => {
    expect(ChatRequestSchema.safeParse({ prompt: 'Hello', language: 'invalid' }).success).toBe(false);
    expect(ChatRequestSchema.safeParse({ prompt: 'x'.repeat(8001) }).success).toBe(false);
  });
  it('rejects invalid image content without calling provider', async () => {
    const response = await triage(request({ photoDataUri: 'data:image/jpeg;base64,aGVsbG8=' }));
    expect(response.status).toBe(400);
    expect(generateContent).not.toHaveBeenCalled();
  });
  it('rejects malformed JSON', async () => {
    const response = await chat(new NextRequest('http://localhost/api/v1/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' }));
    expect(response.status).toBe(400);
  });
  it('does not expose provider secrets', async () => {
    generateContent.mockRejectedValue(new Error('secret-key=DO_NOT_EXPOSE stack provider details'));
    const response = await chat(request({ prompt: 'Help' }));
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain('DO_NOT_EXPOSE');
  });
  it('handles provider timeout', async () => {
    generateContent.mockRejectedValue(new Error('timeout'));
    expect((await chat(request({ prompt: 'Help' }))).status).toBe(504);
  });
  it('rejects invalid audio without calling provider', async () => {
    expect((await transcribe(request({ audio: 'data:audio/webm;base64,aGVsbG8=' }))).status).toBe(400);
    expect(generateContent).not.toHaveBeenCalled();
  });
  it('rejects forged MIME types', () => {
    expect(() => prepareImageForGemini('data:image/png;base64,' + Buffer.from('not a photograph').toString('base64'))).toThrow();
    expect(() => prepareAudioForGemini('data:audio/wav;base64,' + Buffer.from('not a recording').toString('base64'))).toThrow();
  });
});
describe('scheme inventory', () => {
  it('has 28 states and eight union territories', () => {
    expect(states).toHaveLength(28); expect(regions).toHaveLength(36);
  });
  it.each(regions)('offers five sourced national programmes for %s', region => {
    const schemes = schemesForRegion(region);
    expect(schemes).toHaveLength(5);
    expect(new Set(schemes.map(scheme => scheme.id)).size).toBe(5);
    for (const scheme of schemes) { expect(scheme.scope).toBe('national'); expect(scheme.source).toMatch(/^https:\/\//); }
  });
  it('does not invent programmes for invalid regions', () => expect(schemesForRegion('invalid')).toEqual([]));
});
