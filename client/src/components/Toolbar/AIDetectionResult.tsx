import React from 'react';
import { X, Loader2, CheckCircle, AlertCircle, Type, Info } from 'lucide-react';

interface AIResult {
  fonts: Array<{
    name: string;
    type: string;
    confidence: string;
  }>;
  message: string;
}

interface AIDetectionResultProps {
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  result: AIResult | null;
  onManageFonts: () => void;
}

export const AIDetectionResult: React.FC<AIDetectionResultProps> = ({
  isOpen,
  isLoading,
  onClose,
  result,
  onManageFonts,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] transition-all transform scale-100">

        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between bg-gray-50 dark:bg-slate-900/50">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
              <Info className="w-5 h-5" />
            </div>
            AI Font Analysis
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="relative">
                <div className="absolute inset-0 bg-indigo-100 dark:bg-indigo-900 rounded-full animate-ping opacity-25"></div>
                <Loader2 className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin relative z-10" />
              </div>
              <div className="text-center space-y-1">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Analyzing Document...</h3>
                <p className="text-sm text-gray-500 dark:text-slate-400">Identifying fonts and typography styles</p>
              </div>
            </div>
          ) : result ? (
            <div className="space-y-6">

              {/* Summary Box */}
              <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-indigo-900 dark:text-indigo-200 mb-1 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Analysis Complete
                </h3>
                <p className="text-sm text-indigo-700 dark:text-indigo-300 leading-relaxed">
                  {result.message}
                </p>
              </div>

              {/* Fonts List */}
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">Detected Fonts</h4>
                {result.fonts.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-dashed border-gray-200 dark:border-slate-700">
                    <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500 dark:text-slate-400">No specific fonts could be confidently identified.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {result.fonts.map((font, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-lg shadow-sm hover:border-indigo-200 dark:hover:border-indigo-700 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-100 dark:bg-slate-700 rounded flex items-center justify-center text-gray-600 dark:text-slate-300 font-serif">
                            Aa
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{font.name}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 capitalize">{font.type}</p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border
                          ${font.confidence.toLowerCase().includes('high')
                            ? 'bg-green-50 text-green-700 border-green-100 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
                            : 'bg-yellow-50 text-yellow-700 border-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800'
                          }`}>
                          {font.confidence}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No result available.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Close
          </button>
          {!isLoading && (
            <button
              onClick={() => {
                onClose();
                onManageFonts();
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <Type className="w-4 h-4" />
              Manage Fonts
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
