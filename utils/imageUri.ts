/**
 * Builds a data URI with the correct mime type for stored clothing images.
 * Images may be legacy JPEG, PNG (older cutouts) or compressed WebP (new
 * cutouts), all stored as raw base64 strings in Redux/backups.
 */
export const getImageDataUri = (base64Image: string): string => {
  if (!base64Image) return "";
  if (base64Image.startsWith("data:")) return base64Image;
  let mime = "image/jpeg";
  if (base64Image.startsWith("iVBOR")) {
    mime = "image/png";
  } else if (base64Image.startsWith("UklGR")) {
    mime = "image/webp";
  } else if (base64Image.startsWith("R0lGOD")) {
    mime = "image/gif";
  }
  return `data:${mime};base64,${base64Image}`;
};
