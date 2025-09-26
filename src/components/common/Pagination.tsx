import React from 'react';
import { Button } from '@/components/ui/Button';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (itemsPerPage: number) => void;
  className?: string;
}

const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  className = '',
}) => {
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getVisiblePageNumbers = () => {
    const delta = 2; // Show 2 pages before and after current page
    const range = [];
    const rangeWithDots = [];

    // Calculate the range of page numbers to show
    const startPage = Math.max(2, currentPage - delta);
    const endPage = Math.min(totalPages - 1, currentPage + delta);

    for (let i = startPage; i <= endPage; i++) {
      range.push(i);
    }

    // Add first page
    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    // Add the calculated range
    rangeWithDots.push(...range);

    // Add last page
    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    // Remove duplicates and return
    return rangeWithDots.filter((item, index, arr) => {
      if (item === '...') return true;
      return arr.indexOf(item) === index;
    });
  };

  // Don't render pagination if there's only one page or no items
  if (totalPages <= 1) {
    return totalItems > 0 ? (
      <div className={`flex justify-between items-center mt-6 ${className}`}>
        <div className="text-sm text-gray-700">
          Showing {totalItems} {totalItems === 1 ? 'result' : 'results'}
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="items-per-page" className="text-sm text-gray-700">
            Show:
          </label>
          <select
            id="items-per-page"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {ITEMS_PER_PAGE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
    ) : null;
  }

  return (
    <div className={`flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 ${className}`}>
      {/* Results info and items per page selector */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="text-sm text-gray-700">
          Showing {startItem} to {endItem} of {totalItems} results
        </div>
        
        <div className="flex items-center gap-2">
          <label htmlFor="items-per-page-main" className="text-sm text-gray-700">
            Show:
          </label>
          <select
            id="items-per-page-main"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {ITEMS_PER_PAGE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pagination controls */}
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1"
        >
          Previous
        </Button>

        <div className="flex gap-1">
          {getVisiblePageNumbers().map((pageNumber, index) => {
            if (pageNumber === '...') {
              return (
                <span 
                  key={`dots-${index}`} 
                  className="px-3 py-1 text-gray-500 select-none"
                >
                  ...
                </span>
              );
            }

            const page = pageNumber as number;
            const isCurrentPage = currentPage === page;
            
            return (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                disabled={isCurrentPage}
                className={`px-3 py-1 text-sm rounded transition-colors min-w-[2.5rem] ${
                  isCurrentPage
                    ? 'bg-blue-600 text-white cursor-default'
                    : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1"
        >
          Next
        </Button>
      </div>
    </div>
  );
};  