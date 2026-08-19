import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  DollarSign, 
  ShoppingBag, 
  Calendar, 
  Edit3, 
  Trash2, 
  Power, 
  Eye, 
  UserCheck, 
  UserX,
  Filter,
  CheckCircle2,
  XCircle,
  RotateCcw
} from 'lucide-react';
import { Customer } from '../../types';
import { INITIAL_CUSTOMERS } from '../../data/customersData';
import { CustomerFormModal } from '../customers/CustomerFormModal';
import { CustomerDetailModal } from '../customers/CustomerDetailModal';
import { ConfirmModal } from '../products/ConfirmModal';

export const CustomersView: React.FC = () => {
  // Load customer state from localStorage or fallback to INITIAL_CUSTOMERS
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      api.getCustomers()
        .then(data => {
          setCustomers(data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to fetch customers:", err);
          setIsLoading(false);
        });
    });
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Registered' | 'WalkIn'>('All');
  const [statusFilter, setStatusFilter] = useState<'Active' | 'Deactivated' | 'All'>('Active');

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    customer: Customer | null;
    actionType: 'delete' | 'deactivate' | 'reactivate';
  }>({
    isOpen: false,
    customer: null,
    actionType: 'deactivate',
  });

  // Sync to API handled individually

  // Handle Add or Edit save
  const handleSaveCustomer = (customerToSave: Customer) => {
    import('../../api').then(({ api }) => {
      const exists = customers.some((c) => c.id === customerToSave.id);
      if (exists) {
        api.updateCustomer(customerToSave.id, customerToSave).then(updated => {
          setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        }).catch(err => console.error("Error updating customer:", err));
      } else {
        api.createCustomer(customerToSave).then(created => {
          setCustomers((prev) => [created, ...prev]);
        }).catch(err => console.error("Error creating customer:", err));
      }
    });
  };

  // Toggle Deactivation
  const handleToggleDeactivate = (customer: Customer) => {
    setConfirmState({
      isOpen: true,
      customer,
      actionType: customer.isDeactivated ? 'reactivate' : 'deactivate',
    });
  };

  // Delete Customer
  const handleDeleteCustomer = (customer: Customer) => {
    setConfirmState({
      isOpen: true,
      customer,
      actionType: 'delete',
    });
  };

  // Confirm Modal Execution
  const handleConfirmAction = () => {
    const { customer, actionType } = confirmState;
    if (!customer) return;

    if (actionType === 'delete') {
      setCustomers((prev) => prev.filter((c) => c.id !== customer.id));
    } else if (actionType === 'deactivate') {
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, isDeactivated: true } : c))
      );
    } else if (actionType === 'reactivate') {
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, isDeactivated: false } : c))
      );
    }

    setConfirmState({ isOpen: false, customer: null, actionType: 'deactivate' });
  };

  // Filtered List
  const filteredCustomers = customers.filter((c) => {
    // Status Filter
    if (statusFilter === 'Active' && c.isDeactivated) return false;
    if (statusFilter === 'Deactivated' && !c.isDeactivated) return false;

    // Type Filter
    if (typeFilter === 'Registered' && c.isWalkIn) return false;
    if (typeFilter === 'WalkIn' && !c.isWalkIn) return false;

    // Search Term
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    return (
      c.name.toLowerCase().includes(term) ||
      c.phone.toLowerCase().includes(term) ||
      (c.email && c.email.toLowerCase().includes(term)) ||
      (c.address && c.address.toLowerCase().includes(term))
    );
  });

  // Calculate Metrics
  const activeCustomers = customers.filter((c) => !c.isDeactivated);
  const totalRegisteredCount = activeCustomers.filter((c) => !c.isWalkIn).length;
  
  const totalVolumeSpent = activeCustomers.reduce((acc, c) => {
    const custSpent = c.purchaseHistory
      ? c.purchaseHistory
          .filter((s) => s.status === 'Completed')
          .reduce((sAcc, s) => sAcc + s.totalAmount, 0)
      : 0;
    return acc + custSpent;
  }, 0);

  const avgSpentPerCust = totalRegisteredCount > 0
    ? Math.round(totalVolumeSpent / totalRegisteredCount)
    : 0;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-zinc-400">
        <div className="animate-spin mr-3 rounded-full h-5 w-5 border-t-2 border-b-2 border-zinc-400"></div>
        Loading customers from backend...
      </div>
    );
  }

  return (
    <div id="customers-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Customer Relationship & Sales Records</h1>
          <p className="text-xs text-zinc-400">
            Register clients, track individual lifetime spending, phone contact info, and manage walk-in counter sales
          </p>
        </div>

        <button
          id="register-new-customer-btn"
          onClick={() => {
            setEditingCustomer(null);
            setIsFormModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-xl transition-all cursor-pointer shadow-xs shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Customer</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Registered Clients</span>
          <p className="text-xl font-medium text-zinc-100">{totalRegisteredCount}</p>
          <p className="text-[10px] text-zinc-500">Active accounts with phone & address</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Customer Volume</span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(totalVolumeSpent)}</p>
          <p className="text-[10px] text-zinc-500">Across all registered & walk-in orders</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Avg Spend per Registered Client</span>
          <p className="text-xl font-medium text-emerald-400">{formatNaira(avgSpentPerCust)}</p>
          <p className="text-[10px] text-zinc-500">Average lifetime client revenue</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Walk-In Counter System</span>
          <p className="text-xl font-medium text-zinc-100">Enabled</p>
          <p className="text-[10px] text-zinc-500">Supports anonymous casual checkout</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            id="customer-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search customer by name, phone number (e.g. 0803...), email, or city..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          
          {/* Type Filter */}
          <div className="flex items-center gap-1 bg-zinc-900/80 p-1 border border-zinc-800 rounded-xl shrink-0">
            {(['All', 'Registered', 'WalkIn'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  typeFilter === t
                    ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t === 'WalkIn' ? 'Walk-in' : t}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-zinc-900/80 p-1 border border-zinc-800 rounded-xl shrink-0">
            {(['Active', 'Deactivated', 'All'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

        </div>

      </div>

      {/* Customer Directory Table */}
      <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-3">Phone Number</th>
                <th className="py-3 px-3">Email / Location</th>
                <th className="py-3 px-3 text-center">Orders Count</th>
                <th className="py-3 px-3 text-right">Total Spent (₦)</th>
                <th className="py-3 px-3">Last Purchase</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="w-6 h-6 text-zinc-600" />
                      <p>No customer records found matching your search and filter criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => {
                  const history = c.purchaseHistory || [];
                  const totalSpent = history
                    .filter((s) => s.status === 'Completed')
                    .reduce((acc, s) => acc + s.totalAmount, 0);

                  const ordersCount = history.length;

                  const lastDate = history.length > 0
                    ? [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date
                    : 'Never';

                  return (
                    <tr key={c.id} className="hover:bg-zinc-800/30 transition-colors">
                      {/* Name */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-100">{c.name}</span>
                          {c.isWalkIn && (
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                              Walk-in
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-3 px-3 font-mono text-[11px] text-zinc-300">
                        {c.phone}
                      </td>

                      {/* Email / Address */}
                      <td className="py-3 px-3 max-w-[200px]">
                        {c.email && <div className="text-zinc-200 truncate">{c.email}</div>}
                        <div className="text-[10px] text-zinc-500 truncate" title={c.address}>
                          {c.address || 'N/A'}
                        </div>
                      </td>

                      {/* Orders Count */}
                      <td className="py-3 px-3 text-center font-mono font-medium">
                        {ordersCount}
                      </td>

                      {/* Total Spent */}
                      <td className="py-3 px-3 text-right font-semibold text-zinc-100">
                        {formatNaira(totalSpent)}
                      </td>

                      {/* Last Purchase */}
                      <td className="py-3 px-3 text-zinc-400 font-mono text-[11px]">
                        {lastDate}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-center">
                        {c.isDeactivated ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-rose-950/50 text-rose-400 border border-rose-800/50">
                            Deactivated
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-800/50">
                            Active
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          
                          {/* View Detail / Purchase History */}
                          <button
                            title="View Profile & Purchase History"
                            onClick={() => setViewingCustomer(c)}
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Customer */}
                          <button
                            title="Edit Customer Details"
                            onClick={() => {
                              setEditingCustomer(c);
                              setIsFormModalOpen(true);
                            }}
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Toggle Deactivation */}
                          {!c.isWalkIn && (
                            <button
                              title={c.isDeactivated ? 'Reactivate Customer' : 'Deactivate Customer'}
                              onClick={() => handleToggleDeactivate(c)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                c.isDeactivated
                                  ? 'text-emerald-400 hover:bg-emerald-950/40'
                                  : 'text-zinc-400 hover:text-amber-400 hover:bg-amber-950/30'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Delete Customer */}
                          {!c.isWalkIn && (
                            <button
                              title="Delete Customer Record"
                              onClick={() => handleDeleteCustomer(c)}
                              className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      <CustomerFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveCustomer}
        customerToEdit={editingCustomer}
      />

      {/* Customer Detail Modal */}
      <CustomerDetailModal
        customer={viewingCustomer}
        onClose={() => setViewingCustomer(null)}
      />

      {/* Confirm Action Modal */}
      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, customer: null, actionType: 'deactivate' })}
        onConfirm={handleConfirmAction}
        title={
          confirmState.actionType === 'delete'
            ? 'Delete Customer Record'
            : confirmState.actionType === 'deactivate'
            ? 'Deactivate Customer'
            : 'Reactivate Customer'
        }
        description={
          confirmState.actionType === 'delete' ? (
            <span>
              Are you sure you want to permanently delete customer record{' '}
              <strong className="text-zinc-100 font-medium">{confirmState.customer?.name}</strong>?
              This will remove them from the active directory.
            </span>
          ) : confirmState.actionType === 'deactivate' ? (
            <span>
              Are you sure you want to deactivate customer{' '}
              <strong className="text-zinc-100 font-medium">{confirmState.customer?.name}</strong>?
              Deactivated customers won't show up in active POS customer lookups.
            </span>
          ) : (
            <span>
              Reactivate customer{' '}
              <strong className="text-zinc-100 font-medium">{confirmState.customer?.name}</strong>?
            </span>
          )
        }
        confirmText={
          confirmState.actionType === 'delete'
            ? 'Delete Customer'
            : confirmState.actionType === 'deactivate'
            ? 'Deactivate'
            : 'Reactivate'
        }
        type={confirmState.actionType}
      />

    </div>
  );
};
