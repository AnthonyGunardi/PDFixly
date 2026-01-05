import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const statsRes = await api.get('/admin/stats');
      const tenantsRes = await api.get('/admin/tenants');

      setStats(statsRes.data);
      setTenants(tenantsRes.data);
    } catch (err) {
      console.error('Failed to fetch admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSuspend = async (id: number) => {
    if (window.confirm('Are you sure you want to suspend this tenant?')) {
      try {
        await api.patch(`/admin/tenants/${id}/suspend`, {});
        // Update the tenant status in the local state instead of refetching all data
        setTenants(tenants.map(t => t.id === id ? { ...t, status: t.status === 'active' ? 'suspended' : 'active' } : t));
      } catch (err) {
        console.error(err);
        alert('Action failed');
      }
    }
  };

  if (loading) return <div className="p-8 text-center">Loading Admin Panel...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            Admin Command Center
          </h1>
          <Link to="/dashboard" className="text-gray-400 hover:text-white">Back to App</Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700">
            <div className="text-gray-400 text-sm uppercase">Total Tenants</div>
            <div className="text-3xl font-bold text-white mt-2">{stats?.tenants}</div>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700">
            <div className="text-gray-400 text-sm uppercase">Total Users</div>
            <div className="text-3xl font-bold text-blue-400 mt-2">{stats?.users}</div>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700">
            <div className="text-gray-400 text-sm uppercase">Documents</div>
            <div className="text-3xl font-bold text-green-400 mt-2">{stats?.documents}</div>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700">
            <div className="text-gray-400 text-sm uppercase">Est. Storage</div>
            <div className="text-3xl font-bold text-yellow-400 mt-2">{stats?.storage}</div>
          </div>
        </div>

        {/* Tenants Table */}
        <div className="bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-700">
          <div className="px-6 py-4 border-b border-gray-700">
            <h2 className="text-lg font-semibold text-white">Tenant Registry</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-900 text-gray-400 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Plan</th>
                <th className="px-6 py-3">Users</th>
                <th className="px-6 py-3">Docs</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {tenants.map((t) => (
                <tr key={t.id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 text-gray-400">#{t.id}</td>
                  <td className="px-6 py-4 font-medium text-white">{t.name}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs ${t.plan === 'pro' ? 'bg-purple-900 text-purple-200' : 'bg-gray-700 text-gray-300'}`}>
                      {t.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{t.userCount}</td>
                  <td className="px-6 py-4 text-gray-300">{t.docCount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs ${t.status === 'active' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleSuspend(t.id)}
                      className="text-xs text-red-400 hover:text-red-300 underline"
                    >
                      {t.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
