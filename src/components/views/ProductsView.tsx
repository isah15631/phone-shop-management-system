import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Smartphone, 
  Eye, 
  Edit2, 
  Trash2, 
  Power, 
  AlertTriangle,
  PackageCheck,
  PackageX,
  Layers
} from 'lucide-react';
import { Product, ProductCategory } from '../../types';
import { INITIAL_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/productsData';
import { ProductFormModal } from '../products/ProductFormModal';
import { ProductDetailModal } from '../products/ProductDetailModal';
import { ConfirmModal } from '../products/ConfirmModal';

export const ProductsView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      api.getProducts()
        .then(data => {
          setProducts(data);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to fetch products:", err);
          setIsLoading(false);
        });
    });
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [productToToggleDeactivate, setProductToToggleDeactivate] = useState<Product | null>(null);

  // Sync to API handled individually

  // Handle Add or Edit save
  const handleSaveProduct = (productToSave: Product) => {
    import('../../api').then(({ api }) => {
      const exists = products.some((p) => p.id === productToSave.id);
      // For new products, backend handles ID generation. 
      // Our dummy data might have prepended IDs, but we will send it anyway or let backend override.
      if (exists) {
        api.updateProduct(productToSave.id, productToSave).then(updated => {
          setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        }).catch(err => console.error("Error updating product:", err));
      } else {
        api.createProduct(productToSave).then(created => {
          setProducts((prev) => [created, ...prev]);
        }).catch(err => console.error("Error creating product:", err));
      }
    });
  };

  // Toggle Deactivate status confirmed
  const confirmToggleDeactivate = () => {
    if (!productToToggleDeactivate) return;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productToToggleDeactivate.id
          ? { ...p, isDeactivated: !p.isDeactivated }
          : p
      )
    );
    setProductToToggleDeactivate(null);
  };

  // Delete product confirmed
  const confirmDeleteProduct = () => {
    if (!productToDelete) return;
    import('../../api').then(({ api }) => {
      api.deleteProduct(productToDelete.id).then(() => {
        setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
        setProductToDelete(null);
      }).catch(err => console.error("Error deleting product:", err));
    });
  };

  // Filtered list
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategory === 'All' || p.category === selectedCategory;

    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesCategory;

    const matchesSearch =
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.model.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      (p.imei && p.imei.toLowerCase().includes(term)) ||
      (p.storageCapacity && p.storageCapacity.toLowerCase().includes(term));

    return matchesCategory && matchesSearch;
  });

  // Summary Metrics
  const totalProducts = products.length;
  const activeProducts = products.filter((p) => !p.isDeactivated).length;
  const lowStockCount = products.filter(
    (p) => !p.isDeactivated && p.currentQuantity <= p.minStockLevel
  ).length;
  const totalValuation = products.reduce(
    (acc, p) => acc + p.sellingPrice * p.currentQuantity,
    0
  );

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-zinc-400">
        <div className="animate-spin mr-3 rounded-full h-5 w-5 border-t-2 border-b-2 border-zinc-400"></div>
        Loading products from backend...
      </div>
    );
  }

  return (
    <div id="products-view-container" className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-zinc-100">
      
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">Products Catalog</h1>
          <p className="text-xs text-zinc-400">
            Register, edit, and manage phones, chargers, and accessories
          </p>
        </div>

        <button
          id="add-product-btn"
          onClick={() => {
            setEditingProduct(null);
            setIsFormOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 rounded-xl transition-all cursor-pointer shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Total Products</span>
          <p className="text-xl font-medium text-zinc-100">{totalProducts}</p>
          <p className="text-[10px] text-zinc-500">{activeProducts} active listings</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Stock Valuation</span>
          <p className="text-xl font-medium text-zinc-100">{formatNaira(totalValuation)}</p>
          <p className="text-[10px] text-zinc-500">Total selling value</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Low Stock Alerts</span>
          <p className="text-xl font-medium text-amber-400">{lowStockCount}</p>
          <p className="text-[10px] text-zinc-500">Items at/below min limit</p>
        </div>

        <div className="p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-1">
          <span className="text-[11px] text-zinc-400 font-medium">Categories</span>
          <p className="text-xl font-medium text-zinc-100">{PRODUCT_CATEGORIES.length}</p>
          <p className="text-[10px] text-zinc-500">Phones & accessories</p>
        </div>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              id="product-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product name, brand, model, SKU, or IMEI..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Category Dropdown on small screens */}
          <div className="sm:hidden">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-zinc-200"
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills (Visible on desktop / tablet) */}
        <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === 'All'
                ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border border-zinc-800/80'
            }`}
          >
            All Items
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                  : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border border-zinc-800/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Table */}
      <div className="border border-zinc-800/80 bg-zinc-900/40 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-400 border-b border-zinc-800/80 bg-zinc-950/40 font-medium">
                <th className="py-3 px-4">Product / Spec</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">SKU Code</th>
                <th className="py-3 px-3">Selling Price</th>
                <th className="py-3 px-3">Stock</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Layers className="w-6 h-6 text-zinc-600" />
                      <p>No products found matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.currentQuantity <= p.minStockLevel;
                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-zinc-800/30 transition-colors ${
                        p.isDeactivated ? 'opacity-50 bg-zinc-950/20' : ''
                      }`}
                    >
                      {/* Product Name & Phone Spec Subtext */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-zinc-100 flex items-center gap-2">
                          <span>{p.name}</span>
                          {p.isDeactivated && (
                            <span className="text-[10px] bg-rose-950/60 text-rose-400 px-1.5 py-0.2 rounded border border-rose-800/40">
                              Inactive
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500 flex items-center gap-2 mt-0.5">
                          <span>{p.brand}</span>
                          {p.storageCapacity && <span>• {p.storageCapacity}</span>}
                          {p.ram && <span>• {p.ram} RAM</span>}
                          {p.colour && <span>• {p.colour}</span>}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-zinc-950 text-zinc-400 border border-zinc-800">
                          {p.category}
                        </span>
                      </td>

                      {/* SKU */}
                      <td className="py-3 px-3 font-mono text-[11px] text-zinc-400">
                        {p.sku}
                      </td>

                      {/* Price */}
                      <td className="py-3 px-3 font-medium text-zinc-100">
                        {formatNaira(p.sellingPrice)}
                      </td>

                      {/* Stock Quantity */}
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${
                            isLow
                              ? 'bg-amber-950/50 text-amber-400 border border-amber-800/40'
                              : 'bg-zinc-950 text-zinc-300 border border-zinc-800'
                          }`}
                        >
                          {isLow && <AlertTriangle className="w-3 h-3 text-amber-400" />}
                          {p.currentQuantity} units
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            title="View Specs"
                            onClick={() => setViewingProduct(p)}
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title="Edit"
                            onClick={() => {
                              setEditingProduct(p);
                              setIsFormOpen(true);
                            }}
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title={p.isDeactivated ? 'Reactivate' : 'Deactivate'}
                            onClick={() => setProductToToggleDeactivate(p)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              p.isDeactivated
                                ? 'text-emerald-400 hover:bg-emerald-950/30'
                                : 'text-zinc-400 hover:text-amber-400 hover:bg-zinc-800'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title="Delete"
                            onClick={() => setProductToDelete(p)}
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

      {/* Modals */}
      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        initialProduct={editingProduct}
      />

      <ProductDetailModal
        product={viewingProduct}
        onClose={() => setViewingProduct(null)}
        onEdit={(prod) => {
          setEditingProduct(prod);
          setIsFormOpen(true);
        }}
      />

      {/* Confirmation Modal for Deactivation / Reactivation */}
      <ConfirmModal
        isOpen={!!productToToggleDeactivate}
        onClose={() => setProductToToggleDeactivate(null)}
        onConfirm={confirmToggleDeactivate}
        title={
          productToToggleDeactivate?.isDeactivated
            ? 'Reactivate Product'
            : 'Deactivate Product'
        }
        description={
          productToToggleDeactivate?.isDeactivated ? (
            <span>
              Are you sure you want to reactivate{' '}
              <strong className="text-zinc-100 font-medium">
                {productToToggleDeactivate?.name}
              </strong>
              ? It will be restored to active inventory listings.
            </span>
          ) : (
            <span>
              Are you sure you want to deactivate{' '}
              <strong className="text-zinc-100 font-medium">
                {productToToggleDeactivate?.name}
              </strong>
              ? Deactivated products will be hidden from standard sales listings until reactivated.
            </span>
          )
        }
        confirmText={
          productToToggleDeactivate?.isDeactivated ? 'Reactivate' : 'Deactivate'
        }
        type={productToToggleDeactivate?.isDeactivated ? 'reactivate' : 'deactivate'}
      />

      {/* Confirmation Modal for Deletion */}
      <ConfirmModal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={confirmDeleteProduct}
        title="Delete Product"
        description={
          <span>
            Are you sure you want to permanently delete{' '}
            <strong className="text-zinc-100 font-medium">
              {productToDelete?.name}
            </strong>
            ? This action cannot be undone and will remove all associated stock records.
          </span>
        }
        confirmText="Delete Permanently"
        type="delete"
      />
    </div>
  );
};
