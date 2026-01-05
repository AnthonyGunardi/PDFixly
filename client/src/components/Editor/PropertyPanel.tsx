import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateEdit, removeEdit, selectEdit } from '../../features/editor/editorSlice';
import api from '../../api/axios';
import { RefreshCw } from 'lucide-react';

export const PropertyPanel = () => {
  const dispatch = useAppDispatch();
  const { edits, selectedEditId } = useAppSelector((state) => state.editor);
  const selectedEdit = selectedEditId ? edits[selectedEditId] : null;
  const [customFonts, setCustomFonts] = useState<any[]>([]);

  const fetchFonts = async () => {
    try {
      const res = await api.get('/fonts');
      setCustomFonts(res.data);
    } catch (err) {
      console.error("Failed to fetch custom fonts", err);
    }
  };

  useEffect(() => {
    fetchFonts();
  }, []);

  if (!selectedEdit) {
    return (
      <div className="w-64 bg-white border-l p-4 hidden md:block flex-none">
        <p className="text-gray-500 text-sm">Select text to edit properties.</p>
      </div>
    );
  }

  const handleChange = (field: string, value: any) => {
    dispatch(updateEdit({
      id: selectedEdit.id,
      changes: {
        font: {
          ...selectedEdit.font,
          [field]: value
        }
      }
    }));
  };

  const handleBackgroundChange = (value: string) => {
    dispatch(updateEdit({
      id: selectedEdit.id,
      changes: {
        backgroundColor: value
      }
    }));
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this edit?')) {
      dispatch(removeEdit(selectedEdit.id));
    }
  };

  return (
    <div className="fixed inset-0 md:static md:w-64 bg-white border-l p-4 flex flex-col space-y-4 shadow-lg overflow-y-auto z-[60] flex-none">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-700">Text Properties</h3>
        <button
          onClick={() => dispatch(selectEdit(null))}
          className="p-2 -mr-2 text-gray-500 hover:bg-gray-100 rounded-full md:hidden"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      {/* Font Family */}
      <div className="flex flex-col space-y-1">
        <div className="flex justify-between items-center">
          <label className="text-xs text-gray-500">Font Family</label>
          <button onClick={fetchFonts} className="text-gray-400 hover:text-gray-600" title="Refresh Fonts">
            <RefreshCw className="w-3 h-3" />
          </button>
        </div>
        <select
          className="border rounded p-1 text-sm w-full"
          value={selectedEdit.font.family}
          onChange={(e) => handleChange('family', e.target.value)}
        >
          <optgroup label="Standard Fonts">
            <option value="Helvetica">Helvetica</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Courier New">Courier New</option>
            <option value="Arial">Arial</option>
          </optgroup>
          {customFonts.length > 0 && (
            <optgroup label="Custom Fonts">
              {customFonts.map((font) => (
                <option key={font.id} value={font.name}>{font.name}</option>
              ))}
            </optgroup>
          )}
        </select>
      </div>

      {/* Font Size */}
      <div className="flex flex-col space-y-1">
        <label className="text-xs text-gray-500">Font Size (px)</label>
        <input
          type="number"
          className="border rounded p-1 text-sm w-full"
          value={selectedEdit.font.size}
          onChange={(e) => handleChange('size', Number(e.target.value))}
        />
      </div>

      {/* Style Controls */}
      <div className="flex flex-col space-y-1">
        <label className="text-xs text-gray-500">Style</label>
        <div className="flex space-x-2">
          <button
            className={`flex-1 p-1 border rounded text-sm font-bold ${selectedEdit.font.weight === 'bold' ? 'bg-gray-200' : 'bg-white'}`}
            onClick={() => handleChange('weight', selectedEdit.font.weight === 'bold' ? 'normal' : 'bold')}
            title="Bold"
          >
            B
          </button>
          <button
            className={`flex-1 p-1 border rounded text-sm italic ${selectedEdit.font.style === 'italic' ? 'bg-gray-200' : 'bg-white'}`}
            onClick={() => handleChange('style', selectedEdit.font.style === 'italic' ? 'normal' : 'italic')}
            title="Italic"
          >
            I
          </button>
        </div>
      </div>

      {/* Font Color */}
      <div className="flex flex-col space-y-1">
        <label className="text-xs text-gray-500">Color</label>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            value={selectedEdit.font.color}
            onChange={(e) => handleChange('color', e.target.value)}
            className="w-8 h-8 p-0 border-none cursor-pointer"
          />
          <span className="text-xs text-gray-600">{selectedEdit.font.color}</span>
        </div>
      </div>


      {/* Background Color */}
      <div className="flex flex-col space-y-1">
        <label className="text-xs text-gray-500">Background</label>
        <div className="flex items-center space-x-2">
          <div className="flex items-center mr-2">
            <input
              type="checkbox"
              id="bg-transparent"
              checked={selectedEdit.backgroundColor === 'transparent'}
              onChange={(e) => handleBackgroundChange(e.target.checked ? 'transparent' : '#ffffff')}
              className="mr-1"
            />
            <label htmlFor="bg-transparent" className="text-xs text-gray-600">Transparent</label>
          </div>
          {selectedEdit.backgroundColor !== 'transparent' && (
            <input
              type="color"
              value={selectedEdit.backgroundColor || '#ffffff'}
              onChange={(e) => handleBackgroundChange(e.target.value)}
              className="w-8 h-8 p-0 border-none cursor-pointer"
            />
          )}
        </div>
      </div>

      <div className="border-t pt-4">
        <button
          onClick={handleDelete}
          className="w-full bg-red-50 text-red-600 border border-red-200 rounded px-2 py-1 text-sm hover:bg-red-100"
        >
          Delete Edit
        </button>
      </div>

      <div className="text-xs text-gray-400 mt-4">
        ID: {selectedEdit.id.slice(0, 8)}...
      </div>
    </div>
  );
};
