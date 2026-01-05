import React, { useCallback } from 'react';
import { useAppDispatch } from '../../store/hooks';
import { loadFile } from '../../features/document/documentSlice';

export const FileUploader = () => {
  const dispatch = useAppDispatch();

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.type === 'application/pdf') {
        const fileUrl = URL.createObjectURL(file);
        dispatch(loadFile(fileUrl));
      } else {
        alert('Please upload a valid PDF file.');
      }
    }
  }, [dispatch]);

  return (
    <div className="flex items-center justify-center w-full p-4">
      <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:hover:bg-gray-800 dark:bg-gray-700 hover:border-blue-500 dark:border-gray-600 dark:hover:border-gray-500">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">PDF (MAX. 10MB)</p>
        </div>
        <input id="dropzone-file" type="file" className="hidden" accept="application/pdf" onChange={handleFileChange} />
      </label>
    </div>
  );
};
