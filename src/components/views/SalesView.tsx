import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  Search, 
  Filter, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Calendar, 
  Eye, 
  Printer, 
  RotateCcw, 
  AlertCircle,
  CreditCard,
  Banknote,
  Building,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { SaleRecord, Product, Customer, StockMovement } from '../../types';
import { INITIAL_SALES } from '../../data/salesData';
import { INITIAL_PRODUCTS } from '../../data/productsData';
import { INITIAL_CUSTOMERS } from '../../data/customersData';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/stockMovementsData';
import { ReceiptModal } from '../pos/ReceiptModal';
import { ConfirmModal } from '../products/ConfirmModal';

export const SalesView: React.FC = () => {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      Promise.all([
        api.getSales(),
        api.getProducts(),
        api.getCustomers(),
      ]).then(([salesData, productsData, customersData]) => {
        setSales(salesData);
        setProducts(productsData);
        setCustomers(customersData);
        setIsLoading(false);
      }).catch(err => {
        console.error('Failed to load SalesView data:', err);
        setIsLoading(false);
      });
    });
  }, []);

  // Search and Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('Completed');

  // Modal States
  const [selectedSaleForReceipt, setSelectedSaleForReceipt] = useState<SaleRecord | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // Refund Confirm Modal State
  const [saleToRefund, setSaleToRefund] = useState<SaleRecord | null>(null);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);

  // Sync handled per-operation via API

  // Handle Refund Execution
  const handleConfirmRefund = () => {
    if (!saleToRefund) return;

    const timestamp = new Date().toISOString();

    // 1. REVERT STOCK IN PRODUCTS LIST
    const updatedProductsList = products.map((prod) => {
      const matchItem = saleToRefund.items.find((i) => i.productId === prod.id);
      if (matchItem) {
        return {
          ...prod,
          currentQuantity: prod.currentQuantity + matchItem.quantity,
        };
      }
      return prod;
    });

    // 2. MARK SALE AS REFUNDED
    const updatedSalesList = sales.map((s) =>
      s.id === saleToRefund.id ? { ...s, status: 'Refunded' as const } : s
    );

    // 3. UPDATE CUSTOMER PURCHASE HISTORY STATUS (local update only)
    const updatedCustomersList = customers.map((c) => {
      if (c.id === saleToRefund.customerId) {
        const updatedHistory = (c.purchaseHistory || []).map((ph) =>
          ph.id === saleToRefund.id || ph.invoiceNumber === saleToRefund.invoiceNumber
            ? { ...ph, status: 'Refunded' as const }
            : ph
        );
        return { ...c, purchaseHistory: updatedHistory };
      }
      return c;
    });

    // 4. LOG STOCK MOVEMENT ENTRIES via API
    import('../../api').then(({ api }) => {
      const refundMovements: StockMovement[] = saleToRefund.items.map((item) => {
        const liveProd = products.find((p) => p.id === item.productId);
        const qtyBefore = liveProd ? liveProd.currentQuantity : 0;
        const qtyAfter = qtyBefore + item.quantity;
        return {
          id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: item.productId,
          productName: item.productName,
          sku: item.sku || (liveProd ? liveProd.sku : 'N/A'),
          category: (item.category as any) || (liveProd ? liveProd.category : 'Other accessories'),
          brand: liveProd ? liveProd.brand : 'Generic',
          type: 'IN' as const,
          quantityChange: item.quantity,
          quantityBefore: qtyBefore,
          quantityAfter: qtyAfter,
          reason: 'Customer Return',
          referenceId: saleToRefund.invoiceNumber,
          notes: `Refunded transaction for ${saleToRefund.customerName}`,
          performedBy: 'Store Cashier',
          timestamp,
        };
      });

      // Update refunded products stock in DB
      updatedProductsList.forEach(prod => {
        if (saleToRefund.items.some(i => i.productId === prod.id)) {
          api.updateProduct(prod.id, prod).catch(err => console.error('Error updating stock for refund:', err));
        }
      });

      // Mark sale as refunded in DB
      api.updateSale(saleToRefund.id, { ...saleToRefund, status: 'Refunded' })
        .catch(err => console.error('Error marking sale refunded:', err));

      // Log stock movements in DB
      refundMovements.forEach(m => {
        api.createStockMovement(m).catch(err => console.error('Error creating stock movement:', err));
      });
    });

    setProducts(updatedProductsList);
    setSales(updatedSalesList);
    setCustomers(updatedCustomersList);

    setIsRefundModalOpen(false);
    setSaleToRefund(null);
  };

  // Filtered Sales
  const filteredSales = sales.filter((s) => {
    // Status Filter
    if (selectedStatus !== 'All' && s.status !== selectedStatus) return false;

    // Payment Filter
    if (selectedPayment !== 'All' && s.paymentMethod !== selectedPayment) return false;

    // Search term
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    return (
      s.invoiceNumber.toLowerCase().includes(term) ||
      s.customerName.toLowerCase().includes(term) ||
      (s.customerPhone && s.customerPhone.toLowerCase().includes(term)) ||
      s.itemsSummary.toLowerCase().includes(term) ||
      s.cashierName.toLowerCase().includes(term)
    );
  });

  // Calculate Sales Metrics
  const completedSales = sales.filter((s) => s.status === 'Completed');

  const totalSalesRevenue = completedSales.reduce((acc, s) => acc + s.totalAmount, 0);

  const totalGrossProfit = completedSales.reduce((acc, s) => acc + s.profit, 0);

  const totalItemsSold = completedSales.reduce((acc, s) => {
    const itemCount = s.items.reduce((iAcc, i) => iAcc + i.quantity, 0);
    return acc + itemCount;
  }, 0);

  const avgOrderValue = completedSales.length > 0
    ? Math.round(totalSalesRevenue / completedSales.length)
    : 0;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div id="sales-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Sales Transactions & Receipts History</h1>
          <p className="text-xs text-zinc-400">
            View completed sales orders, analyze gross profit margins, re-print customer receipts, or process returns
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Sales Revenue</span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(totalSalesRevenue)}</p>
          <p className="text-[10px] text-zinc-500">{completedSales.length} completed transactions</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Gross Profit Margin</span>
          <p className="text-xl font-medium text-emerald-400">{formatNaira(totalGrossProfit)}</p>
          <p className="text-[10px] text-zinc-500">
            {totalSalesRevenue > 0
              ? `${((totalGrossProfit / totalSalesRevenue) * 100).toFixed(1)}% profit margin`
              : '0% margin'}
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Volume Units Sold</span>
          <p className="text-xl font-medium text-zinc-100">{totalItemsSold} units</p>
          <p className="text-[10px] text-zinc-500">Phones & accessories dispensed</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Average Sale Order Value</span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(avgOrderValue)}</p>
          <p className="text-[10px] text-zinc-500">Average revenue per invoice</p>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            id="sales-history-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by invoice # (e.g. INV-2026-104), customer name, phone, or item title..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          
          {/* Payment Method Filter */}
          <select
            value={selectedPayment}
            onChange={(e) => setSelectedPayment(e.target.value)}
            className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="All">All Payment Methods</option>
            <option value="Cash">Cash</option>
            <option value="POS Card">POS Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed Sales</option>
            <option value="Refunded">Refunded / Returned</option>
          </select>

        </div>

      </div>

      {/* Sales Transactions Directory Table */}
      <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                <th className="py-3 px-4">Invoice # & Date</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Items Summary</th>
                <th className="py-3 px-3 text-center">Payment Method</th>
                <th className="py-3 px-3 text-right">Amount (₦)</th>
                <th className="py-3 px-3 text-right">Est. Profit (₦)</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Receipt className="w-6 h-6 text-zinc-600" />
                      <p>No sales transaction logs found matching your filter options.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => {
                  const isRefunded = s.status === 'Refunded';
                  const dateFormatted = new Date(s.createdAt).toLocaleString();

                  return (
                    <tr key={s.id} className="hover:bg-zinc-800/30 transition-colors">
                      
                      {/* Invoice & Date */}
                      <td className="py-3 px-4">
                        <div className="font-mono font-medium text-zinc-100">{s.invoiceNumber}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{dateFormatted}</div>
                      </td>

                      {/* Customer */}
                      <td className="py-3 px-3">
                        <div className="font-medium text-zinc-200">{s.customerName}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{s.customerPhone || 'N/A'}</div>
                      </td>

                      {/* Items Summary */}
                      <td className="py-3 px-3 max-w-[220px]">
                        <div className="truncate text-zinc-200" title={s.itemsSummary}>
                          {s.itemsSummary}
                        </div>
                        <div className="text-[10px] text-zinc-500">
                          {s.items.length} item(s) • Cashier: {s.cashierName}
                        </div>
                      </td>

                      {/* Payment Method */}
                      <td className="py-3 px-3 text-center">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700 inline-flex items-center gap-1">
                          {s.paymentMethod === 'Cash' && <Banknote className="w-3 h-3 text-zinc-400" />}
                          {s.paymentMethod === 'POS Card' && <CreditCard className="w-3 h-3 text-zinc-400" />}
                          {s.paymentMethod === 'Bank Transfer' && <Building className="w-3 h-3 text-zinc-400" />}
                          {s.paymentMethod}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-3 text-right font-semibold text-zinc-100">
                        {formatNaira(s.totalAmount)}
                      </td>

                      {/* Estimated Profit */}
                      <td className="py-3 px-3 text-right font-medium text-emerald-400 font-mono">
                        {isRefunded ? '₦0' : formatNaira(s.profit)}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-center">
                        {isRefunded ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-rose-950/60 text-rose-400 border border-rose-800/60 inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" />
                            Refunded
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-800/50 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Completed
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          {/* View & Print Receipt */}
                          <button
                            title="View & Print Official Receipt"
                            onClick={() => {
                              setSelectedSaleForReceipt(s);
                              setIsReceiptModalOpen(true);
                            }}
                            className="px-2.5 py-1 text-[11px] font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg border border-zinc-700 transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Receipt</span>
                          </button>

                          {/* Process Refund */}
                          {!isRefunded && (
                            <button
                              title="Process Refund & Restock Items"
                              onClick={() => {
                                setSaleToRefund(s);
                                setIsRefundModalOpen(true);
                              }}
                              className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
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

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        sale={selectedSaleForReceipt}
      />

      {/* Refund Confirmation Modal */}
      <ConfirmModal
        isOpen={isRefundModalOpen}
        onClose={() => {
          setIsRefundModalOpen(false);
          setSaleToRefund(null);
        }}
        onConfirm={handleConfirmRefund}
        title="Process Sale Refund & Stock Return"
        description={
          saleToRefund ? (
            <span>
              Are you sure you want to process a full refund for invoice{' '}
              <strong className="text-zinc-100 font-mono font-bold">{saleToRefund.invoiceNumber}</strong>?
              This will automatically restock {saleToRefund.items.length} product(s) back into active inventory
              and log a customer return movement.
            </span>
          ) : (
            'Confirm refund operation?'
          )
        }
        confirmText="Confirm Refund & Restock"
        type="deactivate"
      />

    </div>
  );
};
