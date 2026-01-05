import { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { logoutUser } from '../features/auth/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import { File, Upload, Users, HardDrive, Bell, Sun, Clock, Plus, Trash2, Moon, CloudLightning } from 'lucide-react';
import { fetchDocuments, uploadDocument, deleteDocument } from '../features/document/documentSlice';
import { fetchUsers } from '../features/auth/teamSlice';

const StatCard = ({ icon: Icon, label, value, color, darkColor }: any) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
    <div className={`w-12 h-12 rounded-full ${color} dark:${darkColor} flex items-center justify-center`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { documents } = useAppSelector((state) => state.document);
  const { users } = useAppSelector((state) => state.team);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [dragActive, setDragActive] = useState(false);
  const [showAllDocs, setShowAllDocs] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    dispatch(fetchDocuments());
    dispatch(fetchUsers());
  }, [dispatch]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
    }
  }

  const handleUpload = async (file: File) => {
    // Upload then navigate to editor
    try {
      const resultAction = await dispatch(uploadDocument(file));
      if (uploadDocument.fulfilled.match(resultAction)) {
        const doc = resultAction.payload;
        // doc object is { id, title, storagePath, userId, tenatId, updatedAt, createdAt }
        navigate(`/editor/${doc.id}`);
      }
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this document?")) {
      await dispatch(deleteDocument(id));
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { medium: 'short', year: 'numeric', month: 'short', day: 'numeric' } as any);
  }

  // Calculate Storage Usage
  const totalSize = documents.reduce((acc, doc) => acc + (doc.size || 0), 0);
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const visibleDocuments = showAllDocs ? documents : documents.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0 z-30 transition-colors">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
              <File className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-blue-600 dark:text-blue-400">PDFixly</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="text-blue-600 dark:text-blue-400 font-medium text-sm flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <CloudLightning className="w-4 h-4" />
              Dashboard
            </a>
            <Link to="/team" className="text-gray-500 dark:text-slate-400 font-medium text-sm hover:text-gray-900 dark:hover:text-white flex items-center gap-2 px-3 py-2 transition-colors">
              <Users className="w-4 h-4" />
              Manage Team
            </Link>
            <a href="#" className="text-gray-500 dark:text-slate-400 font-medium text-sm hover:text-gray-900 dark:hover:text-white flex items-center gap-2 px-3 py-2 transition-colors">
              <Clock className="w-4 h-4" />
              History
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button className="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-800"></span>
          </button>
          <div className="h-8 w-px bg-gray-200 dark:bg-slate-700 mx-2"></div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900 dark:text-white">{user?.email?.split('@')[0] || 'User'}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 uppercase">{user?.role || 'Member'}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-md border-2 border-white dark:border-slate-800">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <button onClick={() => dispatch(logoutUser())} className="text-gray-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 ml-2 text-sm font-medium">Logout</button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.email?.split('@')[0]}</h1>
          <p className="text-gray-500 dark:text-slate-400 mt-1">Manage your PDFs and collaborate with your team seamlessly.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard icon={File} label="Total Documents" value={documents.length.toString()} color="bg-blue-500" darkColor="bg-blue-600" />
          <StatCard icon={HardDrive} label="Storage Used" value={formatSize(totalSize)} color="bg-green-500" darkColor="bg-green-600" />
          <StatCard icon={Users} label="Team Members" value={users.length.toString()} color="bg-purple-500" darkColor="bg-purple-600" />
        </div>

        {/* Upload Area */}
        <div
          className={`bg-white dark:bg-slate-800 rounded-2xl border-2 border-dashed transition-all p-12 mb-8 flex flex-col items-center justify-center text-center cursor-pointer relative group
                    ${dragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-slate-600 hover:border-gray-400 dark:hover:border-slate-500 hover:bg-gray-50 dark:hover:bg-slate-700/50'}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Click to upload or drag and drop</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">PDF (Max. 10MB)</p>
          <label className="relative">
            <div className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2 cursor-pointer">
              <Plus className="w-4 h-4" /> Select File
            </div>
            <input type="file" className="hidden" accept=".pdf" onChange={onFileSelect} />
          </label>
        </div>

        {/* Recent Uploads */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 dark:text-white">Recent Uploads</h3>
            <button
              onClick={() => setShowAllDocs(!showAllDocs)}
              className="text-sm text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300"
            >
              {showAllDocs ? 'Show Less' : 'View All'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-900/50 text-xs text-gray-500 dark:text-slate-400 uppercase font-medium">
                <tr>
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Date</th>
                  <th className="px-6 py-4 text-left">Size</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {visibleDocuments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500 dark:text-slate-400">No documents found. Upload one above!</td>
                  </tr>
                ) : (
                  visibleDocuments.map((doc: any) => (
                    <tr key={doc.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded text-red-600 dark:text-red-400">
                            <File className="w-5 h-5" />
                          </div>
                          <span className="font-medium text-gray-900 dark:text-gray-200">{doc.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{formatDate(doc.createdAt)}</td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400">{formatSize(doc.size || 0)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            to={`/editor/${doc.id}`}
                            className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(doc.id)}
                            className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
