/**
 * Media Validation and Processing Utilities
 *
 * Handles validation and preprocessing of images and audio before sending to Gemini.
 */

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
  if (estimatedSize > 20 * 1024 * 1024) {
    // 20MB limit
    throw new Error('Image exceeds maximum size (20MB)');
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
  const match = dataUri.match(/^data:([a-z]+\/[a-z0-9+.-]+);base64,(.+)$/i);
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
  if (estimatedSize > 25 * 1024 * 1024) {
    // 25MB limit for audio
    throw new Error('Audio exceeds maximum size (25MB)');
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

  return {
    inlineData: {
      mimeType,
      data: base64Data,
    },
  };
}
