import React from 'react';
import { 
  LayoutDashboard, 
  CreditCard, 
  Package, 
  Boxes, 
  ShoppingBag, 
  TrendingUp, 
  Users as UsersIcon, 
  Truck, 
  RotateCcw, 
  BarChart2, 
  UserCheck, 
  Settings, 
  LogOut, 
  X,
  Shield
} from 'lucide-react';
import { NavItem, UserAccount } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  currentUser?: UserAccount | null;
}

export const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', iconName: 'LayoutDashboard' },
  { id: 'pos', label: 'Point of Sale', iconName: 'CreditCard' },
  { id: 'products', label: 'Products', iconName: 'Package' },
  { id: 'inventory', label: 'Inventory', iconName: 'Boxes' },
  { id: 'purchases', label: 'Purchases', iconName: 'ShoppingBag' },
  { id: 'sales', label: 'Sales', iconName: 'TrendingUp' },
  { id: 'customers', label: 'Customers', iconName: 'Users' },
  { id: 'suppliers', label: 'Suppliers', iconName: 'Truck' },
  { id: 'returns', label: 'Returns', iconName: 'RotateCcw' },
  { id: 'reports', label: 'Reports', iconName: 'BarChart2' },
  { id: 'users', label: 'Users', iconName: 'UserCheck' },
  { id: 'settings', label: 'Settings', iconName: 'Settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpenMobile,
  onCloseMobile,
  onLogout,
  currentUser
}) => {
  const renderIcon = (name: string) => {
    switch (name) {
      case 'LayoutDashboard':
        return <LayoutDashboard className="w-4 h-4" />;
      case 'CreditCard':
        return <CreditCard className="w-4 h-4" />;
      case 'Package':
        return <Package className="w-4 h-4" />;
      case 'Boxes':
        return <Boxes className="w-4 h-4" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-4 h-4" />;
      case 'TrendingUp':
        return <TrendingUp className="w-4 h-4" />;
      case 'Users':
        return <UsersIcon className="w-4 h-4" />;
      case 'Truck':
        return <Truck className="w-4 h-4" />;
      case 'RotateCcw':
        return <RotateCcw className="w-4 h-4" />;
      case 'BarChart2':
        return <BarChart2 className="w-4 h-4" />;
      case 'UserCheck':
        return <UserCheck className="w-4 h-4" />;
      case 'Settings':
        return <Settings className="w-4 h-4" />;
      default:
        return <LayoutDashboard className="w-4 h-4" />;
    }
  };

  const content = (
    <div className="h-full flex flex-col justify-between p-4 bg-zinc-950 border-r border-zinc-800/80 w-56 text-zinc-100 overflow-y-auto">
      <div>
        {/* Brand header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-900 px-2 pt-1">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Apple Village" className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 shrink-0" />
            <div>
              <span className="font-semibold text-sm tracking-tight text-zinc-100 block leading-none">
                Apple Village
              </span>
              <span className="text-[10px] text-zinc-500 block mt-0.5 font-medium">Inventory & POS</span>
            </div>
          </div>
          {isOpenMobile && (
            <button
              id="close-mobile-sidenav-btn"
              onClick={onCloseMobile}
              className="md:hidden text-zinc-400 hover:text-zinc-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className="space-y-0.5">
          <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Navigation Menu
          </div>
          {navItems
            .filter((item) => {
              if (currentUser?.role === 'Sales Staff') {
                const adminOnlyTabs = ['purchases', 'suppliers', 'reports', 'users', 'settings'];
                return !adminOnlyTabs.includes(item.id);
              }
              return true; // Admins see all tabs
            })
            .map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-zinc-800/80 text-zinc-100 shadow-sm font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
                  }`}
                >
                  {renderIcon(item.iconName)}
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>
      </div>

      {/* User Profile Card & Sign Out */}
      <div className="pt-4 border-t border-zinc-900 space-y-2">
        {currentUser && (
          <div className="p-2.5 bg-zinc-900/60 border border-zinc-800/80 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                currentUser.role === 'Admin' ? 'bg-indigo-950 text-indigo-300' : 'bg-emerald-950 text-emerald-300'
              }`}>
                {currentUser.role === 'Admin' ? <Shield className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-zinc-200 truncate">{currentUser.fullName || currentUser.username}</p>
                <p className="text-[10px] text-zinc-500 font-mono">@{currentUser.username}</p>
              </div>
            </div>
          </div>
        )}

        <button
          id="nav-item-logout"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-rose-400 hover:bg-rose-950/20 transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-rose-500/80" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidenav */}
      <aside id="desktop-sidenav" className="hidden md:block h-screen sticky top-0 shrink-0">
        {content}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            id="mobile-sidenav-backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
