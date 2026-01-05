import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Toolbar } from '../components/Toolbar/Toolbar';
import { FileUploader } from '../components/Upload/FileUploader';
import { PDFViewer } from '../components/PDFViewer/PDFViewer';
import { PropertyPanel } from '../components/Editor/PropertyPanel';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { logoutUser } from '../features/auth/authSlice';
import { fetchDocumentContent, loadFile, fetchDocument } from '../features/document/documentSlice';
import { Loader2, Sun, Moon } from 'lucide-react';

export const Editor = () => {
  const { id } = useParams<{ id: string }>();
  const file = useAppSelector((state) => state.document.file);
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    if (id) {
      dispatch(fetchDocumentContent(id));
      dispatch(fetchDocument(id));
    }

    // Cleanup URL object when component unmounts or ID changes
    return () => {
      if (file) {
        // URL.revokeObjectURL(file); // Caution: this might revoke if we navigate back and forth quickly, but ideally we should cleanup
        dispatch(loadFile('')); // Clear file from store
      }
    }
  }, [id, dispatch]);

  // Handle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-100 dark:bg-slate-900 overflow-hidden transition-colors duration-200">
      {/* Header / Toolbar */}
      <div className="h-14 bg-white dark:bg-slate-800 shadow z-10 flex-none px-4 flex items-center justify-between border-b dark:border-slate-700">
        <div className="flex items-center">
          <Link to="/dashboard" className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 mr-4">
            PDFixly
          </Link>
          <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded">
            {user?.tenantId ? `Tenant #${user.tenantId} ` : 'Editor'}
          </span>
          <Link to="/team" className="ml-4 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
            Manage Team
          </Link>
        </div>

        <div className="flex-1 flex justify-center">
          {file && <Toolbar />}
        </div>

        <div className="w-20 flex justify-end items-center gap-3">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => dispatch(logoutUser())}
            className="text-sm text-red-600 hover:text-red-800 font-medium dark:text-red-400 dark:hover:text-red-300"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 relative flex overflow-hidden">
        <div className="flex-1 relative bg-gray-200 dark:bg-slate-900/50 overflow-hidden flex flex-col">
          {!file ? (
            <div className="flex-1 flex items-center justify-center p-8">
              {id ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
                  <p className="text-gray-500 dark:text-gray-400 font-medium">Loading document...</p>
                </div>
              ) : (
                <FileUploader />
              )}
            </div>
          ) : (
            <PDFViewer />
          )}
        </div>

        {/* Right Sidebar (Properties) */}
        {file && <PropertyPanel />}
      </div>
    </div>
  );
};
