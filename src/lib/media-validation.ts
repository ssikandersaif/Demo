/**
 * Media Validation and Processing Utilities
 *
 * Handles validation and preprocessing of images and audio before sending to Gemini.
 */
import sharp from 'sharp';

export async function validateDecodedImage(base64: string) {
  try {
    const image = sharp(Buffer.from(base64, 'base64'), { limitInputPixels: 24000000, failOn: 'warning' });
    const metadata = await image.metadata();
    if (!metadata.width || !metadata.height || (metadata.pages || 1) > 1) throw new Error('Unsupported image');
    await image.resize({ width: 1, height: 1, fit: 'inside' }).raw().toBuffer();
  } catch { throw new Error('Image is damaged, animated or too large. Choose another photo.'); }
}

/**
 * Validate and extract image data from data URI
 *
 * @param dataUri - Data URI string (data:image/jpeg;base64,...)
 * @returns Object with mimeType and base64 data
 * @throws Error if invalid format
 */
export function parseImageDataUri(dataUri: string) {
  const match = dataUri.match(/^data:([a-z]+\/[a-z0-9+.-]+);base64,(.+)$/i);
  if (!match) {
    throw new Error('Invalid image data URI format');
  }

  const [, mimeType, base64Data] = match;

  // Validate MIME type
  const validImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!validImageTypes.includes(mimeType)) {
    throw new Error(`Unsupported image type: ${mimeType}`);
  }

  // Rough size check: base64 is ~1.33x larger than binary
  const estimatedSize = (base64Data.length * 3) / 4;
  if (estimatedSize > 4 * 1024 * 1024) {
    // 20MB limit
    throw new Error('Image exceeds maximum size (4MB)');
  }

  return {
    mimeType,
    base64Data,
    estimatedSize,
  };
}

/**
 * Validate and extract audio data from data URI
 *
 * @param dataUri - Data URI string (data:audio/webm;base64,...)
 * @returns Object with mimeType and base64 data
 * @throws Error if invalid format
 */
export function parseAudioDataUri(dataUri: string) {
  const match = dataUri.match(/^data:([a-z]+\/[a-z0-9+.-]+)(?:;codecs=[a-z0-9.,-]+)?;base64,(.+)$/i);
  if (!match) {
    throw new Error('Invalid audio data URI format');
  }

  const [, mimeType, base64Data] = match;

  // Validate MIME type
  const validAudioTypes = ['audio/webm', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/flac'];
  if (!validAudioTypes.includes(mimeType)) {
    throw new Error(`Unsupported audio type: ${mimeType}`);
  }

  // Rough size check
  const estimatedSize = (base64Data.length * 3) / 4;
  if (estimatedSize > 4 * 1024 * 1024) {
    // 25MB limit for audio
    throw new Error('Audio exceeds maximum size (4MB)');
  }

  return {
    mimeType,
    base64Data,
    estimatedSize,
  };
}

/**
 * Validate image dimensions and format
 *
 * Note: This is a basic check. Full validation would require decoding the image.
 */
export function validateImageContent(base64Data: string): boolean {
  // Basic validation: check if base64 looks valid
  if (!/^[A-Za-z0-9+/]+=*$/.test(base64Data)) {
    throw new Error('Invalid base64 encoding');
  }

  // For production, consider adding:
  // - Image dimension checks
  // - File signature verification (magic bytes)
  // - Content-aware validation

  return true;
}

/**
 * Validate audio format
 */
export function validateAudioContent(base64Data: string): boolean {
  if (!/^[A-Za-z0-9+/]+=*$/.test(base64Data)) {
    throw new Error('Invalid base64 encoding');
  }

  return true;
}

/**
 * Convert base64 to Gemini-compatible format
 *
 * Gemini API expects base64 data without the data URI prefix
 */
export function prepareImageForGemini(dataUri: string) {
  const { mimeType, base64Data } = parseImageDataUri(dataUri);
  validateImageContent(base64Data);
  const bytes = Buffer.from(base64Data, 'base64');
  const valid = mimeType === 'image/jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    : mimeType === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    : mimeType === 'image/webp' ? bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
    : bytes.toString('ascii', 0, 3) === 'GIF';
  if (!valid || bytes.length < 32) throw new Error('Invalid image content');

  return {
    inlineData: {
      mimeType,
      data: base64Data,
    },
  };
}

/**
 * Prepare audio for Gemini transcription
 */
export function prepareAudioForGemini(dataUri: string) {
  const { mimeType, base64Data } = parseAudioDataUri(dataUri);
  validateAudioContent(base64Data);
  const bytes = Buffer.from(base64Data, 'base64');
  const signature = bytes.toString('ascii', 0, 4);
  const valid = mimeType === 'audio/webm' ? bytes.subarray(0, 4).equals(Buffer.from([26,69,223,163]))
    : mimeType === 'audio/wav' ? signature === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE'
    : mimeType === 'audio/ogg' ? signature === 'OggS'
    : mimeType === 'audio/flac' ? signature === 'fLaC'
    : signature.startsWith('ID3') || (bytes[0] === 255 && (bytes[1] & 224) === 224);
  if (!valid || bytes.length < 32) throw new Error('Invalid audio content');

  return {
    inlineData: {
      mimeType,
      data: base64Data,
    },
  };
}
