import React from 'react';
import { 
  X, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  DollarSign, 
  ShoppingBag, 
  Receipt, 
  Printer, 
  CreditCard,
  UserCheck
} from 'lucide-react';
import { Customer } from '../../types';

interface CustomerDetailModalProps {
  customer: Customer | null;
  onClose: () => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  onClose,
}) => {
  if (!customer) return null;

  const history = customer.purchaseHistory || [];

  const totalSpent = history
    .filter((s) => s.status === 'Completed')
    .reduce((acc, s) => acc + s.totalAmount, 0);

  const totalSalesCount = history.length;

  const lastPurchaseDate = history.length > 0
    ? [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date
    : 'No purchases yet';

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-zinc-800/80 rounded-xl border border-zinc-700/60 text-zinc-200">
              {customer.isWalkIn ? <UserCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-medium text-zinc-100">{customer.name}</h3>
                {customer.isWalkIn ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                    Walk-in Account
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
                    Registered
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400">
                Customer account details & purchase transaction history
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          
          {/* Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-zinc-950/60 border border-zinc-800 rounded-xl">
            <div className="space-y-1">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-zinc-400" />
                Total Spent
              </span>
              <p className="text-lg font-semibold text-zinc-100">{formatNaira(totalSpent)}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1">
                <ShoppingBag className="w-3 h-3 text-zinc-400" />
                Total Orders
              </span>
              <p className="text-lg font-semibold text-zinc-100">{totalSalesCount} sales</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1">
                <Calendar className="w-3 h-3 text-zinc-400" />
                Last Purchase Date
              </span>
              <p className="text-sm font-semibold text-zinc-200 mt-1">{lastPurchaseDate}</p>
            </div>
          </div>

          {/* Contact Details Card */}
          <div className="p-3.5 bg-zinc-950/40 border border-zinc-800/80 rounded-xl space-y-2">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Contact & Location Info
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-zinc-300">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <div>
                  <span className="text-[10px] text-zinc-500 block">Phone</span>
                  <span className="font-mono font-medium">{customer.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <div>
                  <span className="text-[10px] text-zinc-500 block">Email</span>
                  <span>{customer.email || 'Not provided'}</span>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-2 pt-1 border-t border-zinc-800/60">
                <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-zinc-500 block">Address</span>
                  <span>{customer.address || 'In-store / Counter'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Purchase History */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Receipt className="w-3.5 h-3.5 text-zinc-400" />
                Purchase & Sales History ({totalSalesCount})
              </span>
            </h4>

            <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-zinc-500 border-b border-zinc-800/80 font-medium">
                      <th className="py-2.5 px-3">Invoice #</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Items Purchased</th>
                      <th className="py-2.5 px-3 text-center">Payment</th>
                      <th className="py-2.5 px-3 text-right">Amount (₦)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-zinc-500">
                          No sales transactions logged for this customer yet.
                        </td>
                      </tr>
                    ) : (
                      history.map((s) => (
                        <tr key={s.id} className="hover:bg-zinc-800/20">
                          <td className="py-2.5 px-3 font-mono font-medium text-zinc-100">
                            {s.invoiceNumber}
                          </td>
                          <td className="py-2.5 px-3 text-zinc-400 font-mono text-[11px]">
                            {s.date}
                          </td>
                          <td className="py-2.5 px-3 max-w-[200px]">
                            <div className="truncate text-zinc-200" title={s.itemsSummary}>
                              {s.itemsSummary}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="px-2 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-300">
                              {s.paymentMethod}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-medium text-zinc-100">
                            {formatNaira(s.totalAmount)}
                          </td>
                        </tr>
                      ))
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
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
          >
            Close Profile
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Customer Statement</span>
          </button>
        </div>

      </div>
    </div>
  );
};
