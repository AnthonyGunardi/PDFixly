import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { OverlayLayer } from '../Overlay/OverlayLayer';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addEdit, updateEdit, selectEdit, setOCRStatus, saveOCRData } from '../../features/editor/editorSlice';
import { OCRService } from '../../services/OCRService';
import { normalizeOCRData } from '../../utils/ocrHelper';

interface PDFPageProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  onDimensionsLoaded?: (height: number, width: number) => void;
}

export const PDFPage = ({ pdfDoc, pageNumber, scale, onDimensionsLoaded }: PDFPageProps) => {
  const dispatch = useAppDispatch();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [pageHeight, setPageHeight] = useState<number>(0);
  const [pageWidth, setPageWidth] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  // Intersection Observer to detect visibility
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '500px' } // Preload/Keep 500px buffer
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Render Page Content
  const [textItems, setTextItems] = useState<any[]>([]);

  // Render Page Content & Text
  useEffect(() => {
    const render = async () => {
      if (!isVisible || !canvasRef.current || !pdfDoc) return;
      if (isLoading) return;

      setIsLoading(true);
      try {
        const page = await pdfDoc.getPage(pageNumber);
        const viewport = page.getViewport({ scale });

        // Update state with dimensions
        setPageHeight(viewport.height);
        setPageWidth(viewport.width);
        if (onDimensionsLoaded) onDimensionsLoaded(viewport.height, viewport.width);

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        } as any;

        // Render PDF
        await page.render(renderContext).promise;

        // Extract Text and Map to Rects
        const textContent = await page.getTextContent();

        const rects = textContent.items.map((item: any) => {
          if (!item.transform) return null;

          const tx = item.transform[4];
          const ty = item.transform[5];
          const w = item.width;
          // item.height in pdf.js text content is often 0, use font size from transform (sx or sy)
          // transform is [scalex, skewy, skewx, scaley, tx, ty]
          const h = item.height || Math.sqrt(item.transform[0] * item.transform[0] + item.transform[1] * item.transform[1]);

          // PDF Rect [x, y, x+w, y+h]
          const pdfRect = [tx, ty, tx + w, ty + h];
          const viewRect = viewport.convertToViewportRectangle(pdfRect);

          const minX = Math.min(viewRect[0], viewRect[2]);
          const maxX = Math.max(viewRect[0], viewRect[2]);
          const minY = Math.min(viewRect[1], viewRect[3]);
          const maxY = Math.max(viewRect[1], viewRect[3]);

          return {
            rect: {
              x: minX,
              y: minY,
              width: maxX - minX,
              height: maxY - minY
            },
            text: item.str,
            originalItem: item
          };
        }).filter((item: any) => item !== null);

        setTextItems(rects);

      } catch (err) {
        console.error(`Error rendering page ${pageNumber}:`, err);
      } finally {
        setIsLoading(false);
      }
    };

    render();
  }, [isVisible, pdfDoc, pageNumber, scale]);

  // --- OCR Handling ---
  const { edits, selectedEditId, ocrRequest, ocrData } = useAppSelector((state) => state.editor);

  useEffect(() => {
    const performOCR = async () => {
      if (ocrRequest.status === 'pending' && ocrRequest.page === pageNumber) {
        if (!canvasRef.current) return;

        try {
          dispatch(setOCRStatus({ status: 'processing' }));

          // Get image data
          const imageData = canvasRef.current.toDataURL('image/png');

          // Run OCR
          const result = await OCRService.recognize(imageData);

          // Normalize
          const rects = normalizeOCRData(result.words);

          // Save to Redux (Use PDF coordinates? logic below suggests Viewport used for Overlay?)
          // Wait, textItems from PDF.js are generated using Viewport coordinates.
          // ocrHelper generates SelectableRect with { rect: {x,y,w,h} } from Tesseract words.
          // Tesseract runs on the Image Data (which is SCALED by PDF.js render options).
          // So the output bbox is in Viewport pixels (CSS pixels), basically same as PDF.js.
          // BUT if `scale` changes, we need to re-scale these if stored as "PDF Points".
          // Currently `textItems` in local state are Viewport Pixels.
          // Let's store OCR data as Viewport Pixels relative to a specific scale? 
          // NO, Persistence requires PDF Points (72DPI) to be scale-independent.

          // Convert OCR Viewport Rects -> PDF Rects (unscaled)
          const pdfRects = rects.map(r => ({
            ...r,
            rect: {
              x: r.rect.x / scale,
              y: r.rect.y / scale,
              width: r.rect.width / scale,
              height: r.rect.height / scale
            }
          }));

          dispatch(saveOCRData({ page: pageNumber, rects: pdfRects }));
          dispatch(setOCRStatus({ status: 'idle' }));
        } catch (err: any) {
          console.error('OCR Error:', err);
          dispatch(setOCRStatus({ status: 'error', error: err.message }));
        }
      }
    };
    performOCR();
  }, [ocrRequest, pageNumber, scale, dispatch]);

  const pageEdits = Object.values(edits).filter(edit => edit.page === pageNumber);

  // Merge Native PDF Text + OCR Text
  // OCR Text stored in Redux is "PDF Points", need to scale to Viewport for Overlay
  const pageOCRData = ocrData[pageNumber] || [];
  const scaledOCRItems = pageOCRData.map(item => ({
    ...item,
    // Re-scale for display
    rect: {
      x: item.rect.x * scale,
      y: item.rect.y * scale,
      width: item.rect.width * scale,
      height: item.rect.height * scale
    }
  }));

  const finalSelectableRects = [...textItems, ...scaledOCRItems];

  return (
    <div
      ref={containerRef}
      className="relative bg-white shadow-md mb-4 mx-auto"
      style={{
        minHeight: pageHeight || (scale * 800),
        width: pageWidth || 'fit-content'
      }}
    >
      <div className="absolute top-0 left-0 bg-black/50 text-white text-xs px-1 z-20">
        {pageNumber}
      </div>
      <canvas ref={canvasRef} className="block" />
      {pageWidth > 0 && (
        <OverlayLayer
          scale={scale}
          width={pageWidth}
          height={pageHeight}
          selectableRects={finalSelectableRects}
          edits={pageEdits}
          selectedEditId={selectedEditId}
          onEditClick={(id) => dispatch(selectEdit(id))}
          onEditUpdate={(id, changes) => dispatch(updateEdit({ id, changes }))}
          onTextClick={(item) => {
            const id = crypto.randomUUID();

            // Auto-detect color from Canvas
            let detectedColor = '#000000';
            if (canvasRef.current) {
              const ctx = canvasRef.current.getContext('2d');
              if (ctx) {
                const { x, y, width, height } = item.rect;
                // Scan center line for darkest pixel
                const cy = Math.floor(y + height / 2);
                const startX = Math.floor(x);
                const endX = Math.floor(x + width);

                let minLum = 255 * 3;

                // Sample every 2nd pixel to save time
                for (let cx = startX; cx < endX; cx += 2) {
                  const p = ctx.getImageData(cx, cy, 1, 1).data;
                  // Ignore transparent
                  if (p[3] < 50) continue;

                  const lum = p[0] + p[1] + p[2];
                  if (lum < minLum) {
                    minLum = lum;
                    detectedColor = "#" + ((1 << 24) + (p[0] << 16) + (p[1] << 8) + p[2]).toString(16).slice(1);
                  }
                }
              }
            }

            // Auto-detect Font Properties
            // Size: item.rect.height is in Viewport pixels. Convert to PDF points.
            const detectedSize = Math.round(item.rect.height / scale);

            // Bold/Italic: Heuristic from fontName
            // item.originalItem.fontName usually looks like "g_d0_f1" or "TimesNewRoman-Bold"
            const fontName = item.originalItem?.fontName || '';
            const isBold = fontName.toLowerCase().includes('bold');
            const isItalic = fontName.toLowerCase().includes('italic') || fontName.toLowerCase().includes('oblique');

            dispatch(addEdit({
              id,
              page: pageNumber,
              bbox: {
                x: item.rect.x / scale,
                y: item.rect.y / scale,
                width: item.rect.width / scale,
                height: item.rect.height / scale
              },
              originalText: item.text,
              newText: item.text,
              font: {
                family: 'Helvetica',
                size: detectedSize > 0 ? detectedSize : 12,
                color: detectedColor,
                weight: isBold ? 'bold' : 'normal',
                style: isItalic ? 'italic' : 'normal'
              },
              overflowMode: 'clip',
              source: 'pdf'
            }));
            dispatch(selectEdit(id));
          }}
        />
      )}
    </div>
  );
};
