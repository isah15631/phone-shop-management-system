import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Search, 
  SlidersHorizontal, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  XCircle, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RotateCcw, 
  Plus, 
  Sliders, 
  History, 
  Download, 
  Printer, 
  Layers,
  DollarSign,
  Tag,
  Building2,
  Calendar
} from 'lucide-react';
import { Product, ProductCategory, StockMovement, MovementType } from '../../types';
import { INITIAL_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/productsData';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/stockMovementsData';
import { StockAdjustmentModal } from '../inventory/StockAdjustmentModal';

export const InventoryView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      Promise.all([
        api.getProducts(),
        api.getStockMovements(),
      ]).then(([productsData, movementsData]) => {
        setProducts(productsData);
        setMovements(movementsData);
        setIsLoading(false);
      }).catch(err => {
        console.error('Failed to load InventoryView data:', err);
        setIsLoading(false);
      });
    });
  }, []);

  // Main Tab State
  const [activeTab, setActiveTab] = useState<'current-stock' | 'movement-history' | 'stock-in' | 'stock-out' | 'low-stock' | 'out-of-stock'>('current-stock');

  // Search and Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [stockStatusFilter, setStockStatusFilter] = useState<'All' | 'In Stock' | 'Low Stock' | 'Out of Stock'>('All');

  // Modal State
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedProductForAdjust, setSelectedProductForAdjust] = useState<Product | null>(null);

  // Sync handled per-operation via API

  // Extract unique brands from products
  const uniqueBrands = Array.from(new Set(products.map((p) => p.brand))).sort();

  // Handle saving manual stock adjustment
  const handleSaveAdjustment = (updatedProduct: Product, newMovement: StockMovement) => {
    import('../../api').then(({ api }) => {
      api.updateProduct(updatedProduct.id, updatedProduct)
        .then(() => setProducts((prev) => prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))))
        .catch(err => console.error('Failed to update product stock:', err));
        
      api.createStockMovement(newMovement)
        .then((savedMovement) => setMovements((prev) => [savedMovement, ...prev]))
        .catch(err => console.error('Failed to save stock movement:', err));
    });
  };

  // Open adjustment modal for specific product
  const handleOpenAdjustForProduct = (prod: Product) => {
    setSelectedProductForAdjust(prod);
    setIsAdjustModalOpen(true);
  };

  // Filtered Products for Current Stock Tab
  const filteredProducts = products.filter((p) => {
    if (p.isDeactivated) return false;

    // Filter by Category
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;

    // Filter by Brand
    const matchesBrand = selectedBrand === 'All' || p.brand === selectedBrand;

    // Filter by Stock Status
    let matchesStatus = true;
    if (stockStatusFilter === 'In Stock') {
      matchesStatus = p.currentQuantity > p.minStockLevel;
    } else if (stockStatusFilter === 'Low Stock') {
      matchesStatus = p.currentQuantity <= p.minStockLevel && p.currentQuantity > 0;
    } else if (stockStatusFilter === 'Out of Stock') {
      matchesStatus = p.currentQuantity === 0;
    }

    // Filter by Tab specific views
    if (activeTab === 'low-stock') {
      if (!(p.currentQuantity <= p.minStockLevel && p.currentQuantity > 0)) return false;
    } else if (activeTab === 'out-of-stock') {
      if (p.currentQuantity !== 0) return false;
    }

    // Search term
    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesCategory && matchesBrand && matchesStatus;

    const matchesSearch =
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.model.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term);

    return matchesCategory && matchesBrand && matchesStatus && matchesSearch;
  });

  // Filtered Stock Movements for Movement Tabs
  const filteredMovements = movements.filter((m) => {
    // Tab specific movement type filter
    if (activeTab === 'stock-in' && m.type !== 'IN') return false;
    if (activeTab === 'stock-out' && m.type !== 'OUT') return false;

    // Search filter for movement log
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    return (
      m.productName.toLowerCase().includes(term) ||
      m.sku.toLowerCase().includes(term) ||
      m.category.toLowerCase().includes(term) ||
      m.reason.toLowerCase().includes(term) ||
      (m.referenceId && m.referenceId.toLowerCase().includes(term)) ||
      (m.notes && m.notes.toLowerCase().includes(term))
    );
  });

  // Metrics Calculations
  const activeProducts = products.filter((p) => !p.isDeactivated);

  const totalStockQuantity = activeProducts.reduce((acc, p) => acc + p.currentQuantity, 0);

  const totalCostValue = activeProducts.reduce(
    (acc, p) => acc + p.costPrice * p.currentQuantity,
    0
  );

  const totalRetailValue = activeProducts.reduce(
    (acc, p) => acc + p.sellingPrice * p.currentQuantity,
    0
  );

  const totalPotentialProfit = totalRetailValue - totalCostValue;

  const lowStockCount = activeProducts.filter(
    (p) => p.currentQuantity <= p.minStockLevel && p.currentQuantity > 0
  ).length;

  const outOfStockCount = activeProducts.filter((p) => p.currentQuantity === 0).length;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div id="inventory-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Inventory & Stock Control</h1>
          <p className="text-xs text-zinc-400">
            Monitor real-time stock levels, stock-in/out history, valuation, and perform stock adjustments
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="adjust-stock-main-btn"
            onClick={() => {
              setSelectedProductForAdjust(null);
              setIsAdjustModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-xl transition-all cursor-pointer shadow-xs shrink-0"
          >
            <Sliders className="w-4 h-4" />
            <span>Adjust Stock</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* Total Stock Value (Cost Price) */}
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium flex items-center justify-between">
            Inventory Cost Value
            <DollarSign className="w-3.5 h-3.5 text-zinc-500" />
          </span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(totalCostValue)}</p>
          <p className="text-[10px] text-zinc-500">{totalStockQuantity} total units across {activeProducts.length} products</p>
        </div>

        {/* Total Retail Valuation */}
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium flex items-center justify-between">
            Total Selling Value
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(totalRetailValue)}</p>
          <p className="text-[10px] text-emerald-400 font-medium">
            +{formatNaira(totalPotentialProfit)} potential margin
          </p>
        </div>

        {/* Low Stock Alerts */}
        <div 
          onClick={() => setActiveTab('low-stock')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
            activeTab === 'low-stock'
              ? 'bg-amber-950/40 border-amber-700/80'
              : 'bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700'
          }`}
        >
          <span className="text-[11px] text-zinc-400 font-medium flex items-center justify-between">
            Low Stock Alert
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          </span>
          <p className="text-xl font-medium text-amber-400">{lowStockCount} items</p>
          <p className="text-[10px] text-zinc-500">At or below reorder threshold</p>
        </div>

        {/* Out of Stock Alerts */}
        <div 
          onClick={() => setActiveTab('out-of-stock')}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
            activeTab === 'out-of-stock'
              ? 'bg-rose-950/40 border-rose-700/80'
              : 'bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700'
          }`}
        >
          <span className="text-[11px] text-zinc-400 font-medium flex items-center justify-between">
            Out of Stock
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
          </span>
          <p className="text-xl font-medium text-rose-400">{outOfStockCount} items</p>
          <p className="text-[10px] text-zinc-500">Zero stock available for sales</p>
        </div>

      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-zinc-800 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('current-stock')}
          className={`px-3 py-2 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'current-stock'
              ? 'bg-zinc-100 text-zinc-950 shadow-xs'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Current Stock</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-zinc-800 text-zinc-300">
            {activeProducts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('stock-in')}
          className={`px-3 py-2 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'stock-in'
              ? 'bg-zinc-100 text-zinc-950 shadow-xs'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
          <span>Stock-In History</span>
        </button>

        <button
          onClick={() => setActiveTab('stock-out')}
          className={`px-3 py-2 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'stock-out'
              ? 'bg-zinc-100 text-zinc-950 shadow-xs'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
          <span>Stock-Out History</span>
        </button>

        <button
          onClick={() => setActiveTab('movement-history')}
          className={`px-3 py-2 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'movement-history'
              ? 'bg-zinc-100 text-zinc-950 shadow-xs'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>All Stock Movements Audit</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-zinc-800 text-zinc-300">
            {movements.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('low-stock')}
          className={`px-3 py-2 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'low-stock'
              ? 'bg-amber-400 text-zinc-950 font-semibold shadow-xs'
              : 'text-amber-400 hover:bg-amber-950/30'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Low Stock ({lowStockCount})</span>
        </button>

        <button
          onClick={() => setActiveTab('out-of-stock')}
          className={`px-3 py-2 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'out-of-stock'
              ? 'bg-rose-500 text-white font-semibold shadow-xs'
              : 'text-rose-400 hover:bg-rose-950/30'
          }`}
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Out of Stock ({outOfStockCount})</span>
        </button>
      </div>

      {/* Controls Bar: Search & Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            id="inventory-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              activeTab === 'current-stock' || activeTab === 'low-stock' || activeTab === 'out-of-stock'
                ? "Search stock by product name, SKU, brand, or category..."
                : "Search stock movements by SKU, reference #, reason, or notes..."
            }
            className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        {/* Filters for Current Stock */}
        {(activeTab === 'current-stock' || activeTab === 'low-stock' || activeTab === 'out-of-stock') && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Brand Filter */}
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="All">All Brands</option>
              {uniqueBrands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>

            {/* Stock Status Filter (only if on Current Stock tab) */}
            {activeTab === 'current-stock' && (
              <select
                value={stockStatusFilter}
                onChange={(e) => setStockStatusFilter(e.target.value as any)}
                className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none cursor-pointer"
              >
                <option value="All">All Stock Statuses</option>
                <option value="In Stock">In Stock (&gt; Min limit)</option>
                <option value="Low Stock">Low Stock (≤ Min limit)</option>
                <option value="Out of Stock">Out of Stock (0 units)</option>
              </select>
            )}

            {(selectedCategory !== 'All' || selectedBrand !== 'All' || stockStatusFilter !== 'All') && (
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedBrand('All');
                  setStockStatusFilter('All');
                }}
                className="px-2.5 py-2 text-zinc-400 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                title="Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

          </div>
        )}

      </div>

      {/* VIEW CONTENT BASED ON ACTIVE TAB */}

      {/* TAB 1: CURRENT STOCK / LOW STOCK / OUT OF STOCK TABLE */}
      {(activeTab === 'current-stock' || activeTab === 'low-stock' || activeTab === 'out-of-stock') && (
        <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[860px]">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[200px]">Product Name & SKU</th>
                  <th className="py-3 px-3 whitespace-nowrap">Category & Brand</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Cost Price (₦)</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Selling Price (₦)</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Stock Qty</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Stock Cost Value (₦)</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Retail Value (₦)</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Status</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-zinc-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Package className="w-6 h-6 text-zinc-600" />
                        <p>No inventory items found matching the selected filter criteria.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => {
                    const isOut = p.currentQuantity === 0;
                    const isLow = p.currentQuantity <= p.minStockLevel && p.currentQuantity > 0;
                    const costVal = p.costPrice * p.currentQuantity;
                    const retailVal = p.sellingPrice * p.currentQuantity;

                    return (
                      <tr key={p.id} className="hover:bg-zinc-800/30 transition-colors">
                        {/* Product & SKU */}
                        <td className="py-3 px-4 max-w-[180px]">
                          <div className="font-medium text-zinc-100 truncate" title={p.name}>{p.name}</div>
                          <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-1 mt-0.5 whitespace-nowrap">
                            <span>SKU: {p.sku}</span>
                            {p.storageCapacity && <span>• {p.storageCapacity}</span>}
                          </div>
                        </td>

                        {/* Category & Brand */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="text-zinc-200">{p.category}</div>
                          <div className="text-[10px] text-zinc-500">{p.brand}</div>
                        </td>

                        {/* Cost Price */}
                        <td className="py-3 px-3 text-right font-mono text-zinc-400 whitespace-nowrap">
                          {formatNaira(p.costPrice)}
                        </td>

                        {/* Selling Price */}
                        <td className="py-3 px-3 text-right font-medium text-zinc-100 whitespace-nowrap">
                          {formatNaira(p.sellingPrice)}
                        </td>

                        {/* Stock Quantity */}
                        <td className="py-3 px-3 text-center">
                          <span className={`font-mono font-semibold text-sm ${
                            isOut ? 'text-rose-400' : isLow ? 'text-amber-400' : 'text-zinc-100'
                          }`}>
                            {p.currentQuantity}
                          </span>
                          <span className="text-[10px] text-zinc-500 block">Min: {p.minStockLevel}</span>
                        </td>

                        {/* Stock Value at Cost */}
                        <td className="py-3 px-3 text-right font-medium text-zinc-300 whitespace-nowrap">
                          {formatNaira(costVal)}
                        </td>

                        {/* Stock Value at Retail */}
                        <td className="py-3 px-3 text-right font-semibold text-zinc-100 whitespace-nowrap">
                          {formatNaira(retailVal)}
                        </td>

                        {/* Status Badge */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          {isOut ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-950/60 text-rose-400 border border-rose-800/60 inline-flex items-center gap-1 whitespace-nowrap">
                              <XCircle className="w-3 h-3 shrink-0" />
                              Out of Stock
                            </span>
                          ) : isLow ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-950/60 text-amber-400 border border-amber-800/60 inline-flex items-center gap-1 whitespace-nowrap">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-800/50 inline-flex items-center gap-1 whitespace-nowrap">
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              In Stock
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleOpenAdjustForProduct(p)}
                            className="px-2.5 py-1 text-[11px] font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg border border-zinc-700 transition-colors cursor-pointer flex items-center gap-1.5 ml-auto"
                            title="Adjust Stock"
                          >
                            <Sliders className="w-3 h-3" />
                            <span>Adjust</span>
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
      )}

      {/* TAB 2, 3, 4: STOCK MOVEMENTS AUDIT LOG (Stock-In, Stock-Out, All Movements) */}
      {(activeTab === 'movement-history' || activeTab === 'stock-in' || activeTab === 'stock-out') && (
        <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden space-y-0">
          
          <div className="p-3 bg-zinc-950/80 border-b border-zinc-800 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-300">
              {activeTab === 'stock-in' && 'Stock-In Records (Purchases, Restocks, Returns)'}
              {activeTab === 'stock-out' && 'Stock-Out Records (POS Sales, Damaged Items, Returns)'}
              {activeTab === 'movement-history' && 'Complete Inventory Movement Audit Log'}
            </span>
            <span className="text-zinc-500 text-[11px]">
              Showing {filteredMovements.length} log entries
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Product Name & SKU</th>
                  <th className="py-3 px-3">Reason / Source</th>
                  <th className="py-3 px-3 text-center">Qty Change</th>
                  <th className="py-3 px-3 text-center">Stock Before → After</th>
                  <th className="py-3 px-3">Ref #</th>
                  <th className="py-3 px-3">Performed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-zinc-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <History className="w-6 h-6 text-zinc-600" />
                        <p>No stock movement logs recorded for this view.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredMovements.map((m) => {
                    const isPositive = m.quantityChange > 0;
                    const dateFormatted = new Date(m.timestamp).toLocaleString();

                    return (
                      <tr key={m.id} className="hover:bg-zinc-800/30 transition-colors">
                        {/* Timestamp */}
                        <td className="py-3 px-4 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                          {dateFormatted}
                        </td>

                        {/* Movement Type Badge */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border inline-flex items-center gap-1 ${
                              m.type === 'IN' || isPositive
                                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60'
                                : m.type === 'OUT' || m.quantityChange < 0
                                ? 'bg-rose-950/60 text-rose-400 border-rose-800/60'
                                : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                            }`}
                          >
                            {m.type === 'IN' || isPositive ? (
                              <ArrowDownLeft className="w-3 h-3" />
                            ) : (
                              <ArrowUpRight className="w-3 h-3" />
                            )}
                            {m.type === 'IN' ? 'STOCK-IN' : m.type === 'OUT' ? 'STOCK-OUT' : 'ADJUST'}
                          </span>
                        </td>

                        {/* Product & SKU */}
                        <td className="py-3 px-3">
                          <div className="font-medium text-zinc-100">{m.productName}</div>
                          <div className="text-[10px] text-zinc-500 font-mono">{m.sku}</div>
                        </td>

                        {/* Reason & Notes */}
                        <td className="py-3 px-3 max-w-[200px]">
                          <div className="font-medium text-zinc-200">{m.reason}</div>
                          {m.notes && <div className="text-[10px] text-zinc-500 truncate" title={m.notes}>{m.notes}</div>}
                        </td>

                        {/* Quantity Change */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span
                            className={`font-mono font-bold text-sm ${
                              isPositive ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {isPositive ? `+${m.quantityChange}` : m.quantityChange}
                          </span>
                        </td>

                        {/* Before → After */}
                        <td className="py-3 px-3 text-center font-mono text-xs text-zinc-400 whitespace-nowrap">
                          <span>{m.quantityBefore}</span>
                          <span className="mx-1 text-zinc-600">→</span>
                          <span className="font-semibold text-zinc-100">{m.quantityAfter}</span>
                        </td>

                        {/* Reference Number */}
                        <td className="py-3 px-3 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                          {m.referenceId || 'N/A'}
                        </td>

                        {/* Performed By */}
                        <td className="py-3 px-3 text-zinc-400 whitespace-nowrap">
                          {m.performedBy}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      <StockAdjustmentModal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        products={products}
        selectedProduct={selectedProductForAdjust}
        onSaveAdjustment={handleSaveAdjustment}
      />

    </div>
  );
};
