import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setNumPages, setScale } from '../../features/document/documentSlice';
import { initPDFWorker } from '../../utils/pdf';
import { PDFPage } from './PDFPage';
import { usePinch } from '@use-gesture/react';

// Initialize worker
initPDFWorker();

export const PDFViewer = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { file, scale, numPages } = useAppSelector((state) => state.document);
  const dispatch = useAppDispatch();
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(false);
  const [gestureScale, setGestureScale] = useState(1);

  // Gesture handling
  usePinch(
    ({ offset: [s], last }) => {
      if (last) {
        dispatch(setScale(s));
        setGestureScale(1);
      } else {
        setGestureScale(s / scale);
      }
    },
    {
      target: containerRef,
      scale: { from: () => [scale, 0], min: 0.5, max: 5 }
    }
  );

  // Load Document
  useEffect(() => {
    const loadDoc = async () => {
      if (!file) return;
      try {
        setLoading(true);
        const loadingTask = pdfjsLib.getDocument(file);
        const doc = await loadingTask.promise;
        setPdfDoc(doc);
        dispatch(setNumPages(doc.numPages));

        // Auto-fit on mobile
        if (window.innerWidth < 768) {
          const page = await doc.getPage(1);
          const viewport = page.getViewport({ scale: 1.0 });
          // Fit width with some margin (32px for p-4 * 2)
          const fitScale = (window.innerWidth - 32) / viewport.width;
          if (fitScale < 1) {
            dispatch(setScale(fitScale));
          }
        }

      } catch (error) {
        console.error('Error loading PDF:', error);
      } finally {
        setLoading(false);
      }
    };
    loadDoc();
  }, [file, dispatch]);

  if (!file) {
    return <div className="p-10 text-center text-gray-500">No PDF loaded</div>;
  }

  return (
    <div ref={containerRef} className="w-full h-full overflow-auto bg-gray-200 p-4 md:p-8 pb-48 md:pb-8 flex flex-col items-center touch-none">
      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/50 z-50">
          <div className="bg-white p-4 rounded shadow">Loading Document...</div>
        </div>
      )}

      {/* Transform Wrapper for Smooth Zoom */}
      <div
        ref={contentRef}
        style={{
          transform: `scale(${gestureScale})`,
          transformOrigin: 'top center',
          transition: gestureScale === 1 ? 'none' : 'transform 0.1s ease-out'
        }}
        className="flex flex-col items-center w-full"
      >
        {pdfDoc && Array.from({ length: numPages }, (_, index) => (
          <PDFPage
            key={`page-${index + 1}`}
            pdfDoc={pdfDoc}
            pageNumber={index + 1}
            scale={scale}
          />
        ))}
      </div>
    </div>
  );
};
