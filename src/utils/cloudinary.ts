/**
 * Applies responsive automatic Cloudinary format/quality delivery transformations
 * without mutating raw source constants. Skips non-Cloudinary URLs.
 */
export function optimizeCloudinaryImage(url: string, maxWidth = 1280): string {
  if (!url || typeof url !== 'string') return url;
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(url)) return url;
  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const afterMarker = url.slice(idx + marker.length);
  // Skip if already transformed (starts with transform parameters rather than v<digits>/...)
  if (!/^v\d+\//i.test(afterMarker)) {
    return url;
  }

  const width = Math.max(80, Math.round(maxWidth));
  const transform = `f_auto,q_auto,w_${width},c_limit`;
  return `${url.slice(0, idx + marker.length)}${transform}/${afterMarker}`;
}

/**
 * Builds a responsive `srcSet` string for Cloudinary URLs so browsers download
 * only the pixel width required for the current viewport and DPR.
 */
export function buildCloudinarySrcSet(url: string, widths: readonly number[]): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(url)) return undefined;
  return widths
    .map((w) => `${optimizeCloudinaryImage(url, w)} ${Math.round(w)}w`)
    .join(', ');
}
