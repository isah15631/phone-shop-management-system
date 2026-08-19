import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Save, 
  AlertCircle, 
  Calendar, 
  Tag, 
  Truck,
  Building2
} from 'lucide-react';
import { Product, Supplier, PurchaseRecord, PurchaseItem } from '../../types';

interface NewPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (purchase: PurchaseRecord, updatedProducts: Product[], updatedSuppliers: Supplier[]) => void;
  products: Product[];
  suppliers: Supplier[];
}

export const NewPurchaseModal: React.FC<NewPurchaseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  products,
  suppliers,
}) => {
  const activeSuppliers = suppliers.filter((s) => !s.isDeactivated);
  const activeProducts = products.filter((p) => !p.isDeactivated);

  const generateRefNumber = () => {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `PUR-${year}-${rand}`;
  };

  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [error, setError] = useState('');

  // Line item current pick inputs
  const [currentProductId, setCurrentProductId] = useState('');
  const [currentQty, setCurrentQty] = useState<number | ''>(1);
  const [currentCostPrice, setCurrentCostPrice] = useState<number | ''>('');

  useEffect(() => {
    if (isOpen) {
      setReferenceNumber(generateRefNumber());
      setPurchaseDate(new Date().toISOString().split('T')[0]);
      if (activeSuppliers.length > 0) {
        setSelectedSupplierId(activeSuppliers[0].id);
      } else {
        setSelectedSupplierId('');
      }
      setNotes('');
      setItems([]);
      setError('');
      setCurrentProductId(activeProducts.length > 0 ? activeProducts[0].id : '');
      if (activeProducts.length > 0) {
        setCurrentCostPrice(activeProducts[0].costPrice);
      } else {
        setCurrentCostPrice('');
      }
      setCurrentQty(1);
    }
  }, [isOpen]);

  // When selected product changes in line-item picker
  const handleProductSelectChange = (prodId: string) => {
    setCurrentProductId(prodId);
    const found = products.find((p) => p.id === prodId);
    if (found) {
      setCurrentCostPrice(found.costPrice);
    }
  };

  const handleAddLineItem = () => {
    if (!currentProductId) {
      setError('Please select a product to add.');
      return;
    }
    const qtyNum = Number(currentQty);
    const costNum = Number(currentCostPrice);

    if (isNaN(qtyNum) || qtyNum <= 0) {
      setError('Please enter a valid quantity greater than 0.');
      return;
    }
    if (isNaN(costNum) || costNum < 0) {
      setError('Please enter a valid cost price.');
      return;
    }

    const prod = products.find((p) => p.id === currentProductId);
    if (!prod) return;

    // Check if item already exists in items array
    const existingIndex = items.findIndex((i) => i.productId === currentProductId);
    if (existingIndex >= 0) {
      const updated = [...items];
      const newQty = updated[existingIndex].quantity + qtyNum;
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: newQty,
        costPrice: costNum, // update cost price if provided
        totalPrice: newQty * costNum,
      };
      setItems(updated);
    } else {
      const newItem: PurchaseItem = {
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        category: prod.category,
        quantity: qtyNum,
        costPrice: costNum,
        totalPrice: qtyNum * costNum,
      };
      setItems([...items, newItem]);
    }

    setError('');
    // Reset line item controls
    setCurrentQty(1);
  };

  const handleRemoveLineItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateItemQty = (index: number, newQty: number) => {
    if (newQty <= 0) return;
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx === index) {
          return {
            ...item,
            quantity: newQty,
            totalPrice: newQty * item.costPrice,
          };
        }
        return item;
      })
    );
  };

  const handleUpdateItemCost = (index: number, newCost: number) => {
    if (newCost < 0) return;
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx === index) {
          return {
            ...item,
            costPrice: newCost,
            totalPrice: item.quantity * newCost,
          };
        }
        return item;
      })
    );
  };

  const calculateGrandTotal = () => {
    return items.reduce((acc, item) => acc + item.totalPrice, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId) {
      setError('Please select a supplier.');
      return;
    }
    if (!referenceNumber.trim()) {
      setError('Purchase reference number is required.');
      return;
    }
    if (!purchaseDate) {
      setError('Purchase date is required.');
      return;
    }
    if (items.length === 0) {
      setError('Please add at least one product item to this purchase order.');
      return;
    }

    const supplier = suppliers.find((s) => s.id === selectedSupplierId);
    const supplierName = supplier ? supplier.name : 'Unknown Supplier';

    const grandTotal = calculateGrandTotal();

    const newPurchaseRecord: PurchaseRecord = {
      id: `pur-${Date.now()}`,
      referenceNumber: referenceNumber.trim(),
      supplierId: selectedSupplierId,
      supplierName,
      purchaseDate,
      items,
      totalAmount: grandTotal,
      notes: notes.trim(),
      status: 'Completed',
      createdAt: new Date().toISOString(),
    };

    // Automatically update inventory (products)
    const updatedProductsList = products.map((prod) => {
      const lineItem = items.find((i) => i.productId === prod.id);
      if (lineItem) {
        return {
          ...prod,
          currentQuantity: prod.currentQuantity + lineItem.quantity,
          costPrice: lineItem.costPrice, // update cost price to latest purchased price
        };
      }
      return prod;
    });

    // Automatically update supplier purchaseHistory
    const itemsSummaryStr = items
      .map((i) => `${i.quantity}x ${i.productName}`)
      .join(', ');

    const updatedSuppliersList = suppliers.map((sup) => {
      if (sup.id === selectedSupplierId) {
        const newPoRecord = {
          id: `po-${Date.now()}`,
          orderNumber: referenceNumber.trim(),
          date: purchaseDate,
          itemsSummary: itemsSummaryStr,
          totalAmount: grandTotal,
          status: 'Received' as const,
        };
        return {
          ...sup,
          purchaseHistory: [newPoRecord, ...(sup.purchaseHistory || [])],
        };
      }
      return sup;
    });

    onSave(newPurchaseRecord, updatedProductsList, updatedSuppliersList);
    onClose();
  };

  if (!isOpen) return null;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-3xl my-6 overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-zinc-800/80 rounded-xl border border-zinc-700/60">
              <ShoppingBag className="w-5 h-5 text-zinc-300" />
            </div>
            <div>
              <h3 className="text-base font-medium">Record New Purchase Order</h3>
              <p className="text-[11px] text-zinc-400">
                Restock inventory, update cost prices & track vendor history
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {error && (
            <div className="flex items-center gap-2 text-rose-400 bg-rose-950/40 border border-rose-800/60 p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Supplier & Ref Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Select Supplier */}
            <div className="space-y-1">
              <label className="text-zinc-400 font-medium flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-zinc-500" />
                Select Supplier *
              </label>
              <select
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500 cursor-pointer"
                required
              >
                {activeSuppliers.length === 0 ? (
                  <option value="">No Active Suppliers Found</option>
                ) : (
                  activeSuppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.phone})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Reference Number */}
            <div className="space-y-1">
              <label className="text-zinc-400 font-medium flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-zinc-500" />
                Reference Number *
              </label>
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="e.g. PUR-2026-001"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 font-mono"
                required
              />
            </div>

            {/* Purchase Date */}
            <div className="space-y-1">
              <label className="text-zinc-400 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                Purchase Date *
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500"
                required
              />
            </div>

          </div>

          {/* Add Line Items Section */}
          <div className="pt-3 border-t border-zinc-800 space-y-3">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Add Products Purchased
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-zinc-950/80 p-3 rounded-xl border border-zinc-800">
              
              {/* Product Selector */}
              <div className="sm:col-span-5 space-y-1">
                <label className="text-[10px] text-zinc-500 font-medium block">Select Product</label>
                <select
                  value={currentProductId}
                  onChange={(e) => handleProductSelectChange(e.target.value)}
                  className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 text-xs focus:outline-none focus:border-zinc-500 cursor-pointer"
                >
                  {activeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (In stock: {p.currentQuantity})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity Purchased */}
              <div className="sm:col-span-3 space-y-1">
                <label className="text-[10px] text-zinc-500 font-medium block">Qty Purchased</label>
                <input
                  type="number"
                  min="1"
                  value={currentQty}
                  onChange={(e) => setCurrentQty(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 10"
                  className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 text-xs placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              {/* Purchase/Cost Price */}
              <div className="sm:col-span-3 space-y-1">
                <label className="text-[10px] text-zinc-500 font-medium block">Cost Price (₦)</label>
                <input
                  type="number"
                  min="0"
                  value={currentCostPrice}
                  onChange={(e) => setCurrentCostPrice(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 450000"
                  className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 text-xs placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              {/* Add Button */}
              <div className="sm:col-span-1 flex items-end">
                <button
                  type="button"
                  onClick={handleAddLineItem}
                  className="w-full py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 font-medium rounded-lg flex items-center justify-center transition-colors cursor-pointer"
                  title="Add item to purchase order"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>

          {/* Selected Line Items Table */}
          <div className="border border-zinc-800 bg-zinc-950/40 rounded-xl overflow-hidden">
            <div className="p-3 bg-zinc-950/80 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-300">
                Purchase Order Line Items ({items.length})
              </span>
              <span className="text-[11px] text-zinc-400">
                Calculated Total: <strong className="text-zinc-100 font-semibold">{formatNaira(calculateGrandTotal())}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-zinc-500 border-b border-zinc-800/80 font-medium">
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Qty</th>
                    <th className="py-2.5 px-3">Unit Cost (₦)</th>
                    <th className="py-2.5 px-3">Line Total (₦)</th>
                    <th className="py-2.5 px-3 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/40 text-zinc-300">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-zinc-500">
                        No products added yet. Select a product above and click the (+) button.
                      </td>
                    </tr>
                  ) : (
                    items.map((item, index) => (
                      <tr key={index} className="hover:bg-zinc-800/20">
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-zinc-100">{item.productName}</div>
                          {item.sku && <div className="text-[10px] text-zinc-500 font-mono">{item.sku}</div>}
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateItemQty(index, Number(e.target.value))}
                            className="w-16 px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-center text-zinc-100 focus:outline-none"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min="0"
                            value={item.costPrice}
                            onChange={(e) => handleUpdateItemCost(index, Number(e.target.value))}
                            className="w-24 px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-zinc-100 focus:outline-none"
                          />
                        </td>
                        <td className="py-2.5 px-3 font-medium text-zinc-100">
                          {formatNaira(item.totalPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveLineItem(index)}
                            className="p-1 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/30 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">Purchase Notes / Remarks (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Received via DHL delivery, shipment verified"
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
            <div className="text-zinc-400 text-xs">
              Grand Total: <span className="text-zinc-100 text-sm font-semibold ml-1">{formatNaira(calculateGrandTotal())}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-950 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Order & Update Stock</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
