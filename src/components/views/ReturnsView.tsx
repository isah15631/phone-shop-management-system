import React, { useState, useEffect } from 'react';
import { 
  RotateCcw, 
  Search, 
  Filter, 
  Plus, 
  Printer, 
  CheckCircle2, 
  AlertTriangle, 
  Package, 
  DollarSign, 
  Calendar, 
  FileText,
  Banknote,
  Building,
  CreditCard,
  User
} from 'lucide-react';
import { ReturnRecord, SaleRecord, Product, StockMovement, ProductCategory } from '../../types';
import { INITIAL_RETURNS } from '../../data/returnsData';
import { INITIAL_SALES } from '../../data/salesData';
import { INITIAL_PRODUCTS } from '../../data/productsData';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/stockMovementsData';
import { ReturnSlipModal } from '../returns/ReturnSlipModal';
import { ReturnFormModal } from '../returns/ReturnFormModal';

export const ReturnsView: React.FC = () => {
  const [returnsList, setReturnsList] = useState<ReturnRecord[]>([]);
  const [salesList, setSalesList] = useState<SaleRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      Promise.all([
        api.getReturns(),
        api.getSales(),
        api.getProducts(),
      ]).then(([returnsData, salesData, productsData]) => {
        setReturnsList(returnsData);
        setSalesList(salesData);
        setProducts(productsData);
        setIsLoading(false);
      }).catch(err => {
        console.error('Failed to load ReturnsView data:', err);
        setIsLoading(false);
      });
    });
  }, []);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('All');

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedReturnForSlip, setSelectedReturnForSlip] = useState<ReturnRecord | null>(null);
  const [isSlipModalOpen, setIsSlipModalOpen] = useState(false);

  // Sync handled per-operation via API

  // Handle Save New Return
  const handleSaveNewReturn = (
    newReturn: ReturnRecord,
    restockedItemsList: { productId: string; qty: number }[]
  ) => {
    const timestamp = new Date().toISOString();

    // LOGIC TO SAVE VIA API
    import('../../api').then(({ api }) => {
      // 1. CREATE RETURN IN DB
      api.createReturn(newReturn)
        .then(saved => setReturnsList((prev) => [saved, ...prev]))
        .catch(err => console.error('Failed to create return record:', err));

      // 2. UPDATE PRODUCT STOCK FOR RESTOCKED ITEMS
      if (restockedItemsList.length > 0) {
        const updatedProducts = products.map((prod) => {
          const matchRestock = restockedItemsList.find((r) => r.productId === prod.id);
          if (matchRestock) {
            return {
              ...prod,
              currentQuantity: prod.currentQuantity + matchRestock.qty,
            };
          }
          return prod;
        });

        restockedItemsList.forEach(restockItem => {
          const prodToUpdate = updatedProducts.find(p => p.id === restockItem.productId);
          if (prodToUpdate) {
            api.updateProduct(prodToUpdate.id, prodToUpdate).catch(err => console.error('Failed to update product stock:', err));
          }
        });

        setProducts(updatedProducts);

        // 3. LOG STOCK MOVEMENTS IN DB
        restockedItemsList.forEach((item) => {
          const liveProd = products.find((p) => p.id === item.productId);
          const qtyBefore = liveProd ? liveProd.currentQuantity : 0;
          const qtyAfter = qtyBefore + item.qty;
          const movement: StockMovement = {
            id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            productId: item.productId,
            productName: liveProd ? liveProd.name : 'Returned Product',
            sku: liveProd ? liveProd.sku : 'N/A',
            category: (liveProd ? liveProd.category : 'Other accessories') as ProductCategory,
            brand: liveProd ? liveProd.brand : 'Generic',
            type: 'IN',
            quantityChange: item.qty,
            quantityBefore: qtyBefore,
            quantityAfter: qtyAfter,
            reason: 'Customer Return',
            referenceId: newReturn.returnNumber,
            notes: `Return Voucher ${newReturn.returnNumber} from sale ${newReturn.invoiceNumber}`,
            performedBy: 'Store Cashier',
            timestamp,
          };
          api.createStockMovement(movement).catch(err => console.error('Failed to log stock movement:', err));
        });
      }
    });

    // Close Form Modal & Open Slip Modal
    setIsFormModalOpen(false);
    setSelectedReturnForSlip(newReturn);
    setIsSlipModalOpen(true);
  };

  // Filtered Returns
  const filteredReturns = returnsList.filter((r) => {
    if (selectedMethod !== 'All' && r.refundMethod !== selectedMethod) return false;

    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    return (
      r.returnNumber.toLowerCase().includes(term) ||
      r.invoiceNumber.toLowerCase().includes(term) ||
      r.customerName.toLowerCase().includes(term) ||
      r.itemsSummary.toLowerCase().includes(term) ||
      r.reason.toLowerCase().includes(term)
    );
  });

  // Calculate Metrics
  const totalReturnsCount = returnsList.length;
  const totalRefundAmount = returnsList.reduce((acc, r) => acc + r.totalRefundAmount, 0);

  const totalRestockedUnits = returnsList.reduce((acc, r) => {
    const restockedCount = r.items
      .filter((i) => i.restockToInventory)
      .reduce((sum, i) => sum + i.quantityReturned, 0);
    return acc + restockedCount;
  }, 0);

  const totalDefectiveUnits = returnsList.reduce((acc, r) => {
    const defectiveCount = r.items
      .filter((i) => !i.restockToInventory)
      .reduce((sum, i) => sum + i.quantityReturned, 0);
    return acc + defectiveCount;
  }, 0);

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div id="returns-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100 flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-zinc-400" />
            Product Returns & Refund Management
          </h1>
          <p className="text-xs text-zinc-400">
            Process customer returns, adjust inventory stock levels, issue refunds, and print official vouchers
          </p>
        </div>

        <button
          onClick={() => setIsFormModalOpen(true)}
          className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Return</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Returns Processed</span>
          <p className="text-xl font-medium text-zinc-100">{totalReturnsCount} returns</p>
          <p className="text-[10px] text-zinc-500">Historical return logs</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Value Refunded</span>
          <p className="text-xl font-medium text-rose-400">{formatNaira(totalRefundAmount)}</p>
          <p className="text-[10px] text-zinc-500">Refund payouts issued</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Restocked Units</span>
          <p className="text-xl font-medium text-emerald-400">{totalRestockedUnits} units</p>
          <p className="text-[10px] text-zinc-500">Returned to active stock</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Defective / Quarantine Units</span>
          <p className="text-xl font-medium text-amber-400">{totalDefectiveUnits} units</p>
          <p className="text-[10px] text-zinc-500">Not restocked / Warranty</p>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            id="returns-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search return # (e.g. RET-2026-001), original invoice #, customer name, or item..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="All">All Refund Methods</option>
            <option value="Cash">Cash Refund</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Store Credit">Store Credit</option>
          </select>
        </div>
      </div>

      {/* Returns Records Directory Table */}
      <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                <th className="py-3 px-4">Return # & Date</th>
                <th className="py-3 px-3">Original Invoice</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Returned Items</th>
                <th className="py-3 px-3">Reason</th>
                <th className="py-3 px-3 text-right">Refund Paid (₦)</th>
                <th className="py-3 px-3 text-center">Refund Method</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
              {filteredReturns.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RotateCcw className="w-6 h-6 text-zinc-600" />
                      <p>No product return records found matching your filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredReturns.map((r) => {
                  const dateFormatted = new Date(r.createdAt).toLocaleString();

                  return (
                    <tr key={r.id} className="hover:bg-zinc-800/30 transition-colors">
                      
                      {/* Return # & Date */}
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-zinc-100">{r.returnNumber}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{dateFormatted}</div>
                      </td>

                      {/* Original Invoice */}
                      <td className="py-3 px-3 font-mono font-medium text-zinc-300">
                        {r.invoiceNumber}
                      </td>

                      {/* Customer */}
                      <td className="py-3 px-3 font-medium text-zinc-200">
                        {r.customerName}
                      </td>

                      {/* Items */}
                      <td className="py-3 px-3 max-w-[200px]">
                        <div className="truncate text-zinc-200" title={r.itemsSummary}>
                          {r.itemsSummary}
                        </div>
                        <div className="text-[10px] text-zinc-500">
                          {r.items.filter((i) => i.restockToInventory).length > 0 ? (
                            <span className="text-emerald-400 font-medium">Restocked to Stock</span>
                          ) : (
                            <span className="text-amber-400 font-medium">Defective / Quarantined</span>
                          )}
                        </div>
                      </td>

                      {/* Reason */}
                      <td className="py-3 px-3 text-zinc-300 max-w-[160px] truncate" title={r.reason}>
                        {r.reason}
                      </td>

                      {/* Refund Amount */}
                      <td className="py-3 px-3 text-right font-bold text-rose-400 font-mono">
                        {formatNaira(r.totalRefundAmount)}
                      </td>

                      {/* Refund Method */}
                      <td className="py-3 px-3 text-center">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700 inline-flex items-center gap-1">
                          {r.refundMethod === 'Cash' && <Banknote className="w-3 h-3 text-zinc-400" />}
                          {r.refundMethod === 'Bank Transfer' && <Building className="w-3 h-3 text-zinc-400" />}
                          {r.refundMethod === 'Store Credit' && <CreditCard className="w-3 h-3 text-zinc-400" />}
                          {r.refundMethod}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <button
                          title="View & Print Return Voucher"
                          onClick={() => {
                            setSelectedReturnForSlip(r);
                            setIsSlipModalOpen(true);
                          }}
                          className="px-2.5 py-1 text-[11px] font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg border border-zinc-700 transition-colors cursor-pointer flex items-center justify-end gap-1 ml-auto"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Voucher</span>
                        </button>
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
      <ReturnFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        sales={salesList}
        onSaveReturn={handleSaveNewReturn}
      />

      {/* Slip Modal */}
      <ReturnSlipModal
        isOpen={isSlipModalOpen}
        onClose={() => setIsSlipModalOpen(false)}
        returnRecord={selectedReturnForSlip}
      />

    </div>
  );
};
