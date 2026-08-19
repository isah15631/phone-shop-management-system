import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  PlusCircle, 
  FileText, 
  DollarSign, 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  Users,
  ArrowUpRight,
  Loader
} from 'lucide-react';
import { Product, SaleRecord, Customer } from '../../types';

interface DashboardViewProps {
  onNavigate?: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      Promise.all([
        api.getProducts(),
        api.getSales(),
        api.getCustomers(),
      ]).then(([productsData, salesData, customersData]) => {
        setProducts(productsData);
        setSales(salesData);
        setCustomers(customersData);
        setIsLoading(false);
      }).catch(err => {
        console.error('Failed to load Dashboard data:', err);
        setIsLoading(false);
      });
    });
  }, []);

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  // Helper to check if a sale was made today
  const isToday = (dateString: string) => {
    const today = new Date();
    const date = new Date(dateString);
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  // Helper to check if a sale was made this week
  const isThisWeek = (dateString: string) => {
    const today = new Date();
    const date = new Date(dateString);
    const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    return date >= firstDayOfWeek;
  };

  // Helper to check if a sale was made this month
  const isThisMonth = (dateString: string) => {
    const today = new Date();
    const date = new Date(dateString);
    return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  const salesToday = sales.filter(s => isToday(s.createdAt)).reduce((acc, s) => acc + s.totalAmount, 0);
  const salesThisWeek = sales.filter(s => isThisWeek(s.createdAt)).reduce((acc, s) => acc + s.totalAmount, 0);
  const salesThisMonth = sales.filter(s => isThisMonth(s.createdAt)).reduce((acc, s) => acc + s.totalAmount, 0);
  
  const totalProfit = sales.reduce((acc, s) => acc + (s.profit || 0), 0);
  
  const activeProducts = products.filter(p => !p.isDeactivated);
  const totalStock = activeProducts.reduce((acc, p) => acc + p.currentQuantity, 0);
  
  const lowStockItems = activeProducts.filter(p => p.currentQuantity <= p.minStockLevel && p.currentQuantity > 0).slice(0, 5);

  const metrics = [
    { label: 'Sales Today', value: formatNaira(salesToday), change: '', sub: 'today\'s total' },
    { label: 'Sales This Week', value: formatNaira(salesThisWeek), change: '', sub: 'this week' },
    { label: 'Sales This Month', value: formatNaira(salesThisMonth), change: '', sub: 'this month' },
    { label: 'Total Profit', value: formatNaira(totalProfit), change: '', sub: 'all time margin' },
    { label: 'Products in Stock', value: totalStock.toLocaleString(), sub: `across ${new Set(activeProducts.map(p => p.category)).size} categories` },
    { label: 'Low-Stock Products', value: `${lowStockItems.length} items`, sub: 'requires attention', alert: lowStockItems.length > 0 },
    { label: 'Number of Customers', value: customers.length.toString(), sub: 'total registered' },
  ];

  const recentSales = sales.slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-zinc-400">
        <Loader className="w-6 h-6 animate-spin mr-3" />
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div id="dashboard-main-view" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* Top Header & Quick Links */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Dashboard</h1>
          <p className="text-xs text-zinc-400">Overview of sales, inventory, and activity</p>
        </div>

        {/* Quick Links */}
        <div id="quick-links-group" className="flex items-center gap-2 flex-wrap">
          <button
            id="quick-link-make-sale"
            onClick={() => onNavigate?.('pos')}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Make a Sale</span>
          </button>

          <button
            id="quick-link-add-stock"
            onClick={() => onNavigate?.('inventory')}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 rounded-xl transition-all cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-zinc-400" />
            <span>Add Stock</span>
          </button>

          <button
            id="quick-link-view-reports"
            onClick={() => onNavigate?.('reports')}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 rounded-xl transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-zinc-400" />
            <span>View Reports</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m, i) => (
          <div
            key={i}
            className={`p-4 rounded-xl border ${
              m.alert 
                ? 'border-amber-900/40 bg-amber-950/10' 
                : 'border-zinc-800/80 bg-zinc-900/40'
            } space-y-1.5`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-400">{m.label}</span>
              {m.alert && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
            </div>
            <div className="text-xl font-medium tracking-tight text-zinc-100">
              {m.value}
            </div>
            <div className="flex items-center justify-between text-[10px] text-zinc-500">
              <span>{m.sub}</span>
              {m.change && (
                <span className={m.change.startsWith('+') ? 'text-emerald-400' : 'text-zinc-400'}>
                  {m.change}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Grid: Recent Sales & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Sales Table (2 Cols on desktop) */}
        <div className="lg:col-span-2 border border-zinc-800/80 bg-zinc-900/40 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-zinc-400" />
              <h2 className="text-xs font-medium text-zinc-200">Recent Sales</h2>
            </div>
            <button
              onClick={() => onNavigate?.('sales')}
              className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-zinc-500 border-b border-zinc-800/80 font-medium">
                  <th className="pb-2.5 font-medium">Order ID</th>
                  <th className="pb-2.5 font-medium">Customer</th>
                  <th className="pb-2.5 font-medium">Items</th>
                  <th className="pb-2.5 font-medium">Total</th>
                  <th className="pb-2.5 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="py-2.5 font-mono text-[11px] text-zinc-400">{sale.invoiceNumber}</td>
                    <td className="py-2.5 font-medium text-zinc-200">{sale.customerName}</td>
                    <td className="py-2.5 text-zinc-400">{sale.items.length}</td>
                    <td className="py-2.5 font-medium text-zinc-100">{formatNaira(sale.totalAmount)}</td>
                    <td className="py-2.5 text-right text-[11px] text-zinc-500">{new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low-Stock Products Card (1 Col on desktop) */}
        <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-500" />
              <h2 className="text-xs font-medium text-zinc-200">Low-Stock Products</h2>
            </div>
            <button
              onClick={() => onNavigate?.('inventory')}
              className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {lowStockItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/60 text-xs"
              >
                <div className="min-w-0 flex-1 pr-2">
                  <p className="font-medium text-zinc-200 truncate">{item.name}</p>
                  <p className="text-[10px] text-zinc-500">Min threshold: {item.minStockLevel} units</p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2 py-0.5 text-[10px] font-medium bg-amber-950/40 text-amber-400 border border-amber-800/40 rounded">
                    {item.currentQuantity} left
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
