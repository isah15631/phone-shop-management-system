import React, { useState } from 'react';
import { Sidebar, navItems } from './Sidebar';
import { Header } from './Header';
import { DashboardView } from './views/DashboardView';
import { PosView } from './views/PosView';
import { ProductsView } from './views/ProductsView';
import { InventoryView } from './views/InventoryView';
import { PurchasesView } from './views/PurchasesView';
import { SalesView } from './views/SalesView';
import { CustomersView } from './views/CustomersView';
import { SuppliersView } from './views/SuppliersView';
import { ReturnsView } from './views/ReturnsView';
import { ReportsView } from './views/ReportsView';
import { UsersView } from './views/UsersView';
import { SettingsView } from './views/SettingsView';
import { ErrorBoundary } from './ErrorBoundary';
import { UserAccount } from '../types';

interface DashboardProps {
  currentUser: UserAccount;
  onLogout: () => void;
  onUserUpdated: (user: UserAccount) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ currentUser, onLogout, onUserUpdated }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const activeNavItem = navItems.find((item) => item.id === activeTab);
  const activeTabTitle = activeNavItem ? activeNavItem.label : 'Dashboard';

  const adminOnlyTabs = ['purchases', 'suppliers', 'reports', 'users', 'settings'];

  const renderActiveView = () => {
    // Role-based access control guard
    if (currentUser?.role === 'Sales Staff' && adminOnlyTabs.includes(activeTab)) {
      return (
        <div className="p-8 max-w-lg mx-auto text-center space-y-4 my-12 bg-zinc-900/60 border border-zinc-800 rounded-2xl">
          <div className="w-12 h-12 rounded-2xl bg-rose-950/60 border border-rose-800 flex items-center justify-center text-rose-400 mx-auto">
            <span className="font-bold text-xl">🔒</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-100">Access Restricted</h2>
            <p className="text-xs text-zinc-400 mt-1">
              You are signed in as <span className="font-semibold text-emerald-400">Sales Staff</span>. The requested view requires <span className="font-semibold text-indigo-400">Administrator</span> permissions.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('pos')}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-bold rounded-xl cursor-pointer"
          >
            Go to POS Terminal
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <DashboardView onNavigate={setActiveTab} />;
      case 'pos':
        return <PosView />;
      case 'products':
        return <ProductsView />;
      case 'inventory':
        return <InventoryView />;
      case 'purchases':
        return <PurchasesView />;
      case 'sales':
        return <SalesView />;
      case 'customers':
        return <CustomersView />;
      case 'suppliers':
        return <SuppliersView />;
      case 'returns':
        return <ReturnsView />;
      case 'reports':
        return <ReportsView />;
      case 'users':
        return <UsersView currentUser={currentUser} onUserUpdated={onUserUpdated} />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans selection:bg-zinc-800 selection:text-zinc-100">
      {/* Side Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
        onLogout={onLogout}
        currentUser={currentUser}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTabTitle={activeTabTitle}
          onOpenMobileNav={() => setIsOpenMobile(true)}
          onLogout={onLogout}
          currentUser={currentUser}
          onNavigateToUsers={() => setActiveTab('users')}
        />

        <main className="flex-1 bg-zinc-950 overflow-y-auto">
          <ErrorBoundary key={activeTab}>
            {renderActiveView()}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};
