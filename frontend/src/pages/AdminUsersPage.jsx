import React, { useState, useEffect, useCallback } from 'react';
import userService from '../services/userService';
import { useAuth } from '../context/AuthContext';

// Role badge colors
const roleStyles = {
  USER: { bg: 'bg-gray-100', text: 'text-gray-700' },
  ADMIN: { bg: 'bg-purple-100', text: 'text-purple-700' },
  TECHNICIAN: { bg: 'bg-blue-100', text: 'text-blue-700' },
};

/**
 * RoleModal Component
 * Modal for changing a user's role.
 */
const RoleModal = ({ isOpen, onClose, user, onRoleUpdated }) => {
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!selectedRole || selectedRole === user.role) {
      onClose();
      return;
    }

    setLoading(true);
    try {
      await userService.updateUserRole(user.id, selectedRole);
      onRoleUpdated?.();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update role');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Change Role</h3>
          <p className="text-sm text-gray-600 mb-4">
            User: <span className="font-medium">{user?.name}</span>
            <br />
            Current role: <span className="font-medium">{user?.role}</span>
          </p>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select New Role
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="USER">User</option>
              <option value="TECHNICIAN">Technician</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || selectedRole === user?.role}
              className={`px-4 py-2 text-white rounded-md ${
                loading || selectedRole === user?.role
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading ? 'Updating...' : 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * AdminUsersPage Component
 * Full user management page (ADMIN only).
 */
const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', enabled: '' });
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [roleModalUser, setRoleModalUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const enabledFilter = filters.enabled === '' ? null : filters.enabled === 'true';
      const data = await userService.getAllUsers(
        { role: filters.role, enabled: enabledFilter },
        page,
        10
      );
      setUsers(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = (user) => {
    setRoleModalUser(user);
  };

  const handleStatusToggle = async (user) => {
    if (user.id === currentUser?.id) {
      alert('You cannot disable your own account');
      return;
    }
    try {
      await userService.updateUserStatus(user.id, !user.enabled);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (user) => {
    if (user.id === currentUser?.id) {
      alert('You cannot delete your own account');
      return;
    }
    if (!window.confirm(`Are you sure you want to disable ${user.name}?`)) {
      return;
    }
    try {
      await userService.deleteUser(user.id);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">User Management</h1>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6 flex flex-wrap gap-4">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Roles</option>
            <option value="USER">User</option>
            <option value="ADMIN">Admin</option>
            <option value="TECHNICIAN">Technician</option>
          </select>

          <select
            value={filters.enabled}
            onChange={(e) => setFilters({ ...filters, enabled: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Disabled</option>
          </select>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Login</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <img
                          src={user.profilePicture || '/default-avatar.png'}
                          alt={user.name}
                          className="h-10 w-10 rounded-full mr-3"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${roleStyles[user.role]?.bg} ${roleStyles[user.role]?.text}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.enabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {user.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(user.lastLoginAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {user.id !== currentUser?.id && (
                          <>
                            <button
                              onClick={() => handleRoleChange(user)}
                              className="text-sm text-blue-600 hover:text-blue-900"
                            >
                              Change Role
                            </button>
                            <button
                              onClick={() => handleStatusToggle(user)}
                              className="text-sm text-gray-600 hover:text-gray-900"
                            >
                              {user.enabled ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              className="text-sm text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-6 space-x-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
              className={`px-4 py-2 rounded ${page === 0 ? 'bg-gray-200 text-gray-500' : 'bg-blue-600 text-white'}`}
            >
              Previous
            </button>
            <span>Page {page + 1} of {totalPages}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages - 1}
              className={`px-4 py-2 rounded ${page >= totalPages - 1 ? 'bg-gray-200 text-gray-500' : 'bg-blue-600 text-white'}`}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <RoleModal
        isOpen={!!roleModalUser}
        onClose={() => setRoleModalUser(null)}
        user={roleModalUser}
        onRoleUpdated={fetchUsers}
      />
    </div>
  );
};

export default AdminUsersPage;
