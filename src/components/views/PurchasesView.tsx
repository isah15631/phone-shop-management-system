import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  Eye, 
  Trash2, 
  Truck, 
  Calendar, 
  DollarSign, 
  PackageCheck, 
  XCircle,
  FileText
} from 'lucide-react';
import { PurchaseRecord, Product, Supplier, StockMovement } from '../../types';
import { INITIAL_PURCHASES } from '../../data/purchasesData';
import { INITIAL_PRODUCTS } from '../../data/productsData';
import { INITIAL_SUPPLIERS } from '../../data/suppliersData';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/stockMovementsData';
import { NewPurchaseModal } from '../purchases/NewPurchaseModal';
import { PurchaseDetailModal } from '../purchases/PurchaseDetailModal';
import { ConfirmModal } from '../products/ConfirmModal';

export const PurchasesView: React.FC = () => {
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      Promise.all([
        api.getPurchases(),
        api.getProducts(),
        api.getSuppliers(),
      ]).then(([purchasesData, productsData, suppliersData]) => {
        setPurchases(purchasesData);
        setProducts(productsData);
        setSuppliers(suppliersData);
        setIsLoading(false);
      }).catch(err => {
        console.error('Failed to load PurchasesView data:', err);
        setIsLoading(false);
      });
    });
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Completed' | 'Cancelled'>('All');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<PurchaseRecord | null>(null);

  const [purchaseToDelete, setPurchaseToDelete] = useState<PurchaseRecord | null>(null);

  // Sync handled per-operation via API

  // Handle saving new purchase order and syncing inventory & supplier
  const handleSavePurchase = (
    newPurchase: PurchaseRecord,
    updatedProducts: Product[],
    updatedSuppliers: Supplier[]
  ) => {
    import('../../api').then(({ api }) => {
      // Save purchase in DB
      api.createPurchase(newPurchase)
        .then(saved => setPurchases(prev => [saved, ...prev]))
        .catch(err => console.error('Failed to save purchase:', err));

      // Update product quantities in DB
      updatedProducts.forEach(prod => {
        if (newPurchase.items.some(i => i.productId === prod.id)) {
          api.updateProduct(prod.id, prod).catch(err => console.error('Failed to update product stock:', err));
        }
      });
      setProducts(updatedProducts);

      // Update suppliers in DB (purchase history)
      updatedSuppliers.forEach(sup => {
        api.updateSupplier(sup.id, sup).catch(err => console.error('Failed to update supplier:', err));
      });
      setSuppliers(updatedSuppliers);

      // Log StockMovement entries via API
      const ts = newPurchase.createdAt || new Date().toISOString();
      newPurchase.items.forEach((item) => {
        const existingProd = products.find((p) => p.id === item.productId);
        const qtyBefore = existingProd ? existingProd.currentQuantity : 0;
        const qtyAfter = qtyBefore + item.quantity;
        const movement: StockMovement = {
          id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: item.productId,
          productName: item.productName,
          sku: item.sku || (existingProd ? existingProd.sku : 'N/A'),
          category: (item.category as any) || (existingProd ? existingProd.category : 'Other accessories'),
          brand: existingProd ? existingProd.brand : 'Generic',
          type: 'IN',
          quantityChange: item.quantity,
          quantityBefore: qtyBefore,
          quantityAfter: qtyAfter,
          reason: 'Purchase Order Restock',
          referenceId: newPurchase.referenceNumber,
          notes: `Restock from ${newPurchase.supplierName}`,
          performedBy: 'Store Manager',
          timestamp: ts,
        };
        api.createStockMovement(movement).catch(err => console.error('Failed to log stock movement:', err));
      });
    });
  };

  // Confirm delete purchase record
  const confirmDeletePurchase = () => {
    if (!purchaseToDelete) return;
    import('../../api').then(({ api }) => {
      api.deletePurchase(purchaseToDelete.id)
        .catch(err => console.error('Failed to delete purchase:', err));
    });
    setPurchases((prev) => prev.filter((p) => p.id !== purchaseToDelete.id));
    setPurchaseToDelete(null);
  };

  // Filter list
  const filteredPurchases = purchases.filter((p) => {
    const matchesStatus = filterStatus === 'All' ? true : p.status === filterStatus;

    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesStatus;

    const matchesSearch =
      p.referenceNumber.toLowerCase().includes(term) ||
      p.supplierName.toLowerCase().includes(term) ||
      p.purchaseDate.toLowerCase().includes(term) ||
      p.items.some((item) => item.productName.toLowerCase().includes(term));

    return matchesStatus && matchesSearch;
  });

  // Metrics
  const totalPurchaseVolume = purchases.reduce((acc, p) => acc + (p.status === 'Completed' ? p.totalAmount : 0), 0);
  const totalOrdersCount = purchases.length;
  const totalItemsRestocked = purchases.reduce(
    (acc, p) => acc + (p.status === 'Completed' ? p.items.reduce((iAcc, item) => iAcc + item.quantity, 0) : 0),
    0
  );
  const activeSuppliersCount = suppliers.filter((s) => !s.isDeactivated).length;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div id="purchases-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Purchases & Restock Management</h1>
          <p className="text-xs text-zinc-400">
            Record supplier orders, calculate totals, and automatically restock phone inventory
          </p>
        </div>

        <button
          id="record-new-purchase-btn"
          onClick={() => setIsNewModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-xl transition-all cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Purchase</span>
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Purchase Spend</span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(totalPurchaseVolume)}</p>
          <p className="text-[10px] text-zinc-500">{totalOrdersCount} purchase orders recorded</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Units Restocked</span>
          <p className="text-xl font-medium text-emerald-400">{totalItemsRestocked} units</p>
          <p className="text-[10px] text-zinc-500">Added into store inventory</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Active Suppliers</span>
          <p className="text-xl font-medium text-zinc-100">{activeSuppliersCount}</p>
          <p className="text-[10px] text-zinc-500">Registered vendor distributors</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Avg. Order Value</span>
          <p className="text-xl font-medium text-zinc-100">
            {formatNaira(totalOrdersCount > 0 ? Math.round(totalPurchaseVolume / totalOrdersCount) : 0)}
          </p>
          <p className="text-[10px] text-zinc-500">Per purchase order</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            id="purchase-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by reference # (e.g. PUR-2026-081), supplier, product name, or date..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-900/80 p-1 border border-zinc-800 rounded-xl text-xs shrink-0">
          {(['All', 'Completed', 'Cancelled'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                filterStatus === st
                  ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Purchases Table */}
      <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                <th className="py-3 px-4">Reference #</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Supplier Name</th>
                <th className="py-3 px-3">Items Summary</th>
                <th className="py-3 px-3 text-right">Total Amount</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
              {filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <ShoppingBag className="w-6 h-6 text-zinc-600" />
                      <p>No purchase records found matching your query.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPurchases.map((p) => {
                  const itemsCount = p.items.reduce((acc, i) => acc + i.quantity, 0);
                  const itemsSummaryStr = p.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ');

                  return (
                    <tr key={p.id} className="hover:bg-zinc-800/30 transition-colors">
                      {/* Reference # */}
                      <td className="py-3 px-4 font-mono font-medium text-zinc-100">
                        {p.referenceNumber}
                      </td>

                      {/* Date */}
                      <td className="py-3 px-3 text-zinc-400 font-mono text-[11px]">
                        {p.purchaseDate}
                      </td>

                      {/* Supplier */}
                      <td className="py-3 px-3">
                        <div className="font-medium text-zinc-200">{p.supplierName}</div>
                      </td>

                      {/* Items Summary */}
                      <td className="py-3 px-3 max-w-[220px]">
                        <div className="truncate text-zinc-300" title={itemsSummaryStr}>
                          {itemsSummaryStr}
                        </div>
                        <div className="text-[10px] text-zinc-500">
                          {itemsCount} total units ({p.items.length} line items)
                        </div>
                      </td>

                      {/* Total Amount */}
                      <td className="py-3 px-3 text-right font-medium text-zinc-100">
                        {formatNaira(p.totalAmount)}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border inline-block ${
                            p.status === 'Completed'
                              ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/50'
                              : 'bg-rose-950/50 text-rose-400 border-rose-800/50'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            title="View Purchase Details"
                            onClick={() => setSelectedPurchase(p)}
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title="Delete Purchase Record"
                            onClick={() => setPurchaseToDelete(p)}
                            className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* New Purchase Modal */}
      <NewPurchaseModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSave={handleSavePurchase}
        products={products}
        suppliers={suppliers}
      />

      {/* Purchase Detail Modal */}
      <PurchaseDetailModal
        purchase={selectedPurchase}
        onClose={() => setSelectedPurchase(null)}
        supplier={suppliers.find((s) => s.id === selectedPurchase?.supplierId)}
      />

      {/* Confirmation Modal for Deletion */}
      <ConfirmModal
        isOpen={!!purchaseToDelete}
        onClose={() => setPurchaseToDelete(null)}
        onConfirm={confirmDeletePurchase}
        title="Delete Purchase Record"
        description={
          <span>
            Are you sure you want to delete purchase record{' '}
            <strong className="text-zinc-100 font-mono font-medium">
              {purchaseToDelete?.referenceNumber}
            </strong>
            ? This action will remove the record from purchase history.
          </span>
        }
        confirmText="Delete Record"
        type="delete"
      />

    </div>
  );
};
