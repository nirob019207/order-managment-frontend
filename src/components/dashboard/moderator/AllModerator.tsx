'use client';

import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast'; // Adjust if you use a different toast library
import {
  useAddModeratorMutation,
  useDeleteModeratorMutation,
  useModeratorsQuery,
  useGetModeratorQuery,
  useGetModeratorOrderQuery,
} from '@/src/redux/api/moderatorApi';

export default function AllModerators() {
  // Fetch moderators list with pagination
  const [page, setPage] = useState(1);
  const limit = 10;

  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useModeratorsQuery({ page, limit });

  const [addModerator, { isLoading: addLoading }] = useAddModeratorMutation();
  const [deleteModerator, { isLoading: deleteLoading }] = useDeleteModeratorMutation();

  const moderators = response?.data || [];
  const meta = response?.meta;

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'delete' | 'orders'>('add');
  const [currentModerator, setCurrentModerator] = useState<any | null>(null);

  // Form state for add/edit
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });

  // Orders modal data
  const {
    data: ordersResponse,
    isLoading: ordersLoading,
    isError: ordersError,
  } = useGetModeratorOrderQuery(
    { id: currentModerator?.id, page: 1, limit: 10 },
    { skip: !currentModerator || modalMode !== 'orders' }
  );

  const orders = ordersResponse?.data || [];
  const ordersMeta = ordersResponse?.meta;

  // Modal handlers
  const openAddModal = () => {
    setModalMode('add');
    setCurrentModerator(null);
    setFormData({ firstName: '', lastName: '', email: '', password: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (moderator: any) => {
    setModalMode('edit');
    setCurrentModerator(moderator);
    setFormData({
      firstName: moderator.firstName,
      lastName: moderator.lastName,
      email: moderator.email,
      password: '', // Do not pre-fill password
    });
    setIsModalOpen(true);
  };

  const openDeleteModal = (moderator: any) => {
    setModalMode('delete');
    setCurrentModerator(moderator);
    setIsModalOpen(true);
  };

  const openOrdersModal = (moderator: any) => {
    setModalMode('orders');
    setCurrentModerator(moderator);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentModerator(null);
    setFormData({ firstName: '', lastName: '', email: '', password: '' });
  };

  // Handle add or edit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (modalMode === 'add') {
        await addModerator({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          role: 'MODERATOR',
        }).unwrap();
        toast.success('Moderator added successfully!');
      } else if (modalMode === 'edit' && currentModerator) {
        // Note: You may need an update mutation in the API if editing is supported
        toast.error('Edit functionality requires an update endpoint.');
        return;
      }
      closeModal();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong.');
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!currentModerator) return;

    try {
      await deleteModerator(currentModerator.id).unwrap();
      toast.success('Moderator deleted successfully!');
      closeModal();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to delete moderator.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl font-medium text-gray-600 animate-pulse">
          Loading moderators...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 text-lg">
          {(error as any)?.data?.message || 'Error loading moderators.'}
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">All Moderators</h1>
          <p className="text-gray-600 mt-1">
            Manage system moderators ({meta?.total || 0})
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-5 rounded-lg shadow-md transition-all duration-200"
        >
          <Plus size={20} />
          Add New Moderator
        </button>
      </div>

      {/* Table */}
      <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Created At
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {moderators.map((mod: any) => (
                <tr key={mod.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {mod.firstName} {mod.lastName}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">{mod.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(mod.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => openOrdersModal(mod)}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                        title="View Orders"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => openEditModal(mod)}
                        className="text-indigo-600 hover:text-indigo-800 transition-colors"
                        title="Edit Moderator"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => openDeleteModal(mod)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                        title="Delete Moderator"
                        disabled={deleteLoading}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {moderators.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No moderators found. Add your first one!</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex justify-between items-center px-6 py-4 bg-gray-50 border-t">
            <p className="text-sm text-gray-600">
              Page {meta.page} of {meta.totalPages} ({meta.total} total)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-sm bg-white border rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === meta.totalPages}
                className="px-4 py-2 text-sm bg-white border rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Unified Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {modalMode === 'add' && 'Add New Moderator'}
              {modalMode === 'edit' && 'Edit Moderator'}
              {modalMode === 'delete' && 'Confirm Deletion'}
              {modalMode === 'orders' && `Orders by ${currentModerator?.firstName} ${currentModerator?.lastName}`}
            </h2>

            {/* Add / Edit Form */}
            {(modalMode === 'add' || modalMode === 'edit') && (
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  {modalMode === 'add' && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-5 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addLoading}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition disabled:opacity-70 flex items-center gap-2"
                  >
                    {addLoading && (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {modalMode === 'add' ? 'Create Moderator' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {/* Delete Confirmation */}
            {modalMode === 'delete' && currentModerator && (
              <div>
                <p className="text-gray-700 mb-6">
                  Are you sure you want to delete moderator{' '}
                  <strong>
                    {currentModerator.firstName} {currentModerator.lastName}
                  </strong>
                  ? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={closeModal}
                    className="px-5 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition disabled:opacity-70 flex items-center gap-2"
                  >
                    {deleteLoading && (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    Delete Moderator
                  </button>
                </div>
              </div>
            )}

            {/* Orders View */}
            {modalMode === 'orders' && (
              <div>
                {ordersLoading ? (
                  <p className="text-center py-8 text-gray-600">Loading orders...</p>
                ) : orders.length === 0 ? (
                  <p className="text-center py-8 text-gray-500">No orders assigned to this moderator yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                            Customer
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                            Product
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                            Qty
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                            Total
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                            Date
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {orders.map((order: any) => (
                          <tr key={order.id}>
                            <td className="px-4 py-3 text-sm">{order.customerName}</td>
                            <td className="px-4 py-3 text-sm">{order.productName}</td>
                            <td className="px-4 py-3 text-sm text-center">{order.quantity}</td>
                            <td className="px-4 py-3 text-sm">Rs. {order.totalPrice}</td>
                            <td className="px-4 py-3 text-sm">
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                  order.status === 'PENDING'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : order.status === 'COMPLETED'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={closeModal}
                    className="px-5 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}