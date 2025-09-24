// src/app/dashboard/admin/transactions/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { Loading } from '@/components/common/Loading';
import { Pagination } from '@/components/common/Pagination';
import  Toast  from '@/components/common/Toast';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/hooks/useAuth';
import { Transaction } from '@/types/index.types';



export default function AdminTransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as 'success' | 'error' });
  
  // Filters and pagination
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  
  // Modal states
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const { getAllTransactionsAdmin, approveTransaction, rejectTransaction } = useTransactions();

  useEffect(() => {
    fetchTransactions();
  }, [currentPage, statusFilter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10'
      });

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await getAllTransactionsAdmin(params);
      
      setTransactions(response.data);
      setTotalPages(response.pagination.totalPages);
      setTotalTransactions(response.pagination.totalTransactions);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch transactions');
      showToast('Failed to fetch transactions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (transactionId: string) => {
    try {
      await approveTransaction(transactionId);
      showToast('Transaction approved successfully', 'success');
      fetchTransactions();
      setShowApprovalModal(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to approve transaction', 'error');
    }
  };

  const handleReject = async (transactionId: string) => {
    try {
      await rejectTransaction(transactionId, rejectReason);
      showToast('Transaction rejected successfully', 'success');
      fetchTransactions();
      setShowRejectModal(false);
      setRejectReason('');
    } catch (err: any) {
      showToast(err.message || 'Failed to reject transaction', 'error');
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status as keyof typeof statusColors]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getTransactionTypeBadge = (type: string) => {
    const typeColors = {
      purchase: 'bg-purple-100 text-purple-800',
      transfer: 'bg-indigo-100 text-indigo-800',
      profit_distribution: 'bg-emerald-100 text-emerald-800'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[type as keyof typeof typeColors]}`}>
        {type.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const filteredTransactions = transactions.filter(transaction =>
    transaction.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.transaction_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.from_username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.to_username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Transaction Management</h1>
          <p className="text-gray-600 mt-1">
            Manage and approve all blockchain transactions
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{totalTransactions}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {transactions.filter(t => t.status === 'pending').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {transactions.filter(t => t.status === 'approved').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-red-600">
                {transactions.filter(t => t.status === 'rejected').length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Transactions
            </label>
            <Input
              type="text"
              placeholder="Search by project, transaction ID, or username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Filter
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex items-end">
            <Button 
              onClick={fetchTransactions}
              className="w-full"
            >
              Refresh Data
            </Button>
          </div>
        </div>
      </Card>

      {/* Transactions Table */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">All Transactions</h3>
        </div>

        {error ? (
          <div className="p-6">
            <div className="text-center text-red-600">{error}</div>
          </div>
        ) : (
          <Table
            headers={[
              'Transaction ID',
              'Project',
              'From',
              'To', 
              'Type',
              'Amount',
              'Value',
              'Status',
              'Date',
              'Actions'
            ]}
            data={filteredTransactions.map(transaction => [
              <div key={transaction.transaction_id} className="font-mono text-xs">
                {transaction.transaction_id.substring(0, 20)}...
              </div>,
              <div>
                <div className="font-medium">{transaction.project_name}</div>
                <div className="text-xs text-gray-500">{transaction.project_id}</div>
              </div>,
              <div>
                <div className="font-medium">{transaction.from_username}</div>
                <div className="text-xs text-gray-500">{transaction.from_email}</div>
              </div>,
              <div>
                <div className="font-medium">{transaction.to_username}</div>
                <div className="text-xs text-gray-500">{transaction.to_email}</div>
              </div>,
              getTransactionTypeBadge(transaction.transaction_type),
              <div className="text-right font-medium">
                {transaction.token_amount.toLocaleString()} tokens
              </div>,
              <div className="text-right font-medium">
                ${transaction.total_value.toLocaleString()}
              </div>,
              getStatusBadge(transaction.status),
              <div className="text-sm">
                {new Date(transaction.created_at).toLocaleDateString()}
              </div>,
              <div className="flex space-x-2">
                {transaction.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedTransaction(transaction);
                        setShowApprovalModal(true);
                      }}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedTransaction(transaction);
                        setShowRejectModal(true);
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      Reject
                    </Button>
                  </>
                )}
                {transaction.status !== 'pending' && (
                  <span className="text-xs text-gray-500">
                    {transaction.approved_at ? 
                      `Processed: ${new Date(transaction.approved_at).toLocaleDateString()}` : 
                      'No action needed'
                    }
                  </span>
                )}
              </div>
            ])}
          />
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </Card>

      {/* Approval Modal */}
      <Modal
        isOpen={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        title="Approve Transaction"
      >
        <div className="space-y-4">
          <p>Are you sure you want to approve this transaction?</p>
          
          {selectedTransaction && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Transaction ID:</span>
                  <p className="font-mono">{selectedTransaction.transaction_id}</p>
                </div>
                <div>
                  <span className="font-medium">Project:</span>
                  <p>{selectedTransaction.project_name}</p>
                </div>
                <div>
                  <span className="font-medium">From:</span>
                  <p>{selectedTransaction.from_username}</p>
                </div>
                <div>
                  <span className="font-medium">To:</span>
                  <p>{selectedTransaction.to_username}</p>
                </div>
                <div>
                  <span className="font-medium">Amount:</span>
                  <p>{selectedTransaction.token_amount} tokens</p>
                </div>
                <div>
                  <span className="font-medium">Value:</span>
                  <p>${selectedTransaction.total_value.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setShowApprovalModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => selectedTransaction && handleApprove(selectedTransaction.transaction_id)}
              className="bg-green-600 hover:bg-green-700"
            >
              Approve Transaction
            </Button>
          </div>
        </div>
      </Modal>

      {/* Rejection Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setRejectReason('');
        }}
        title="Reject Transaction"
      >
        <div className="space-y-4">
          <p>Please provide a reason for rejecting this transaction:</p>
          
          {selectedTransaction && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Transaction ID:</span>
                  <p className="font-mono">{selectedTransaction.transaction_id}</p>
                </div>
                <div>
                  <span className="font-medium">Project:</span>
                  <p>{selectedTransaction.project_name}</p>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rejection Reason
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Please explain why this transaction is being rejected..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              required
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowRejectModal(false);
                setRejectReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => selectedTransaction && handleReject(selectedTransaction.transaction_id)}
              className="bg-red-600 hover:bg-red-700"
              disabled={!rejectReason.trim()}
            >
              Reject Transaction
            </Button>
          </div>
        </div>
      </Modal>

      {/* Toast */}
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ show: false, message: '', type: 'success' })}
      />
    </div>
  );
}