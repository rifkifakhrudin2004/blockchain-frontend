'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import {
  HomeIcon,
  CubeTransparentIcon,
  CreditCardIcon,
  ArrowsRightLeftIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  UsersIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onClose }) => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  if (!user) return null;

  const adminMenuItems = [
    { name: 'Dashboard', href: '/dashboard/admin', icon: HomeIcon },
    { name: 'My Projects', href: '/dashboard/admin/projects', icon: CubeTransparentIcon },
    // { name: 'Create Project', href: '/dashboard/admin/projects/create', icon: CubeTransparentIcon },
    { name: 'Transactions', href: '/dashboard/admin/transactions', icon: ArrowsRightLeftIcon },
    { name: 'Profit Distribution', href: '/dashboard/admin/profits', icon: CurrencyDollarIcon },
  ];

  const userMenuItems = [
    { name: 'Dashboard', href: '/dashboard/user', icon: HomeIcon },
    { name: 'Browse Projects', href: '/dashboard/user/projects', icon: CubeTransparentIcon },
    { name: 'My Tokens', href: '/dashboard/user/tokens', icon: CreditCardIcon },
    { name: 'My Profits', href: '/dashboard/user/profits', icon: CurrencyDollarIcon },
  ];

  const menuItems = user.role === 'admin' ? adminMenuItems : userMenuItems;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-50 z-20 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <div className={cn(
        'fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex flex-col h-full pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {user.role === 'admin' ? 'Admin Panel' : 'User Panel'}
            </h2>
          </div>
          
          <nav className="mt-8 flex-1 px-2 space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'group flex items-center px-2 py-2 text-sm font-medium rounded-md',
                    isActive
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                  onClick={() => onClose?.()}
                >
                  <item.icon
                    className={cn(
                      'mr-3 h-5 w-5',
                      isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Logout Button - closer to menu items */}
          <div className="px-2 mt-4 mb-6">
            <div className="border border-red-200 rounded-lg bg-red-50">
              <button
                onClick={handleLogout}
                className="group flex items-center w-full px-3 py-3 text-sm font-medium rounded-lg text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors duration-200"
              >
                <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5 text-red-500 group-hover:text-red-600" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};