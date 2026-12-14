/**
 * Applies responsive automatic Cloudinary format/quality delivery transformations
 * without mutating raw source constants. Skips GIFs and non-Cloudinary URLs.
 */
export function optimizeCloudinaryImage(url: string, maxWidth = 1280): string {
  if (!url || typeof url !== 'string') return url;
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(url)) return url;
  if (/\.gif(?:$|\?)/i.test(url)) return url;
  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const afterMarker = url.slice(idx + marker.length);
  // Skip if already transformed (starts with transform parameters rather than v<digits>/...)
  if (!/^v\d+\//i.test(afterMarker)) {
    return url;
  }

  const width = Math.max(120, Math.round(maxWidth));
  const transform = `f_auto,q_auto,w_${width},c_limit`;
  return `${url.slice(0, idx + marker.length)}${transform}/${afterMarker}`;
}
