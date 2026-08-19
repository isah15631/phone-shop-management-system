import React from 'react';
import { Menu, LogOut, Shield, UserCheck, KeyRound } from 'lucide-react';
import { UserAccount } from '../types';

interface HeaderProps {
  activeTabTitle: string;
  onOpenMobileNav: () => void;
  onLogout: () => void;
  currentUser: UserAccount;
  onNavigateToUsers?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTabTitle,
  onOpenMobileNav,
  onLogout,
  currentUser,
  onNavigateToUsers
}) => {
  return (
    <header id="dashboard-header" className="h-14 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          id="mobile-menu-toggle-btn"
          onClick={onOpenMobileNav}
          className="md:hidden p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 rounded-lg transition-colors"
          aria-label="Open side menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h2 id="header-active-tab-title" className="text-sm font-medium text-zinc-100">
          {activeTabTitle}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        {/* User Role Badge */}
        <div id="header-user-badge" className="flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800">
          <span className={`w-2 h-2 rounded-full ${currentUser.role === 'Admin' ? 'bg-indigo-400' : 'bg-emerald-400'}`} />
          <span className="font-semibold text-zinc-200 truncate max-w-[120px]">
            {currentUser.fullName || currentUser.username}
          </span>
          <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${
            currentUser.role === 'Admin' 
              ? 'bg-indigo-950 text-indigo-300 border border-indigo-800/60' 
              : 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
          }`}>
            {currentUser.role}
          </span>
        </div>

        {/* User Management Quick Link */}
        {onNavigateToUsers && currentUser.role === 'Admin' && (
          <button
            onClick={onNavigateToUsers}
            className="hidden sm:flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 p-1.5 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer"
            title="Manage Users & Passwords"
          >
            <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
          </button>
        )}

        {/* Logout Button */}
        <button
          id="header-logout-btn"
          onClick={onLogout}
          className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium"
          title="Sign out of system"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden md:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
