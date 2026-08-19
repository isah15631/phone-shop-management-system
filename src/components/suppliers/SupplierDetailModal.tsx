import React, { useState } from 'react';
import { 
  X, 
  Truck, 
  Phone, 
  Mail, 
  MapPin, 
  Edit3, 
  History, 
  Package, 
  Plus, 
  CheckCircle,
  Clock
} from 'lucide-react';
import { Supplier, PurchaseOrderRecord } from '../../types';

interface SupplierDetailModalProps {
  supplier: Supplier | null;
  onClose: () => void;
  onEdit: (supplier: Supplier) => void;
  onUpdateSupplier: (supplier: Supplier) => void;
}

export const SupplierDetailModal: React.FC<SupplierDetailModalProps> = ({
  supplier,
  onClose,
  onEdit,
  onUpdateSupplier,
}) => {
  const [isAddingPurchase, setIsAddingPurchase] = useState(false);
  const [newPoItems, setNewPoItems] = useState('');
  const [newPoAmount, setNewPoAmount] = useState<number | ''>('');

  if (!supplier) return null;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  const handleAddPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoItems.trim() || !newPoAmount || Number(newPoAmount) <= 0) return;

    const newRecord: PurchaseOrderRecord = {
      id: `po-${Date.now()}`,
      orderNumber: `PO-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      itemsSummary: newPoItems.trim(),
      totalAmount: Number(newPoAmount),
      status: 'Received',
    };

    const updatedSupplier: Supplier = {
      ...supplier,
      purchaseHistory: [newRecord, ...(supplier.purchaseHistory || [])],
    };

    onUpdateSupplier(updatedSupplier);
    setNewPoItems('');
    setNewPoAmount('');
    setIsAddingPurchase(false);
  };

  const totalSpent = (supplier.purchaseHistory || []).reduce(
    (acc, po) => acc + po.totalAmount,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-zinc-400" />
            <h3 className="text-base font-medium truncate">{supplier.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          
          {/* Status & Total Orders */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {supplier.isDeactivated ? (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-rose-950/50 text-rose-400 border border-rose-800/50">
                  Deactivated
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-800/50 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Active Supplier
                </span>
              )}
            </div>

            <span className="text-zinc-400 text-xs">
              Total Business Done: <strong className="text-zinc-100">{formatNaira(totalSpent)}</strong>
            </span>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-zinc-500 font-medium">PHONE</p>
                <a href={`tel:${supplier.phone}`} className="font-mono text-zinc-200 hover:underline truncate block">
                  {supplier.phone}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-zinc-500 font-medium">EMAIL</p>
                <a href={`mailto:${supplier.email}`} className="text-zinc-200 hover:underline truncate block">
                  {supplier.email || 'N/A'}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-zinc-500 font-medium">ADDRESS</p>
                <p className="text-zinc-300 truncate">{supplier.address || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Products Supplied */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5" />
              Products Supplied
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {supplier.productsSupplied && supplier.productsSupplied.length > 0 ? (
                supplier.productsSupplied.map((prod, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 border border-zinc-700/80 text-xs"
                  >
                    {prod}
                  </span>
                ))
              ) : (
                <span className="text-zinc-500">No categories recorded</span>
              )}
            </div>
          </div>

          {/* Purchase History */}
          <div className="space-y-3 pt-3 border-t border-zinc-800/80">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                Purchase History ({supplier.purchaseHistory?.length || 0} Orders)
              </h4>

              <button
                type="button"
                onClick={() => setIsAddingPurchase(!isAddingPurchase)}
                className="text-[11px] text-zinc-300 hover:text-white flex items-center gap-1 bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1 rounded-lg border border-zinc-700 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Log Restock Order</span>
              </button>
            </div>

            {/* Quick Log Purchase Form */}
            {isAddingPurchase && (
              <form onSubmit={handleAddPurchase} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-3">
                <p className="text-[11px] font-medium text-zinc-200">Log New Restock Order</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newPoItems}
                    onChange={(e) => setNewPoItems(e.target.value)}
                    placeholder="e.g. 10x iPhone 13 128GB"
                    className="sm:col-span-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                    required
                  />
                  <input
                    type="number"
                    value={newPoAmount}
                    onChange={(e) => setNewPoAmount(e.target.value ? Number(e.target.value) : '')}
                    placeholder="Total Amount (₦)"
                    className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingPurchase(false)}
                    className="px-3 py-1 text-[11px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 text-[11px] font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-lg cursor-pointer"
                  >
                    Save Order
                  </button>
                </div>
              </form>
            )}

            {/* History Table */}
            <div className="border border-zinc-800/80 bg-zinc-950/40 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-zinc-500 border-b border-zinc-800/80 font-medium">
                      <th className="py-2.5 px-3">PO Number</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Items Purchased</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                    {supplier.purchaseHistory && supplier.purchaseHistory.length > 0 ? (
                      supplier.purchaseHistory.map((po) => (
                        <tr key={po.id} className="hover:bg-zinc-800/30 transition-colors">
                          <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-400">{po.orderNumber}</td>
                          <td className="py-2.5 px-3 text-zinc-400">{po.date}</td>
                          <td className="py-2.5 px-3 text-zinc-200">{po.itemsSummary}</td>
                          <td className="py-2.5 px-3 text-right font-medium text-zinc-100">
                            {formatNaira(po.totalAmount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-zinc-500">
                          No purchase history recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-zinc-800 bg-zinc-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 rounded-xl border border-zinc-800 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(supplier);
            }}
            className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Supplier</span>
          </button>
        </div>

      </div>
    </div>
  );
};
