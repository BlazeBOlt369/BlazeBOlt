/**
 * Compresses and resizes a File, Blob, or Image URL into a base64 JPEG data URL
 * suitable for fast Gemini Vision analysis.
 */
export async function fileToCompressedBase64(
  file: File | Blob,
  maxDimension = 1024,
  quality = 0.85
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not initialize image canvas context'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const base64 = dataUrl.split(',')[1];
        resolve({ dataUrl, base64, mimeType });
      };
      img.onerror = () => reject(new Error('Failed to decode selected image file'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function imageUrlToCompressedBase64(
  url: string
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to load sample image for scanning');
  }
  const blob = await response.blob();
  return fileToCompressedBase64(blob);
}
