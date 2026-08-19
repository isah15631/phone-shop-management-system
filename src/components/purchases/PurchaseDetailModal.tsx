import React from 'react';
import { 
  X, 
  ShoppingBag, 
  Calendar, 
  Truck, 
  CheckCircle, 
  Tag, 
  Printer, 
  FileText 
} from 'lucide-react';
import { PurchaseRecord, Supplier } from '../../types';

interface PurchaseDetailModalProps {
  purchase: PurchaseRecord | null;
  onClose: () => void;
  supplier?: Supplier;
}

export const PurchaseDetailModal: React.FC<PurchaseDetailModalProps> = ({
  purchase,
  onClose,
  supplier,
}) => {
  if (!purchase) return null;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  const totalItemsCount = purchase.items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-zinc-800/80 rounded-xl border border-zinc-700/60">
              <ShoppingBag className="w-5 h-5 text-zinc-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-medium font-mono text-zinc-100">
                  {purchase.referenceNumber}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                    purchase.status === 'Completed'
                      ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/50'
                      : purchase.status === 'Pending'
                      ? 'bg-amber-950/50 text-amber-400 border-amber-800/50'
                      : 'bg-rose-950/50 text-rose-400 border-rose-800/50'
                  }`}
                >
                  {purchase.status}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Purchase record details & itemized restock summary
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          
          {/* Supplier & Date Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-zinc-950/60 border border-zinc-800 rounded-xl">
            <div className="space-y-1">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1">
                <Truck className="w-3 h-3 text-zinc-400" />
                Supplier
              </span>
              <p className="font-medium text-zinc-100 text-sm">{purchase.supplierName}</p>
              {supplier && (
                <div className="text-[11px] text-zinc-400 space-y-0.5">
                  <p>Tel: {supplier.phone}</p>
                  {supplier.email && <p>Email: {supplier.email}</p>}
                </div>
              )}
            </div>

            <div className="space-y-1 sm:text-right">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1 sm:justify-end">
                <Calendar className="w-3 h-3 text-zinc-400" />
                Purchase Date
              </span>
              <p className="font-medium text-zinc-100 text-sm">{purchase.purchaseDate}</p>
              <p className="text-[11px] text-zinc-400">Total Units Received: <strong className="text-zinc-200">{totalItemsCount}</strong></p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              Itemized Products Breakdown
            </h4>

            <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-zinc-500 border-b border-zinc-800/80 font-medium">
                      <th className="py-2.5 px-3">Product Name</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Cost (₦)</th>
                      <th className="py-2.5 px-3 text-right">Subtotal (₦)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                    {purchase.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-zinc-800/20">
                        <td className="py-2.5 px-3 font-medium text-zinc-100">
                          {item.productName}
                          {item.sku && <div className="text-[10px] text-zinc-500 font-mono">{item.sku}</div>}
                        </td>
                        <td className="py-2.5 px-3 text-zinc-400">{item.category || 'N/A'}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-medium">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right text-zinc-300">{formatNaira(item.costPrice)}</td>
                        <td className="py-2.5 px-3 text-right font-medium text-zinc-100">
                          {formatNaira(item.totalPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Notes */}
          {purchase.notes && (
            <div className="p-3 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-zinc-300 space-y-1">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Purchase Remarks</span>
              <p className="text-xs leading-relaxed">{purchase.notes}</p>
            </div>
          )}

          {/* Total Summary Box */}
          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-zinc-400 text-xs">Grand Total Paid</span>
              <p className="text-xs text-zinc-500">Includes all line items & taxes</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-semibold text-zinc-100">{formatNaira(purchase.totalAmount)}</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-zinc-800 bg-zinc-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>

      </div>
    </div>
  );
};
