'use client';

import Link from 'next/link';
import { Token } from '@/types/index.types';
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/constants';

interface TokenCardProps {
  token: Token;
}

const TokenCard = ({ token }: TokenCardProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-200">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {token.project_name || `Project ${token.project_id}`}
            </h3>
            <p className="text-sm text-gray-500">Token ID: {token.token_id}</p>
          </div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[token.status]}`}>
            {STATUS_LABELS[token.status]}
          </span>
        </div>

        {/* Description */}
        {token.project_description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {token.project_description}
          </p>
        )}

        {/* Token Details */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Amount</span>
            <span className="text-sm text-gray-900">{formatNumber(token.amount)} tokens</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Price per Token</span>
            <span className="text-sm text-gray-900">{formatCurrency(token.price_per_token)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Total Value</span>
            <span className="text-lg font-semibold text-green-600">{formatCurrency(token.total_value)}</span>
          </div>
          
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>Purchased</span>
            <span>{formatDate(token.created_at)}</span>
          </div>
        </div>

        {/* Blockchain Hash */}
        {token.blockchain_hash && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-700">Blockchain Hash</span>
              <button
                onClick={() => navigator.clipboard.writeText(token.blockchain_hash!)}
                className="text-xs text-indigo-600 hover:text-indigo-800"
              >
                Copy
              </button>
            </div>
            <p className="text-xs text-gray-600 font-mono mt-1 break-all">
              {token.blockchain_hash}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <Link
            href={`/projects/${token.project_id}`}
            className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-800"
          >
            View Project Details
            <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TokenCard;