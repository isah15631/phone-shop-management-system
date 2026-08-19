import React from 'react';
import { X, Printer, CheckCircle2, Phone, MapPin, Receipt, Share2 } from 'lucide-react';
import { SaleRecord } from '../../types';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: SaleRecord | null;
  onNewSale?: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  sale,
  onNewSale,
}) => {
  if (!isOpen || !sale) return null;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  const formattedDate = new Date(sale.createdAt).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[92vh]">
        
        {/* Modal Top Action Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950/60 no-print">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>Transaction Processed Successfully</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Paper Area */}
        <div id="printable-receipt" className="p-6 bg-white text-zinc-900 overflow-y-auto font-mono text-xs space-y-4 flex-1 select-text">
          
          {/* Store Header */}
          <div className="text-center space-y-1 pb-3 border-b border-zinc-300">
            <h2 className="text-base font-bold tracking-tight text-black uppercase">
              Apple Village
            </h2>
            <p className="text-[11px] text-zinc-600">Mobile Phones & Accessories Hub</p>
            <p className="text-[10px] text-zinc-500">
              14 Computer Village, Ikeja, Lagos, Nigeria
            </p>
            <p className="text-[10px] text-zinc-500">Tel: +234 803 000 1122</p>
          </div>

          {/* Receipt Invoice Meta */}
          <div className="text-[11px] space-y-1 py-1 border-b border-zinc-200">
            <div className="flex justify-between">
              <span className="text-zinc-500">Invoice No:</span>
              <span className="font-bold">{sale.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Date & Time:</span>
              <span>{formattedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Cashier:</span>
              <span>{sale.cashierName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Customer:</span>
              <span className="font-medium">{sale.customerName}</span>
            </div>
            {sale.customerPhone && sale.customerPhone !== 'N/A' && (
              <div className="flex justify-between">
                <span className="text-zinc-500">Phone:</span>
                <span>{sale.customerPhone}</span>
              </div>
            )}
          </div>

          {/* Line Items Table */}
          <div className="space-y-2 py-1">
            <div className="flex justify-between text-[10px] font-bold text-zinc-500 border-b border-zinc-200 pb-1">
              <span className="w-1/2">ITEM</span>
              <span className="w-1/6 text-center">QTY</span>
              <span className="w-1/3 text-right">AMOUNT</span>
            </div>

            {sale.items.map((item, idx) => (
              <div key={idx} className="space-y-0.5 text-[11px]">
                <div className="flex justify-between font-medium">
                  <span className="w-1/2 break-words pr-1 text-black">{item.productName}</span>
                  <span className="w-1/6 text-center">{item.quantity}</span>
                  <span className="w-1/3 text-right font-bold">{formatNaira(item.totalPrice)}</span>
                </div>
                <div className="text-[10px] text-zinc-500 pl-1">
                  @ {formatNaira(item.unitPrice)} each {item.sku ? `(${item.sku})` : ''}
                </div>
              </div>
            ))}
          </div>

          {/* Calculation Breakdown */}
          <div className="pt-2 border-t border-zinc-300 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-zinc-600">Subtotal:</span>
              <span>{formatNaira(sale.subtotal)}</span>
            </div>

            {sale.discountAmount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Discount ({sale.discountType}):</span>
                <span>-{formatNaira(sale.discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-sm font-extrabold text-black pt-1.5 border-t border-zinc-400">
              <span>TOTAL PAID:</span>
              <span>{formatNaira(sale.totalAmount)}</span>
            </div>
          </div>

          {/* Payment Method Details */}
          <div className="py-2 px-3 bg-zinc-100 rounded-lg text-[11px] space-y-1 border border-zinc-200">
            <div className="flex justify-between font-medium">
              <span className="text-zinc-600">Payment Method:</span>
              <span className="uppercase font-bold text-black">{sale.paymentMethod}</span>
            </div>

            {sale.paymentMethod === 'Cash' && sale.amountTendered !== undefined && (
              <>
                <div className="flex justify-between text-zinc-600">
                  <span>Cash Received:</span>
                  <span>{formatNaira(sale.amountTendered)}</span>
                </div>
                <div className="flex justify-between font-bold text-black pt-0.5 border-t border-zinc-300">
                  <span>Change Given:</span>
                  <span>{formatNaira(sale.changeGiven || 0)}</span>
                </div>
              </>
            )}
          </div>

          {/* Footer Barcode / Thank you message */}
          <div className="text-center pt-3 border-t border-zinc-200 text-[10px] text-zinc-500 space-y-1">
            <p className="font-semibold text-zinc-800">Thank you for your business!</p>
            <p>Goods purchased in good condition are subject to store return policy.</p>
            <p className="font-mono text-[9px] text-zinc-400 pt-1">*** END OF OFFICIAL RECEIPT ***</p>
          </div>

        </div>

        {/* Modal Bottom Action Footer */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950/60 flex items-center justify-between gap-2 no-print">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            {onNewSale && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNewSale();
                }}
                className="px-3 py-2 text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-800 hover:bg-zinc-700 rounded-xl border border-zinc-700 transition-colors cursor-pointer"
              >
                New Sale
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
