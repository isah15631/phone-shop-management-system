import React from 'react';
import { X, Printer, CheckCircle2, RotateCcw, Building, Banknote, CreditCard } from 'lucide-react';
import { ReturnRecord } from '../../types';

interface ReturnSlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  returnRecord: ReturnRecord | null;
}

export const ReturnSlipModal: React.FC<ReturnSlipModalProps> = ({
  isOpen,
  onClose,
  returnRecord,
}) => {
  if (!isOpen || !returnRecord) return null;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  const formattedDate = new Date(returnRecord.createdAt).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950/60 no-print">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-medium">
            <RotateCcw className="w-4 h-4" />
            <span>Customer Return & Refund Slip</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Paper Area */}
        <div id="printable-return-slip" className="p-6 bg-white text-zinc-900 overflow-y-auto font-mono text-xs space-y-4 flex-1 select-text">
          
          {/* Store Header */}
          <div className="text-center space-y-1 pb-3 border-b border-zinc-300">
            <h2 className="text-base font-bold tracking-tight text-black uppercase">
              Apple Village
            </h2>
            <p className="text-[11px] text-zinc-600">OFFICIAL RETURN & REFUND VOUCHER</p>
            <p className="text-[10px] text-zinc-500">14 Computer Village, Ikeja, Lagos, Nigeria</p>
            <p className="text-[10px] text-zinc-500">Tel: +234 803 000 1122</p>
          </div>

          {/* Return Voucher Meta */}
          <div className="text-[11px] space-y-1 py-1 border-b border-zinc-200">
            <div className="flex justify-between">
              <span className="text-zinc-500">Return Voucher #:</span>
              <span className="font-bold text-black">{returnRecord.returnNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Original Invoice #:</span>
              <span className="font-bold text-zinc-800">{returnRecord.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Date Processed:</span>
              <span>{formattedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Customer:</span>
              <span className="font-medium">{returnRecord.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Processed By:</span>
              <span>{returnRecord.processedBy}</span>
            </div>
          </div>

          {/* Reason Section */}
          <div className="p-2.5 bg-zinc-100 rounded-lg border border-zinc-200 text-[11px] space-y-0.5">
            <span className="text-zinc-500 font-semibold block text-[10px] uppercase">Return Reason:</span>
            <p className="text-zinc-900 font-medium">{returnRecord.reason}</p>
            {returnRecord.notes && (
              <p className="text-zinc-600 text-[10px] pt-1 border-t border-zinc-200 mt-1">
                Notes: {returnRecord.notes}
              </p>
            )}
          </div>

          {/* Returned Items Table */}
          <div className="space-y-2 py-1">
            <div className="flex justify-between text-[10px] font-bold text-zinc-500 border-b border-zinc-200 pb-1">
              <span className="w-1/2">RETURNED ITEM</span>
              <span className="w-1/6 text-center">QTY</span>
              <span className="w-1/3 text-right">REFUND</span>
            </div>

            {returnRecord.items.map((item, idx) => (
              <div key={idx} className="space-y-0.5 text-[11px]">
                <div className="flex justify-between font-medium">
                  <span className="w-1/2 break-words pr-1 text-black">{item.productName}</span>
                  <span className="w-1/6 text-center">{item.quantityReturned}</span>
                  <span className="w-1/3 text-right font-bold">{formatNaira(item.totalRefundAmount)}</span>
                </div>
                <div className="text-[10px] text-zinc-500 pl-1 flex items-center justify-between">
                  <span>Condition: {item.condition}</span>
                  <span className={item.restockToInventory ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                    {item.restockToInventory ? 'Restocked' : 'Not Restocked'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Refund Breakdown */}
          <div className="pt-2 border-t border-zinc-300 text-[11px] space-y-1">
            <div className="flex justify-between text-sm font-extrabold text-black pt-1">
              <span>TOTAL REFUND PAID:</span>
              <span className="text-rose-700">{formatNaira(returnRecord.totalRefundAmount)}</span>
            </div>
            <div className="flex justify-between text-[11px] pt-1 text-zinc-600">
              <span>Refund Payment Method:</span>
              <span className="font-bold text-black uppercase">{returnRecord.refundMethod}</span>
            </div>
          </div>

          {/* Footer Signatures */}
          <div className="pt-6 border-t border-zinc-200 text-[10px] text-zinc-500 space-y-4">
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="border-t border-dashed border-zinc-400 pt-1 text-center">
                <span>Customer Signature</span>
              </div>
              <div className="border-t border-dashed border-zinc-400 pt-1 text-center">
                <span>Authorized Signature</span>
              </div>
            </div>
            <p className="text-center font-mono text-[9px] text-zinc-400">
              *** END OF RETURN VOUCHER ***
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950/60 flex items-center justify-between no-print">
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
            className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Return Voucher</span>
          </button>
        </div>

      </div>
    </div>
  );
};
