/**
 * Coordinate System Utilities
 * 
 * PDF Coordinates: Lower-left origin (usually), but PDF.js viewport handles the transformation to top-left origin.
 * We primarily deal with PDF.js Viewport coordinates (CSS Pixels at scale 1.0) vs Rendered Coordinates (CSS Pixels at current Scale).
 * 
 * Flow:
 * PDF Point (Raw) -> [PDF.js Viewport(scale)] -> CSS Pixel (Rendered)
 */

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Converts PDF point coordinates to rendered CSS pixel coordinates based on current scale.
 * Note: PDF.js viewport transformation handles the y-flip if strictly using their viewport.
 * If we manually map, we just need to multiply by scale.
 * 
 * @param pdfRect Rect in PDF coordinate space (Points)
 * @param scale Current zoom scale
 * @returns Rect in CSS pixels
 */
export const toScreenRect = (pdfRect: Rect, scale: number): Rect => {
  return {
    x: pdfRect.x * scale,
    y: pdfRect.y * scale,
    width: pdfRect.width * scale,
    height: pdfRect.height * scale,
  };
};

/**
 * Converts screen coordinates (MouseEvent) back to PDF point coordinates.
 * 
 * @param screenX x offset in the page container
 * @param screenY y offset in the page container
 * @param scale Current zoom scale
 * @returns Point in PDF space
 */
export const toPDFPoint = (screenX: number, screenY: number, scale: number) => {
  return {
    x: screenX / scale,
    y: screenY / scale,
  };
};
