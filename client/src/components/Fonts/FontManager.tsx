import React, { useState, useEffect } from 'react';
import { X, Upload, Trash2, Type } from 'lucide-react';
import api from '../../api/axios';

interface Font {
  id: number;
  name: string;
  originalName: string;
}

interface FontManagerProps {
  onClose: () => void;
  onFontUpdate?: () => void; // Callback to notify parent (PropertyPanel) to refresh
}

export const FontManager: React.FC<FontManagerProps> = ({ onClose, onFontUpdate }) => {
  const [fonts, setFonts] = useState<Font[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFonts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/fonts');
      setFonts(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch fonts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFonts();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    try {
      setUploading(true);
      setError(null);
      const formData = new FormData();
      formData.append('file', file);

      await api.post('/fonts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      await fetchFonts();
      if (onFontUpdate) onFontUpdate();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upload font');
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this font?')) return;
    try {
      await api.delete(`/fonts/${id}`);
      await fetchFonts();
      if (onFontUpdate) onFontUpdate();
    } catch (err: any) {
      alert('Failed to delete font');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold flex items-center">
            <Type className="w-5 h-5 mr-2" />
            Manage Fonts
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-gray-50 border-b">
          <label className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
            <div className="flex flex-col items-center">
              <Upload className={`w-6 h-6 text-gray-400 mb-2 ${uploading ? 'animate-bounce' : ''}`} />
              <span className="text-sm text-gray-600 font-medium">
                {uploading ? 'Uploading...' : 'Click to upload font (.ttf, .otf, .woff)'}
              </span>
            </div>
            <input type="file" className="hidden" accept=".ttf,.otf,.woff,.woff2" onChange={handleUpload} disabled={uploading} />
          </label>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <p className="text-center text-gray-500">Loading fonts...</p>
          ) : fonts.length === 0 ? (
            <p className="text-center text-gray-500">No custom fonts uploaded yet.</p>
          ) : (
            <ul className="space-y-2">
              {fonts.map((font) => (
                <li key={font.id} className="flex items-center justify-between p-3 bg-white border rounded shadow-sm hover:shadow-md transition-shadow">
                  <div>
                    <span className="font-medium text-gray-800">{font.name}</span>
                    <p className="text-xs text-gray-400">{font.originalName}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(font.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
