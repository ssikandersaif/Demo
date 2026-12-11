import { APIError } from './api-errors';

// Single-process protection. Multi-instance deployments need a shared gateway limit.
let windowStart = Date.now();
let requests = 0;
export async function readApiBody(request: Request, maxBytes = 6 * 1024 * 1024) {
  if (Date.now() - windowStart >= 60000) { windowStart = Date.now(); requests = 0; }
  if (++requests > 60) throw new APIError(429, 'Service busy. Please try again in a minute.');
  if (!request.headers.get('content-type')?.includes('application/json')) {
    throw new APIError(415, 'Send JSON content');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new APIError(400, 'Request body is required');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new APIError(413, 'Upload is too large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
}
