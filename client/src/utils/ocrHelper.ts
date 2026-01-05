import type { OCRWord } from '../types/OCRTypes';

export interface SelectableRect {
  id: string;
  text: string;
  rect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  source: 'native' | 'ocr';
  confidence?: number;
}

/**
 * Converts OCR Service output (Words) into SelectableRects for the Overlay Layer.
 * 
 * @param words Raw words from OCRService
 * @param confidenceThreshold Minimum confidence to include (0-100)
 */
export const normalizeOCRData = (
  words: OCRWord[],
  confidenceThreshold: number = 60
): SelectableRect[] => {
  return words
    .filter(w => w.confidence >= confidenceThreshold)
    .map((w, index) => ({
      id: `ocr-${index}-${Date.now()}`,
      text: w.text,
      rect: {
        x: w.bbox.x0,
        y: w.bbox.y0,
        width: w.bbox.x1 - w.bbox.x0,
        height: w.bbox.y1 - w.bbox.y0
      },
      source: 'ocr',
      confidence: w.confidence
    }));
};
