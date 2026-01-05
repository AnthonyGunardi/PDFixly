import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchUsers, addUser, deleteUser } from '../features/auth/teamSlice';
import { Link } from 'react-router-dom';
import { Users, Trash2, ArrowLeft, Plus, Mail, Lock, Search, RefreshCw, Sun, File, Bell, Moon } from 'lucide-react';
import { logoutUser } from '../features/auth/authSlice';

const Team = () => {
  const dispatch = useAppDispatch();
  const { users, status } = useAppSelector((state) => state.team);
  const loading = status === 'loading';
  const { user } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [search, setSearch] = useState('');

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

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

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      dispatch(addUser({ email, password, role: 'member' }));
      setEmail('');
      setPassword('');
      generatePassword();
    }
  };

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pass);
  }

  useEffect(() => {
    if (!password) generatePassword();
  }, []);

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to remove this user?')) {
      dispatch(deleteUser(id));
    }
  };

  const filteredUsers = users.filter(u => u.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0 z-30 transition-colors">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                <File className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-blue-600 dark:text-blue-400">PDFixly</span>
            </Link>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/dashboard" className="text-gray-500 dark:text-slate-400 font-medium text-sm hover:text-gray-900 dark:hover:text-white flex items-center gap-2 px-3 py-2 transition-colors">
              Dashboard
            </Link>
            <a href="#" className="text-blue-600 dark:text-blue-400 font-medium text-sm flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Users className="w-4 h-4" />
              Manage Team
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

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Team Management</h1>
            <p className="text-gray-500 dark:text-slate-400 mt-1">Control access and manage roles for your collaborative workspace.</p>
          </div>
          <Link to="/dashboard" className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>
        </div>

        {/* Add User Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 mb-8 transition-colors">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Add Team Member</h2>
            </div>
            <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold px-2 py-1 rounded">Admin Access</span>
          </div>

          <form onSubmit={handleAddUser}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="colleague@pdfixly.com"
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm dark:text-white dark:placeholder-slate-500"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Temporary Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    readOnly
                    value={password}
                    className="w-full pl-9 pr-10 py-2 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg text-gray-500 dark:text-slate-300 text-sm font-mono"
                  />
                  <button type="button" onClick={generatePassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium text-sm flex items-center gap-2 shadow-sm transition-colors">
                <Plus className="w-4 h-4" /> {loading ? 'Adding...' : 'Add User'}
              </button>
            </div>
          </form>
        </div>

        {/* Current Members */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
          <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Current Members</h2>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search members..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white dark:placeholder-slate-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-900/50 text-xs text-gray-500 dark:text-slate-400 uppercase font-medium border-b border-gray-100 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left">User</th>
                  <th className="px-6 py-3 text-left">Role</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {loading ? (
                  <tr><td colSpan={4} className="p-6 text-center dark:text-slate-400">Loading...</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td colSpan={4} className="p-6 text-center text-gray-500 dark:text-slate-400">No members found.</td></tr>
                ) : (
                  filteredUsers.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden">
                            {/* Mock Avatar */}
                            <img src={`https://ui-avatars.com/api/?name=${member.email}&background=random`} alt="avatar" className="w-full h-full object-cover" />
                          </div >
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-200">{member.email.split('@')[0]}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400">{member.email}</p>
                          </div>
                        </div >
                      </td >
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900 dark:text-gray-200 capitalize">{member.role === 'super_admin' ? 'Administrator' : member.role}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">{member.role === 'admin' || member.role === 'super_admin' ? 'Full Access' : 'Editor Access'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {user?.id !== member.id && (
                          <button onClick={() => handleDelete(member.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr >
                  ))
                )}
              </tbody >
            </table >
          </div >

          {/* Pagination Mock */}
          <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 flex items-center justify-between" >
            <p className="text-sm text-gray-500 dark:text-slate-400">Showing 1 to {filteredUsers.length} of {filteredUsers.length} results</p>
            <div className="flex gap-1">
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 disabled:opacity-50" disabled>&lt;</button>
              <button className="w-8 h-8 flex items-center justify-center border border-blue-500 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold">1</button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700">2</button>
            </div>
          </div >
        </div >

      </main >
    </div >
  );
};

export default Team;

