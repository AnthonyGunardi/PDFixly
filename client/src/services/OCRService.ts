import { createWorker } from 'tesseract.js';
import type { OCRResult } from '../types/OCRTypes';

export class OCRService {
  private static worker: Tesseract.Worker | null = null;

  static async initialize() {
    if (!this.worker) {
      this.worker = await createWorker('eng');
    }
  }

  static async recognize(image: string | HTMLCanvasElement): Promise<OCRResult> {
    if (!this.worker) {
      await this.initialize();
    }

    // Safety check - if init failed
    if (!this.worker) throw new Error('OCR Worker failed to initialize');

    const result = await this.worker.recognize(image);


    const words = (result.data as any).words || [];

    return {
      text: result.data.text,
      words: words.map((w: any) => ({
        text: w.text,
        bbox: {
          x0: w.bbox.x0,
          y0: w.bbox.y0,
          x1: w.bbox.x1,
          y1: w.bbox.y1
        },
        confidence: w.confidence
      }))
    };
  }

  static async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}
