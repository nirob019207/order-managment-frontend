'use client';

import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Package, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useAddOrderMutation,
  useDeleteOrderMutation,
  useOrdersQuery,
  useUpdateOrderMutation,
} from '@/src/redux/api/orderApi';
import toast from 'react-hot-toast';

type OrderStatus = 'PENDING' | 'CONFIRMED' | 'DELIVERED';

interface Order {
  id: string;
  customerName: string;
  productName: string;
  quantity: number;
  price: number;
  totalPrice: number;
  status: OrderStatus;
  notes: string;
  deliveryLink: string | null;
  createdAt: string;
}

export default function AllOrders() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>(''); // '' means All
  const limit = 10;

  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useOrdersQuery({ page, limit, status: statusFilter || undefined });

  const [addOrder, { isLoading: addLoading }] = useAddOrderMutation();
  const [updateOrder, { isLoading: updateLoading }] = useUpdateOrderMutation();
  const [deleteOrder, { isLoading: deleteLoading }] = useDeleteOrderMutation();

  const orders: Order[] = response?.data || [];
  const meta = response?.meta || { total: 0, totalPages: 1 };

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'delete'>('add');
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  const [addFormData, setAddFormData] = useState({
    customerName: '',
    productName: '',
    quantity: '',
    price: '',
    notes: '',
  });

  const [editFormData, setEditFormData] = useState({
    status: 'PENDING' as OrderStatus,
    notes: '',
    deliveryLink: '',
  });

  const openAddModal = () => {
    setModalMode('add');
    setCurrentOrder(null);
    setAddFormData({ customerName: '', productName: '', quantity: '', price: '', notes: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (order: Order) => {
    setModalMode('edit');
    setCurrentOrder(order);
    setEditFormData({
      status: order.status,
      notes: order.notes || '',
      deliveryLink: order.deliveryLink || '',
    });
    setIsModalOpen(true);
  };

  const openDeleteModal = (order: Order) => {
    setModalMode('delete');
    setCurrentOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentOrder(null);
  };

  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const quantity = parseInt(addFormData.quantity);
    const price = parseFloat(addFormData.price);
    const totalPrice = quantity * price;

    if (isNaN(quantity) || isNaN(price)) {
      toast.error('Quantity and price must be valid numbers');
      return;
    }

    try {
      await addOrder({
        customerName: addFormData.customerName,
        productName: addFormData.productName,
        quantity,
        price,
        totalPrice,
        notes: addFormData.notes || null,
      }).unwrap();
      toast.success('Order created successfully!');
      closeModal();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to create order');
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrder) return;

    try {
      await updateOrder({
        id: currentOrder.id,
        credentials: {
          status: editFormData.status,
          notes: editFormData.notes || null,
          deliveryLink: editFormData.deliveryLink || null,
        },
      }).unwrap();
      toast.success('Order status updated successfully!');
      closeModal();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update order');
    }
  };

  const handleDelete = async () => {
    if (!currentOrder) return;
    try {
      await deleteOrder(currentOrder.id).unwrap();
      toast.success('Order deleted successfully!');
      closeModal();
      if (orders.length === 1 && page > 1) setPage(page - 1); // Go back if last item deleted
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to delete order');
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    const styles: Record<OrderStatus, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-blue-100 text-blue-800',
      DELIVERED: 'bg-green-100 text-green-800',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl font-medium text-gray-600 animate-pulse">Loading orders...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 text-lg">
          {(error as any)?.data?.message || 'Error loading orders. Please try again later.'}
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">All Orders</h1>
          <p className="text-gray-600 mt-1">Manage and track all customer orders ({meta.total})</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-5 rounded-lg shadow-md transition-all duration-200"
        >
          <Plus size={20} />
          Add New Order
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3 items-center">
        <label className="text-sm font-medium text-gray-700">Filter by Status:</label>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1); // Reset to first page
          }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Orders</option>
          <option value="PENDING">PENDING</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="DELIVERED">DELIVERED</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Order Info
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Quantity & Price
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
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
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{order.productName}</div>
                    {order.notes && <div className="text-xs text-gray-500 mt-1">{order.notes}</div>}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{order.customerName}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <span className="font-medium">{order.quantity} × ₹{order.price}</span>
                      <span className="text-indigo-600 font-bold ml-2">= ₹{order.totalPrice}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(order.status)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => openEditModal(order)}
                        className="text-indigo-600 hover:text-indigo-800 transition-colors"
                        title="Update Status"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => openDeleteModal(order)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                        title="Delete Order"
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

          {orders.length === 0 && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-4 text-gray-500">
                {statusFilter ? `No ${statusFilter} orders found.` : 'No orders yet. Create your first order!'}
              </p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{(page - 1) * limit + 1}</span> to{' '}
              <span className="font-medium">{Math.min(page * limit, meta.total)}</span> of{' '}
              <span className="font-medium">{meta.total}</span> orders
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === meta.totalPages}
                className="px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
      {/* Unified Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 max-h-screen overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {modalMode === 'add' && 'Add New Order'}
              {modalMode === 'edit' && 'Update Order Status'}
              {modalMode === 'delete' && 'Confirm Deletion'}
            </h2>

            {/* Add Order Form */}
            {modalMode === 'add' && (
              <form onSubmit={handleAddOrder} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                  <input
                    type="text"
                    value={addFormData.customerName}
                    onChange={(e) => setAddFormData({ ...addFormData, customerName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                  <input
                    type="text"
                    value={addFormData.productName}
                    onChange={(e) => setAddFormData({ ...addFormData, productName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={addFormData.quantity}
                      onChange={(e) => setAddFormData({ ...addFormData, quantity: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={addFormData.price}
                      onChange={(e) => setAddFormData({ ...addFormData, price: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                  <textarea
                    rows={3}
                    value={addFormData.notes}
                    onChange={(e) => setAddFormData({ ...addFormData, notes: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button type="button" onClick={closeModal} className="px-5 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addLoading}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg disabled:opacity-70 flex items-center gap-2"
                  >
                    {addLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                    Create Order
                  </button>
                </div>
              </form>
            )}

            {/* Edit Status Form */}
            {modalMode === 'edit' && currentOrder && (
              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
                  <div className="mb-4">{getStatusBadge(currentOrder.status)}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Update Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as OrderStatus })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="DELIVERED">DELIVERED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    rows={3}
                    value={editFormData.notes}
                    onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Payment received"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Tracking Link (Optional)</label>
                  <input
                    type="url"
                    value={editFormData.deliveryLink}
                    onChange={(e) => setEditFormData({ ...editFormData, deliveryLink: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="https://tracking.com/..."
                  />
                </div>

                <div className="flex justify-end gap-3 mt-8">
                  <button type="button" onClick={closeModal} className="px-5 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateLoading}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg disabled:opacity-70 flex items-center gap-2"
                  >
                    {updateLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                    Update Status
                  </button>
                </div>
              </form>
            )}

            {/* Delete Confirmation */}
            {modalMode === 'delete' && currentOrder && (
              <div>
                <p className="text-gray-700 mb-6">
                  Are you sure you want to delete the order for <strong>{currentOrder.productName}</strong> by{' '}
                  <strong>{currentOrder.customerName}</strong>? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button onClick={closeModal} className="px-5 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg">
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg disabled:opacity-70 flex items-center gap-2"
                  >
                    {deleteLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                    Delete Order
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