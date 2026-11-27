const MAX_WIDTH = 800;
const INITIAL_QUALITY = 0.72;
const MAX_BYTES = 250 * 1024; // Strictly under 250 KB

function estimateBase64Bytes(dataUrl) {
  const base64Part = dataUrl.split(',')[1] || '';
  const padding = (base64Part.match(/=+$/) || [''])[0].length;
  return Math.floor((base64Part.length * 3) / 4) - padding;
}

/**
 * Compresses an image File via HTML5 Canvas:
 * - max-width: 800px (maintaining aspect ratio)
 * - WebP (or JPEG fallback) starting at quality 0.72
 * - Iteratively reduces quality/dimensions if needed so output is strictly < 250 KB.
 */
export async function compressTransformationImage(file) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file.');
  }

  const img = await new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load the selected image.'));
    };
    image.src = objectUrl;
  });

  let targetWidth = Math.min(img.width, MAX_WIDTH);
  let targetHeight = Math.round((img.height / img.width) * targetWidth);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }

  const tryEncode = (w, h, mimeType, quality) => {
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL(mimeType, quality);
  };

  // Prefer WebP; fallback to JPEG if browser returns PNG for unsupported WebP
  let mimeType = 'image/webp';
  let testUrl = tryEncode(targetWidth, targetHeight, mimeType, INITIAL_QUALITY);
  if (!testUrl.startsWith('data:image/webp')) {
    mimeType = 'image/jpeg';
    testUrl = tryEncode(targetWidth, targetHeight, mimeType, INITIAL_QUALITY);
  }

  let bestUrl = testUrl;
  let bytes = estimateBase64Bytes(bestUrl);
  let quality = INITIAL_QUALITY;

  while (bytes >= MAX_BYTES && quality > 0.32) {
    quality = Number((quality - 0.08).toFixed(2));
    bestUrl = tryEncode(targetWidth, targetHeight, mimeType, quality);
    bytes = estimateBase64Bytes(bestUrl);
  }

  // If still >= 250 KB (e.g. very noisy high-res photo), scale width down slightly
  while (bytes >= MAX_BYTES && targetWidth > 400) {
    targetWidth = Math.round(targetWidth * 0.8);
    targetHeight = Math.round((img.height / img.width) * targetWidth);
    bestUrl = tryEncode(targetWidth, targetHeight, mimeType, Math.max(quality, 0.5));
    bytes = estimateBase64Bytes(bestUrl);
  }

  if (bytes >= MAX_BYTES) {
    throw new Error('Image could not be compressed below 250 KB. Please choose a smaller image.');
  }

  return {
    dataUrl: bestUrl,
    sizeBytes: bytes,
    width: targetWidth,
    height: targetHeight,
  };
}
