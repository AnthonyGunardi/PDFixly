import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { Undo, Redo, Type, Search } from 'lucide-react';
import { FontManager } from '../Fonts/FontManager';
import { AIDetectionResult } from './AIDetectionResult';

import api from '../../api/axios';
import { zoomIn, zoomOut, resetZoom, setCurrentPage } from '../../features/document/documentSlice';
import { undo, redo, requestOCR } from '../../features/editor/editorSlice';

export const Toolbar = () => {
  const dispatch = useAppDispatch();
  const { currentPage, numPages, scale, file, currentDocument } = useAppSelector((state) => state.document);
  const { past, future, edits, ocrRequest } = useAppSelector((state) => state.editor);
  const [showFontManager, setShowFontManager] = useState(false);
  const [detectingFonts, setDetectingFonts] = useState(false);
  const [showAIResult, setShowAIResult] = useState(false);
  const [aiData, setAiData] = useState<any>(null);

  const handlePrev = () => {
    if (currentPage > 1) dispatch(setCurrentPage(currentPage - 1));
  };

  const handleNext = () => {
    if (currentPage < numPages) dispatch(setCurrentPage(currentPage + 1));
  };

  const handleDownload = async () => {
    if (!file) return;

    try {
      const response = await fetch(file);
      const blob = await response.blob();
      if (blob.size === 0) {
        alert('Error: Loaded PDF has 0 bytes. Please reload the document.');
        return;
      }

      const formData = new FormData();
      formData.append('file', blob, 'original.pdf');
      formData.append('instructions', JSON.stringify(Object.values(edits)));

      const apiRes = await api.post('/export', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      if (apiRes.data && apiRes.data.base64) {
        const byteCharacters = atob(apiRes.data.base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const resultBlob = new Blob([byteArray], { type: 'application/pdf' });

        const url = window.URL.createObjectURL(resultBlob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'edited_document.pdf');
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);
      } else {
        throw new Error("Invalid server response");
      }

    } catch (err: any) {
      alert(`Download failed: ${err.message}`);
    }
  };

  const handleDetectFonts = async () => {
    if (!currentDocument) {
      alert("Please open a document first.");
      return;
    }

    setShowAIResult(true);
    setDetectingFonts(true);
    setAiData(null);

    try {
      const res = await api.post(`/documents/${currentDocument.id}/detect-fonts`);
      setAiData(res.data);
    } catch (err: any) {
      setAiData({
        fonts: [],
        message: `Error: ${err.response?.data?.error || err.message}. Please check your API key or try again.`
      });
    } finally {
      setDetectingFonts(false);
    }
  };

  return (
    <>
      {/* --- Desktop Toolbar --- */}
      <div className="hidden md:flex h-full items-center justify-between w-full max-w-6xl px-4 space-x-4">
        {/* Undo / Redo */}
        <div className="flex items-center space-x-1 border-r pr-2 mr-2">
          <button
            onClick={() => dispatch(undo())}
            disabled={past.length === 0}
            className={`p-1 rounded ${past.length === 0 ? 'text-gray-300' : 'text-gray-600 hover:bg-gray-100'}`}
            title="Undo"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            onClick={() => dispatch(redo())}
            disabled={future.length === 0}
            className={`p-1 rounded ${future.length === 0 ? 'text-gray-300' : 'text-gray-600 hover:bg-gray-100'}`}
            title="Redo"
          >
            <Redo className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex items-center space-x-2">
          <button onClick={handlePrev} disabled={currentPage <= 1} className="p-1 rounded hover:bg-gray-100 disabled:opacity-50">
            Prev
          </button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {numPages}
          </span>
          <button onClick={handleNext} disabled={currentPage >= numPages} className="p-1 rounded hover:bg-gray-100 disabled:opacity-50">
            Next
          </button>
        </div>

        {/* Zoom */}
        <div className="flex items-center space-x-2">
          <button onClick={() => dispatch(zoomOut())} className="p-2 text-gray-600 hover:bg-gray-100 rounded">
            -
          </button>
          <span className="text-sm w-12 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={() => dispatch(zoomIn())} className="p-2 text-gray-600 hover:bg-gray-100 rounded">
            +
          </button>
          <button onClick={() => dispatch(resetZoom())} className="text-xs text-blue-600 hover:underline">
            Reset
          </button>
        </div>

        {/* Right Group: OCR, Font Tools, Download */}
        <div className="flex items-center space-x-2 pl-4 border-l">
          <button
            onClick={() => dispatch(requestOCR(currentPage))}
            disabled={ocrRequest.status === 'processing' || ocrRequest.status === 'pending'}
            className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 shadow-sm text-sm font-medium transition-colors disabled:opacity-50"
          >
            {ocrRequest.status === 'processing' || ocrRequest.status === 'pending' ? 'Scanning...' : 'Run OCR'}
          </button>

          <button
            onClick={() => setShowFontManager(true)}
            className="ml-2 p-2 text-gray-600 hover:bg-gray-100 rounded"
            title="Manage Fonts"
          >
            <Type className="w-5 h-5" />
          </button>

          <button
            onClick={handleDetectFonts}
            disabled={detectingFonts}
            className="ml-1 p-2 text-gray-600 hover:bg-gray-100 rounded"
            title="Detect Fonts with AI"
          >
            <Search className={`w-5 h-5 ${detectingFonts ? 'animate-pulse text-indigo-600' : ''}`} />
          </button>

          <button
            onClick={handleDownload}
            className="ml-2 px-4 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 shadow-sm text-sm font-medium transition-colors"
          >
            Download PDF
          </button>
        </div>
      </div>

      {/* --- Mobile Toolbar (Bottom) --- */}
      {/* --- Mobile Toolbar (Bottom) --- */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-2 flex flex-col z-50 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        {/* Top Row: Nav & Zoom */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <button onClick={handlePrev} disabled={currentPage <= 1} className="p-2 bg-gray-100 rounded-full disabled:opacity-50 touch-manipulation">
              ←
            </button>
            <span className="text-sm font-medium">{currentPage}/{numPages}</span>
            <button onClick={handleNext} disabled={currentPage >= numPages} className="p-2 bg-gray-100 rounded-full disabled:opacity-50 touch-manipulation">
              →
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDetectFonts}
              disabled={detectingFonts}
              className={`p-2 rounded-full ${detectingFonts ? 'bg-indigo-100 text-indigo-700 animate-pulse' : 'bg-gray-100 text-gray-700'}`}
              title="Detect Fonts"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowFontManager(true)}
              className="p-2 bg-gray-100 text-gray-700 rounded-full"
              title="Manage Fonts"
            >
              <Type className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Bottom Row: Actions */}
        <div className="flex items-center justify-between space-x-2">
          <button onClick={() => dispatch(zoomOut())} className="p-3 bg-gray-50 rounded touch-manipulation text-xl font-bold flex-1">-</button>

          <button
            onClick={() => dispatch(undo())}
            disabled={past.length === 0}
            className="flex-1 p-3 bg-gray-100 rounded text-center disabled:opacity-30 touch-manipulation"
          >
            <Undo className="w-5 h-5 mx-auto" />
          </button>

          <button
            onClick={() => dispatch(requestOCR(currentPage))}
            disabled={ocrRequest.status === 'processing' || ocrRequest.status === 'pending'}
            className="flex-1 p-3 bg-indigo-100 text-indigo-700 rounded text-center font-medium touch-manipulation"
          >
            {ocrRequest.status === 'processing' || ocrRequest.status === 'pending' ? '...' : 'OCR'}
          </button>

          <button
            onClick={handleDownload}
            className="flex-1 p-3 bg-blue-600 text-white rounded text-center font-medium touch-manipulation"
          >
            Save
          </button>

          <button onClick={() => dispatch(zoomIn())} className="p-3 bg-gray-50 rounded touch-manipulation text-xl font-bold flex-1">+</button>
        </div>
      </div>

      {showFontManager && <FontManager onClose={() => setShowFontManager(false)} />}

      <AIDetectionResult
        isOpen={showAIResult}
        isLoading={detectingFonts}
        onClose={() => setShowAIResult(false)}
        result={aiData}
        onManageFonts={() => setShowFontManager(true)}
      />
    </>
  );
};
