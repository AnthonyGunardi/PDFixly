
export interface OCRWord {
  text: string;
  bbox: {
    x0: number; // Left
    y0: number; // Top
    x1: number; // Right
    y1: number; // Bottom
  };
  confidence: number;
}

export interface OCRResult {
  text: string;
  words: OCRWord[];
}
