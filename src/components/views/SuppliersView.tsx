import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Truck, 
  Eye, 
  Edit2, 
  Trash2, 
  Power, 
  Phone, 
  Mail, 
  MapPin, 
  Package, 
  Layers
} from 'lucide-react';
import { Supplier } from '../../types';
import { INITIAL_SUPPLIERS } from '../../data/suppliersData';
import { SupplierFormModal } from '../suppliers/SupplierFormModal';
import { SupplierDetailModal } from '../suppliers/SupplierDetailModal';
import { ConfirmModal } from '../products/ConfirmModal';

export const SuppliersView: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      api.getSuppliers()
        .then(data => {
          setSuppliers(data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to fetch suppliers:", err);
          setIsLoading(false);
        });
    });
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Deactivated'>('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);

  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);
  const [supplierToToggleDeactivate, setSupplierToToggleDeactivate] = useState<Supplier | null>(null);

  // Sync to API handled individually

  // Save add/edit
  const handleSaveSupplier = (supplierToSave: Supplier) => {
    import('../../api').then(({ api }) => {
      const exists = suppliers.some((s) => s.id === supplierToSave.id);
      if (exists) {
        api.updateSupplier(supplierToSave.id, supplierToSave).then(updated => {
          setSuppliers((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        }).catch(err => console.error("Error updating supplier:", err));
      } else {
        api.createSupplier(supplierToSave).then(created => {
          setSuppliers((prev) => [created, ...prev]);
        }).catch(err => console.error("Error creating supplier:", err));
      }
    });
  };

  // Update supplier from detail view
  const handleUpdateSupplier = (updated: Supplier) => {
    setSuppliers((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (viewingSupplier && viewingSupplier.id === updated.id) {
      setViewingSupplier(updated);
    }
  };

  // Confirmed toggle deactivate
  const confirmToggleDeactivate = () => {
    if (!supplierToToggleDeactivate) return;
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === supplierToToggleDeactivate.id
          ? { ...s, isDeactivated: !s.isDeactivated }
          : s
      )
    );
    setSupplierToToggleDeactivate(null);
  };

  // Delete supplier confirmed
  const confirmDeleteSupplier = () => {
    if (!supplierToDelete) return;
    import('../../api').then(({ api }) => {
      api.deleteSupplier(supplierToDelete.id).then(() => {
        setSuppliers((prev) => prev.filter((s) => s.id !== supplierToDelete.id));
        setSupplierToDelete(null);
      }).catch(err => console.error("Error deleting supplier:", err));
    });
  };

  // Filter list
  const filteredSuppliers = suppliers.filter((s) => {
    const matchesStatus =
      filterStatus === 'All'
        ? true
        : filterStatus === 'Active'
        ? !s.isDeactivated
        : s.isDeactivated;

    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesStatus;

    const matchesSearch =
      (s.name || '').toLowerCase().includes(term) ||
      (s.phone || '').toLowerCase().includes(term) ||
      (s.email || '').toLowerCase().includes(term) ||
      (s.address || '').toLowerCase().includes(term) ||
      (s.productsSupplied || []).some((p) => p && p.toLowerCase().includes(term));

    return matchesStatus && matchesSearch;
  });

  // Metrics
  const totalSuppliersCount = suppliers.length;
  const activeSuppliersCount = suppliers.filter((s) => !s.isDeactivated).length;
  const deactivatedSuppliersCount = suppliers.filter((s) => s.isDeactivated).length;
  const totalRestockValue = suppliers.reduce((acc, s) => {
    const sTotal = (s.purchaseHistory || []).reduce((poAcc, po) => poAcc + (po.totalAmount || 0), 0);
    return acc + sTotal;
  }, 0);

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-zinc-400">
        <div className="animate-spin mr-3 rounded-full h-5 w-5 border-t-2 border-b-2 border-zinc-400"></div>
        Loading suppliers from backend...
      </div>
    );
  }

  return (
    <div id="suppliers-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Suppliers Directory</h1>
          <p className="text-xs text-zinc-400">
            Manage phone distributors, accessory vendors, and purchase history
          </p>
        </div>

        <button
          id="add-supplier-btn"
          onClick={() => {
            setEditingSupplier(null);
            setIsFormOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-xl transition-all cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Supplier</span>
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Vendors</span>
          <p className="text-xl font-medium text-zinc-100">{totalSuppliersCount}</p>
          <p className="text-[10px] text-zinc-500">{activeSuppliersCount} active accounts</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Restock Purchases</span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(totalRestockValue)}</p>
          <p className="text-[10px] text-zinc-500">Total volume purchased</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Active Vendors</span>
          <p className="text-xl font-medium text-emerald-400">{activeSuppliersCount}</p>
          <p className="text-[10px] text-zinc-500">Ready for purchase orders</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Deactivated</span>
          <p className="text-xl font-medium text-zinc-400">{deactivatedSuppliersCount}</p>
          <p className="text-[10px] text-zinc-500">Inactive vendor records</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            id="supplier-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search suppliers by name, phone, email, address, or supplied items..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-900/80 p-1 border border-zinc-800 rounded-xl text-xs shrink-0">
          {(['All', 'Active', 'Deactivated'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                filterStatus === st
                  ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                <th className="py-3 px-4">Supplier Name</th>
                <th className="py-3 px-3">Contact Details</th>
                <th className="py-3 px-3">Address</th>
                <th className="py-3 px-3">Products Supplied</th>
                <th className="py-3 px-3">Orders</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Truck className="w-6 h-6 text-zinc-600" />
                      <p>No suppliers found matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((s) => {
                  const poCount = (s.purchaseHistory || []).length;
                  const totalSpent = (s.purchaseHistory || []).reduce(
                    (acc, po) => acc + (po.totalAmount || 0),
                    0
                  );

                  return (
                    <tr
                      key={s.id}
                      className={`hover:bg-zinc-800/30 transition-colors ${
                        s.isDeactivated ? 'opacity-50 bg-zinc-950/20' : ''
                      }`}
                    >
                      {/* Name */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-zinc-100 flex items-center gap-2">
                          <span>{s.name}</span>
                          {s.isDeactivated && (
                            <span className="text-[10px] bg-rose-950/60 text-rose-400 px-1.5 py-0.2 rounded border border-rose-800/40">
                              Inactive
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-3 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-zinc-300 font-mono text-[11px]">
                          <Phone className="w-3 h-3 text-zinc-500 shrink-0" />
                          <span>{s.phone}</span>
                        </div>
                        {s.email && (
                          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                            <Mail className="w-3 h-3 text-zinc-500 shrink-0" />
                            <span className="truncate max-w-[160px]">{s.email}</span>
                          </div>
                        )}
                      </td>

                      {/* Address */}
                      <td className="py-3 px-3 text-zinc-400 max-w-[180px] truncate">
                        {s.address || 'N/A'}
                      </td>

                      {/* Products Supplied */}
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {(s.productsSupplied || []).slice(0, 2).map((p, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded text-[10px] bg-zinc-950 text-zinc-400 border border-zinc-800 truncate"
                            >
                              {p}
                            </span>
                          ))}
                          {(s.productsSupplied || []).length > 2 && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-900 text-zinc-500">
                              +{(s.productsSupplied || []).length - 2} more
                            </span>
                          )}
                          {(!s.productsSupplied || s.productsSupplied.length === 0) && (
                            <span className="text-[10px] text-zinc-500 italic">General Stock</span>
                          )}
                        </div>
                      </td>

                      {/* Orders & Total */}
                      <td className="py-3 px-3">
                        <div className="font-medium text-zinc-200">{poCount} orders</div>
                        <div className="text-[10px] text-zinc-500">{formatNaira(totalSpent)}</div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            title="View Purchase History & Details"
                            onClick={() => setViewingSupplier(s)}
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title="Edit Supplier"
                            onClick={() => {
                              setEditingSupplier(s);
                              setIsFormOpen(true);
                            }}
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title={s.isDeactivated ? 'Reactivate' : 'Deactivate'}
                            onClick={() => setSupplierToToggleDeactivate(s)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              s.isDeactivated
                                ? 'text-emerald-400 hover:bg-emerald-950/30'
                                : 'text-zinc-400 hover:text-amber-400 hover:bg-zinc-800'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title="Delete Supplier"
                            onClick={() => setSupplierToDelete(s)}
                            className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Form Modal */}
      <SupplierFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingSupplier(null);
        }}
        onSave={handleSaveSupplier}
        initialSupplier={editingSupplier}
      />

      {/* Detail & History Modal */}
      <SupplierDetailModal
        supplier={viewingSupplier}
        onClose={() => setViewingSupplier(null)}
        onEdit={(sup) => {
          setEditingSupplier(sup);
          setIsFormOpen(true);
        }}
        onUpdateSupplier={handleUpdateSupplier}
      />

      {/* Confirmation Modal for Deactivation */}
      <ConfirmModal
        isOpen={!!supplierToToggleDeactivate}
        onClose={() => setSupplierToToggleDeactivate(null)}
        onConfirm={confirmToggleDeactivate}
        title={
          supplierToToggleDeactivate?.isDeactivated
            ? 'Reactivate Supplier'
            : 'Deactivate Supplier'
        }
        description={
          supplierToToggleDeactivate?.isDeactivated ? (
            <span>
              Are you sure you want to reactivate{' '}
              <strong className="text-zinc-100 font-medium">
                {supplierToToggleDeactivate?.name}
              </strong>
              ? They will be marked as active for purchase orders.
            </span>
          ) : (
            <span>
              Are you sure you want to deactivate{' '}
              <strong className="text-zinc-100 font-medium">
                {supplierToToggleDeactivate?.name}
              </strong>
              ? Deactivated suppliers remain in history records but are marked inactive.
            </span>
          )
        }
        confirmText={
          supplierToToggleDeactivate?.isDeactivated ? 'Reactivate' : 'Deactivate'
        }
        type={supplierToToggleDeactivate?.isDeactivated ? 'reactivate' : 'deactivate'}
      />

      {/* Confirmation Modal for Deletion */}
      <ConfirmModal
        isOpen={!!supplierToDelete}
        onClose={() => setSupplierToDelete(null)}
        onConfirm={confirmDeleteSupplier}
        title="Delete Supplier"
        description={
          <span>
            Are you sure you want to permanently delete{' '}
            <strong className="text-zinc-100 font-medium">
              {supplierToDelete?.name}
            </strong>
            ? This action cannot be undone and will remove their vendor record.
          </span>
        }
        confirmText="Delete Permanently"
        type="delete"
      />
    </div>
  );
};
