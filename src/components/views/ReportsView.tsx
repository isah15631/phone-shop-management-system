import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  Users, 
  DollarSign, 
  Calendar, 
  Filter, 
  Printer, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight, 
  Search, 
  Building, 
  Award, 
  FileText, 
  Percent,
  PieChart,
  Layers,
  ArrowRight,
  ShieldAlert,
  ArrowUpDown,
  Loader
} from 'lucide-react';
import { Product, SaleRecord, PurchaseRecord, Customer, Supplier, StockMovement } from '../../types';
import { INITIAL_PRODUCTS } from '../../data/productsData';
import { INITIAL_SALES } from '../../data/salesData';
import { INITIAL_PURCHASES } from '../../data/purchasesData';
import { INITIAL_CUSTOMERS } from '../../data/customersData';
import { INITIAL_SUPPLIERS } from '../../data/suppliersData';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/stockMovementsData';

type MainReportTab = 'sales' | 'stock' | 'purchases' | 'profit' | 'customers';
type TimePeriod = 'today' | 'week' | 'month' | 'all' | 'custom';
type StockSubTab = 'all' | 'low' | 'out' | 'valuation' | 'movements';

export const ReportsView: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<MainReportTab>('sales');
  
  // Time Period State
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Stock Sub-tab State
  const [stockSubTab, setStockSubTab] = useState<StockSubTab>('all');

  // Search State for Tables
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      Promise.all([
        api.getProducts(),
        api.getSales(),
        api.getPurchases(),
        api.getCustomers(),
        api.getSuppliers(),
        api.getStockMovements(),
      ]).then(([productsData, salesData, purchasesData, customersData, suppliersData, movementsData]) => {
        setProducts(productsData);
        setSales(salesData);
        setPurchases(purchasesData);
        setCustomers(customersData);
        setSuppliers(suppliersData);
        setStockMovements(movementsData);
        setIsLoading(false);
      }).catch(err => {
        console.error('Failed to load ReportsView data:', err);
        setIsLoading(false);
      });
    });
  }, []);

  // Helper formatting function
  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  // Helper date filter predicate
  const filterByDate = (dateString: string) => {
    if (!dateString) return true;
    const itemDate = new Date(dateString);
    const now = new Date();

    if (timePeriod === 'today') {
      return itemDate.toDateString() === now.toDateString();
    }
    if (timePeriod === 'week') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      return itemDate >= sevenDaysAgo;
    }
    if (timePeriod === 'month') {
      return (
        itemDate.getMonth() === now.getMonth() &&
        itemDate.getFullYear() === now.getFullYear()
      );
    }
    if (timePeriod === 'custom') {
      if (startDate) {
        const start = new Date(startDate);
        if (itemDate < start) return false;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        if (itemDate > end) return false;
      }
      return true;
    }
    return true; // 'all'
  };

  // ---------------- FILTERED DATASETS ----------------
  const filteredSales = useMemo(() => {
    return sales.filter((s) => s.status === 'Completed' && filterByDate(s.createdAt));
  }, [sales, timePeriod, startDate, endDate]);

  const filteredPurchases = useMemo(() => {
    return purchases.filter((p) => filterByDate(p.createdAt || p.purchaseDate));
  }, [purchases, timePeriod, startDate, endDate]);

  const filteredMovements = useMemo(() => {
    return stockMovements.filter((m) => filterByDate(m.timestamp));
  }, [stockMovements, timePeriod, startDate, endDate]);

  // ---------------- SALES & PROFIT ANALYTICS ----------------
  const totalSalesRevenue = useMemo(() => {
    return filteredSales.reduce((sum, s) => sum + s.totalAmount, 0);
  }, [filteredSales]);

  const totalSalesCount = filteredSales.length;

  const totalGrossProfit = useMemo(() => {
    return filteredSales.reduce((sum, s) => sum + s.profit, 0);
  }, [filteredSales]);

  const totalSalesCost = useMemo(() => {
    return filteredSales.reduce((sum, s) => sum + (s.costTotal || 0), 0);
  }, [filteredSales]);

  const overallProfitMargin = totalSalesRevenue > 0
    ? ((totalGrossProfit / totalSalesRevenue) * 100).toFixed(1)
    : '0';

  // Best Selling Products Calculation
  const bestSellingProducts = useMemo(() => {
    const map: Record<
      string,
      {
        id: string;
        name: string;
        sku?: string;
        category?: string;
        qtySold: number;
        revenue: number;
        cost: number;
        profit: number;
      }
    > = {};

    filteredSales.forEach((s) => {
      s.items.forEach((item) => {
        if (!map[item.productId]) {
          map[item.productId] = {
            id: item.productId,
            name: item.productName,
            sku: item.sku,
            category: item.category,
            qtySold: 0,
            revenue: 0,
            cost: 0,
            profit: 0,
          };
        }
        const itemCost = (item.costPrice || 0) * item.quantity;
        map[item.productId].qtySold += item.quantity;
        map[item.productId].revenue += item.totalPrice;
        map[item.productId].cost += itemCost;
        map[item.productId].profit += item.totalPrice - itemCost;
      });
    });

    return Object.values(map).sort((a, b) => b.qtySold - a.qtySold);
  }, [filteredSales]);

  // ---------------- STOCK METRICS ----------------
  const totalInventoryCount = products.length;
  const activeProducts = products.filter((p) => !p.isDeactivated);

  const lowStockProducts = activeProducts.filter(
    (p) => p.currentQuantity <= p.minStockLevel && p.currentQuantity > 0
  );

  const outOfStockProducts = activeProducts.filter((p) => p.currentQuantity === 0);

  const totalStockCostValuation = activeProducts.reduce(
    (sum, p) => sum + p.costPrice * p.currentQuantity,
    0
  );

  const totalStockRetailValuation = activeProducts.reduce(
    (sum, p) => sum + p.sellingPrice * p.currentQuantity,
    0
  );

  const totalPotentialProfitInStock = totalStockRetailValuation - totalStockCostValuation;

  // ---------------- PURCHASE METRICS ----------------
  const totalPurchaseSpend = useMemo(() => {
    return filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0);
  }, [filteredPurchases]);

  const supplierPurchaseSummary = useMemo(() => {
    const map: Record<
      string,
      {
        supplierId: string;
        supplierName: string;
        purchaseCount: number;
        totalSpent: number;
        lastPurchaseDate: string;
      }
    > = {};

    suppliers.forEach((sup) => {
      map[sup.id] = {
        supplierId: sup.id,
        supplierName: sup.name,
        purchaseCount: 0,
        totalSpent: 0,
        lastPurchaseDate: 'N/A',
      };
    });

    filteredPurchases.forEach((p) => {
      if (!map[p.supplierId]) {
        map[p.supplierId] = {
          supplierId: p.supplierId,
          supplierName: p.supplierName,
          purchaseCount: 0,
          totalSpent: 0,
          lastPurchaseDate: p.purchaseDate,
        };
      }
      map[p.supplierId].purchaseCount += 1;
      map[p.supplierId].totalSpent += p.totalAmount;
      if (p.purchaseDate > map[p.supplierId].lastPurchaseDate || map[p.supplierId].lastPurchaseDate === 'N/A') {
        map[p.supplierId].lastPurchaseDate = p.purchaseDate;
      }
    });

    return Object.values(map).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [suppliers, filteredPurchases]);

  // ---------------- CUSTOMER METRICS ----------------
  const topCustomers = useMemo(() => {
    const map: Record<
      string,
      {
        id: string;
        name: string;
        phone: string;
        totalSpent: number;
        orderCount: number;
        lastOrderDate: string;
      }
    > = {};

    customers.forEach((c) => {
      const cHistory = c.purchaseHistory || [];
      map[c.id] = {
        id: c.id,
        name: c.name,
        phone: c.phone,
        totalSpent: cHistory.reduce((s, p) => s + (p.status === 'Completed' ? p.totalAmount : 0), 0),
        orderCount: cHistory.filter((p) => p.status === 'Completed').length,
        lastOrderDate: cHistory.length > 0 ? cHistory[0].date : 'N/A',
      };
    });

    return Object.values(map).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [customers]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-zinc-400">
        <Loader className="w-6 h-6 animate-spin mr-3" />
        Loading Reports...
      </div>
    );
  }

  return (
    <div id="reports-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* View Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-zinc-400" />
            Executive Reports & Business Intelligence
          </h1>
          <p className="text-xs text-zinc-400">
            Real-time analytics for sales revenue, inventory valuation, purchases, profit margins, and top customers
          </p>
        </div>

        {/* Global Print / Export Report Button */}
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs no-print shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>Print Executive Summary</span>
        </button>
      </div>

      {/* Main Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-print">
        <button
          onClick={() => setActiveTab('sales')}
          className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'sales'
              ? 'bg-zinc-100 text-zinc-950 font-bold shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Sales Reports</span>
        </button>

        <button
          onClick={() => setActiveTab('stock')}
          className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'stock'
              ? 'bg-zinc-100 text-zinc-950 font-bold shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Stock & Valuation</span>
        </button>

        <button
          onClick={() => setActiveTab('purchases')}
          className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'purchases'
              ? 'bg-zinc-100 text-zinc-950 font-bold shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Purchase Reports</span>
        </button>

        <button
          onClick={() => setActiveTab('profit')}
          className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'profit'
              ? 'bg-zinc-100 text-zinc-950 font-bold shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Profit & Margin Reports</span>
        </button>

        <button
          onClick={() => setActiveTab('customers')}
          className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'customers'
              ? 'bg-zinc-100 text-zinc-950 font-bold shadow-xs'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Customer Analytics</span>
        </button>
      </div>

      {/* Time Period Filter Bar (Shown for Sales, Purchases, Profit) */}
      {activeTab !== 'stock' && (
        <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs no-print">
          <div className="flex items-center gap-2 text-zinc-400 font-medium">
            <Calendar className="w-4 h-4 text-zinc-500" />
            <span>Time Range:</span>
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
              {(['today', 'week', 'month', 'all', 'custom'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimePeriod(t)}
                  className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer capitalize ${
                    timePeriod === t
                      ? 'bg-zinc-800 text-zinc-100 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {t === 'today'
                    ? 'Daily'
                    : t === 'week'
                    ? 'Weekly'
                    : t === 'month'
                    ? 'Monthly'
                    : t === 'all'
                    ? 'All Time'
                    : 'Custom Date'}
                </button>
              ))}
            </div>
          </div>

          {timePeriod === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none"
              />
              <span className="text-zinc-500">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none"
              />
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. SALES REPORTS TAB                                                      */}
      {/* ========================================================================= */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          
          {/* Top Key Sales Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Total Sales Revenue</span>
              <p className="text-2xl font-bold text-zinc-100">{formatNaira(totalSalesRevenue)}</p>
              <p className="text-[10px] text-zinc-500">Filtered time range total</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Total Sales Transactions</span>
              <p className="text-2xl font-bold text-zinc-100">{totalSalesCount} invoices</p>
              <p className="text-[10px] text-zinc-500">Completed sales count</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Average Order Value (AOV)</span>
              <p className="text-2xl font-bold text-zinc-100">
                {formatNaira(totalSalesCount > 0 ? Math.round(totalSalesRevenue / totalSalesCount) : 0)}
              </p>
              <p className="text-[10px] text-zinc-500">Average ticket size</p>
            </div>
          </div>

          {/* Best Selling Products Section */}
          <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  Best-Selling Products Breakdown
                </h3>
                <p className="text-[11px] text-zinc-400">Ranked by volume quantity sold in selected timeframe</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                    <th className="py-2.5 px-3">Rank & Product Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3 text-center">Units Sold</th>
                    <th className="py-2.5 px-3 text-right">Revenue (₦)</th>
                    <th className="py-2.5 px-3 text-right">Profit Generated (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                  {bestSellingProducts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-zinc-500">
                        No sales recorded for this period.
                      </td>
                    </tr>
                  ) : (
                    bestSellingProducts.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-zinc-800/30">
                        <td className="py-2.5 px-3 font-medium text-zinc-100 flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                            idx === 0 ? 'bg-amber-400 text-zinc-950' : idx === 1 ? 'bg-zinc-300 text-zinc-950' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-zinc-800 text-zinc-400'
                          }`}>
                            #{idx + 1}
                          </span>
                          <span>{item.name}</span>
                        </td>
                        <td className="py-2.5 px-3 text-zinc-400">{item.category || 'N/A'}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-zinc-100 font-mono">{item.qtySold}</td>
                        <td className="py-2.5 px-3 text-right font-medium text-zinc-100">{formatNaira(item.revenue)}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-emerald-400">{formatNaira(item.profit)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Timeframe Sales Invoices Log */}
          <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <FileText className="w-4 h-4 text-zinc-400" />
              Sales Invoices Log ({filteredSales.length} records)
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                    <th className="py-2.5 px-3">Invoice #</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Items Summary</th>
                    <th className="py-2.5 px-3 text-center">Payment</th>
                    <th className="py-2.5 px-3 text-right">Amount (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                  {filteredSales.map((s) => (
                    <tr key={s.id} className="hover:bg-zinc-800/30">
                      <td className="py-2.5 px-3 font-mono font-medium text-zinc-100">{s.invoiceNumber}</td>
                      <td className="py-2.5 px-3 text-zinc-400 text-[11px] font-mono">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-200">{s.customerName}</td>
                      <td className="py-2.5 px-3 text-zinc-300 truncate max-w-[240px]">{s.itemsSummary}</td>
                      <td className="py-2.5 px-3 text-center text-[10px]">
                        <span className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 rounded text-zinc-200">
                          {s.paymentMethod}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-zinc-100">{formatNaira(s.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. STOCK & VALUATION REPORTS TAB                                          */}
      {/* ========================================================================= */}
      {activeTab === 'stock' && (
        <div className="space-y-6">
          
          {/* Sub-tab pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-print">
            <button
              onClick={() => setStockSubTab('all')}
              className={`px-3 py-1.5 rounded-xl font-medium cursor-pointer ${
                stockSubTab === 'all'
                  ? 'bg-zinc-100 text-zinc-950 font-bold'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
              }`}
            >
              Current Stock ({activeProducts.length})
            </button>
            <button
              onClick={() => setStockSubTab('low')}
              className={`px-3 py-1.5 rounded-xl font-medium cursor-pointer ${
                stockSubTab === 'low'
                  ? 'bg-amber-400 text-zinc-950 font-bold'
                  : 'bg-zinc-900 text-amber-400 border border-zinc-800'
              }`}
            >
              Low Stock ({lowStockProducts.length})
            </button>
            <button
              onClick={() => setStockSubTab('out')}
              className={`px-3 py-1.5 rounded-xl font-medium cursor-pointer ${
                stockSubTab === 'out'
                  ? 'bg-rose-500 text-white font-bold'
                  : 'bg-zinc-900 text-rose-400 border border-zinc-800'
              }`}
            >
              Out of Stock ({outOfStockProducts.length})
            </button>
            <button
              onClick={() => setStockSubTab('valuation')}
              className={`px-3 py-1.5 rounded-xl font-medium cursor-pointer ${
                stockSubTab === 'valuation'
                  ? 'bg-zinc-100 text-zinc-950 font-bold'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
              }`}
            >
              Valuation Breakdown
            </button>
            <button
              onClick={() => setStockSubTab('movements')}
              className={`px-3 py-1.5 rounded-xl font-medium cursor-pointer ${
                stockSubTab === 'movements'
                  ? 'bg-zinc-100 text-zinc-950 font-bold'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
              }`}
            >
              Stock Movement Audit Log
            </button>
          </div>

          {/* Valuation Overview Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Total Cost Valuation</span>
              <p className="text-2xl font-bold text-zinc-100">{formatNaira(totalStockCostValuation)}</p>
              <p className="text-[10px] text-zinc-500">Capital invested in active inventory</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Total Retail Valuation</span>
              <p className="text-2xl font-bold text-zinc-100">{formatNaira(totalStockRetailValuation)}</p>
              <p className="text-[10px] text-zinc-500">Total expected selling revenue</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Potential Gross Profit in Stock</span>
              <p className="text-2xl font-bold text-emerald-400">{formatNaira(totalPotentialProfitInStock)}</p>
              <p className="text-[10px] text-zinc-500">Expected margin when fully sold</p>
            </div>
          </div>

          {/* SubTab Content: Current / Low / Out of Stock Table */}
          {['all', 'low', 'out', 'valuation'].includes(stockSubTab) && (
            <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                      <th className="py-2.5 px-3">Product Name & SKU</th>
                      <th className="py-2.5 px-3">Brand / Category</th>
                      <th className="py-2.5 px-3 text-center">Stock Level</th>
                      <th className="py-2.5 px-3 text-right">Cost Price (₦)</th>
                      <th className="py-2.5 px-3 text-right">Selling Price (₦)</th>
                      <th className="py-2.5 px-3 text-right">Total Cost Value (₦)</th>
                      <th className="py-2.5 px-3 text-right">Total Retail Value (₦)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                    {(stockSubTab === 'low'
                      ? lowStockProducts
                      : stockSubTab === 'out'
                      ? outOfStockProducts
                      : activeProducts
                    ).map((p) => {
                      const costVal = p.costPrice * p.currentQuantity;
                      const retailVal = p.sellingPrice * p.currentQuantity;

                      return (
                        <tr key={p.id} className="hover:bg-zinc-800/30">
                          <td className="py-2.5 px-3">
                            <div className="font-medium text-zinc-100">{p.name}</div>
                            <div className="text-[10px] text-zinc-500 font-mono">SKU: {p.sku}</div>
                          </td>
                          <td className="py-2.5 px-3 text-zinc-400">
                            {p.brand} • {p.category}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                                p.currentQuantity === 0
                                  ? 'bg-rose-950/80 text-rose-400 border border-rose-800'
                                  : p.currentQuantity <= p.minStockLevel
                                  ? 'bg-amber-950/80 text-amber-400 border border-amber-800'
                                  : 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                              }`}
                            >
                              {p.currentQuantity} units
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">{formatNaira(p.costPrice)}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-medium text-zinc-100">
                            {formatNaira(p.sellingPrice)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-zinc-300">{formatNaira(costVal)}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-zinc-100">
                            {formatNaira(retailVal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SubTab Content: Movements Log */}
          {stockSubTab === 'movements' && (
            <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
              <h3 className="text-sm font-semibold text-zinc-100">Stock Movement Audit History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Product Name</th>
                      <th className="py-2.5 px-3 text-center">Type</th>
                      <th className="py-2.5 px-3 text-center">Qty Change</th>
                      <th className="py-2.5 px-3">Reason</th>
                      <th className="py-2.5 px-3">Ref Invoice #</th>
                      <th className="py-2.5 px-3">User</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                    {filteredMovements.map((m) => (
                      <tr key={m.id} className="hover:bg-zinc-800/30">
                        <td className="py-2.5 px-3 font-mono text-[10px] text-zinc-400">
                          {new Date(m.timestamp).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-zinc-100">{m.productName}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              m.type === 'IN'
                                ? 'bg-emerald-950/80 text-emerald-400'
                                : m.type === 'OUT'
                                ? 'bg-rose-950/80 text-rose-400'
                                : 'bg-amber-950/80 text-amber-400'
                            }`}
                          >
                            {m.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold font-mono">
                          {m.quantityChange > 0 ? `+${m.quantityChange}` : m.quantityChange}
                        </td>
                        <td className="py-2.5 px-3 text-zinc-300">{m.reason}</td>
                        <td className="py-2.5 px-3 font-mono text-zinc-400">{m.referenceId || 'N/A'}</td>
                        <td className="py-2.5 px-3 text-zinc-400">{m.performedBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. PURCHASE REPORTS TAB                                                   */}
      {/* ========================================================================= */}
      {activeTab === 'purchases' && (
        <div className="space-y-6">
          
          {/* Purchase Metrics Header */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Total Purchase Spend</span>
              <p className="text-2xl font-bold text-zinc-100">{formatNaira(totalPurchaseSpend)}</p>
              <p className="text-[10px] text-zinc-500">Restock procurement expenditure</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Total Purchase Orders</span>
              <p className="text-2xl font-bold text-zinc-100">{filteredPurchases.length} orders</p>
              <p className="text-[10px] text-zinc-500">Completed supplier restock orders</p>
            </div>
          </div>

          {/* Supplier Spend History Breakdown */}
          <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Building className="w-4 h-4 text-zinc-400" />
              Supplier Procurement History Breakdown
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                    <th className="py-2.5 px-3">Supplier Name</th>
                    <th className="py-2.5 px-3 text-center">Orders Count</th>
                    <th className="py-2.5 px-3 text-right">Total Procurement Spend (₦)</th>
                    <th className="py-2.5 px-3 text-right">Last Order Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                  {supplierPurchaseSummary.map((sup) => (
                    <tr key={sup.supplierId} className="hover:bg-zinc-800/30">
                      <td className="py-2.5 px-3 font-medium text-zinc-100">{sup.supplierName}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold">{sup.purchaseCount}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-zinc-100">{formatNaira(sup.totalSpent)}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-zinc-400">{sup.lastPurchaseDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Purchase Records Log */}
          <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-zinc-100">Procurement Orders Log</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                    <th className="py-2.5 px-3">PO Reference #</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Supplier</th>
                    <th className="py-2.5 px-3">Items Purchased</th>
                    <th className="py-2.5 px-3 text-right">Amount Paid (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                  {filteredPurchases.map((p) => (
                    <tr key={p.id} className="hover:bg-zinc-800/30">
                      <td className="py-2.5 px-3 font-mono font-bold text-zinc-100">{p.referenceNumber}</td>
                      <td className="py-2.5 px-3 font-mono text-zinc-400">{p.purchaseDate}</td>
                      <td className="py-2.5 px-3 text-zinc-200">{p.supplierName}</td>
                      <td className="py-2.5 px-3 text-zinc-300">
                        {p.items ? p.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ') : p.notes}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-zinc-100">{formatNaira(p.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. PROFIT & MARGIN REPORTS TAB                                           */}
      {/* ========================================================================= */}
      {activeTab === 'profit' && (
        <div className="space-y-6">
          
          {/* Profit Summary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Gross Revenue</span>
              <p className="text-xl font-bold text-zinc-100">{formatNaira(totalSalesRevenue)}</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Cost of Goods Sold (COGS)</span>
              <p className="text-xl font-bold text-zinc-400">{formatNaira(totalSalesCost)}</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Net Gross Profit</span>
              <p className="text-xl font-bold text-emerald-400">{formatNaira(totalGrossProfit)}</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Overall Profit Margin %</span>
              <p className="text-xl font-bold text-emerald-400">{overallProfitMargin}%</p>
            </div>
          </div>

          {/* Product-Level Profitability Table */}
          <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Product-Level Profitability Analysis
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                    <th className="py-2.5 px-3">Product Title</th>
                    <th className="py-2.5 px-3 text-right">Cost Price (₦)</th>
                    <th className="py-2.5 px-3 text-right">Selling Price (₦)</th>
                    <th className="py-2.5 px-3 text-right">Unit Profit Margin (₦)</th>
                    <th className="py-2.5 px-3 text-center">Margin %</th>
                    <th className="py-2.5 px-3 text-center">Qty Sold</th>
                    <th className="py-2.5 px-3 text-right">Total Profit Generated (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                  {bestSellingProducts.map((p) => {
                    const liveProd = products.find((lp) => lp.id === p.id);
                    const costPrice = liveProd ? liveProd.costPrice : p.cost / (p.qtySold || 1);
                    const sellingPrice = liveProd ? liveProd.sellingPrice : p.revenue / (p.qtySold || 1);
                    const unitProfit = sellingPrice - costPrice;
                    const marginPct = sellingPrice > 0 ? ((unitProfit / sellingPrice) * 100).toFixed(1) : '0';

                    return (
                      <tr key={p.id} className="hover:bg-zinc-800/30">
                        <td className="py-2.5 px-3 font-medium text-zinc-100">{p.name}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-zinc-400">{formatNaira(costPrice)}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-zinc-200">{formatNaira(sellingPrice)}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-emerald-400 font-medium">
                          +{formatNaira(unitProfit)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-zinc-200">{marginPct}%</td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold">{p.qtySold}</td>
                        <td className="py-2.5 px-3 text-right font-bold font-mono text-emerald-400">
                          {formatNaira(p.profit)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CUSTOMER ANALYTICS TAB                                                 */}
      {/* ========================================================================= */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Registered Customer Base</span>
              <p className="text-2xl font-bold text-zinc-100">{customers.length} customers</p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Top Spender Purchase Total</span>
              <p className="text-2xl font-bold text-emerald-400">
                {topCustomers.length > 0 ? formatNaira(topCustomers[0].totalSpent) : '₦0'}
              </p>
              <p className="text-[10px] text-zinc-500">
                {topCustomers.length > 0 ? topCustomers[0].name : 'N/A'}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
              <span className="text-[11px] text-zinc-400 font-medium">Average Customer Lifetime Value</span>
              <p className="text-2xl font-bold text-zinc-100">
                {formatNaira(
                  customers.length > 0
                    ? Math.round(
                        topCustomers.reduce((acc, c) => acc + c.totalSpent, 0) / customers.length
                      )
                    : 0
                )}
              </p>
            </div>
          </div>

          {/* Top Customers Ranking Table */}
          <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              Top Customers Leaderboard (By Total Purchase Spend)
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                    <th className="py-2.5 px-3">Rank & Customer Name</th>
                    <th className="py-2.5 px-3">Phone Number</th>
                    <th className="py-2.5 px-3 text-center">Orders Count</th>
                    <th className="py-2.5 px-3 text-right">Total Cumulative Spend (₦)</th>
                    <th className="py-2.5 px-3 text-right">Last Purchase Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                  {topCustomers.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-zinc-800/30">
                      <td className="py-2.5 px-3 font-medium text-zinc-100 flex items-center gap-2">
                        <span
                          className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400 text-zinc-950'
                              : idx === 1
                              ? 'bg-zinc-300 text-zinc-950'
                              : idx === 2
                              ? 'bg-amber-700 text-white'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <span>{c.name}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-zinc-400">{c.phone}</td>
                      <td className="py-2.5 px-3 text-center font-bold font-mono">{c.orderCount}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-zinc-100 font-mono">
                        {formatNaira(c.totalSpent)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-zinc-400">{c.lastOrderDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
