import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sliders, 
  Plus, 
  Minus, 
  Save, 
  AlertCircle, 
  PackageCheck, 
  Tag, 
  FileText 
} from 'lucide-react';
import { Product, StockMovement, MovementReason } from '../../types';

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  selectedProduct: Product | null;
  onSaveAdjustment: (updatedProduct: Product, movement: StockMovement) => void;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  isOpen,
  onClose,
  products,
  selectedProduct,
  onSaveAdjustment,
}) => {
  const activeProducts = products.filter((p) => !p.isDeactivated);

  const [productId, setProductId] = useState<string>('');
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'reduce' | 'set'>('add');
  const [quantityInput, setQuantityInput] = useState<number | ''>(1);
  const [reason, setReason] = useState<MovementReason>('Stocktake Audit Correction');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      setNotes('');
      setAdjustmentType('add');
      setQuantityInput(1);
      setReason('Stocktake Audit Correction');

      if (selectedProduct) {
        setProductId(selectedProduct.id);
      } else if (activeProducts.length > 0) {
        setProductId(activeProducts[0].id);
      } else {
        setProductId('');
      }
    }
  }, [isOpen, selectedProduct]);

  if (!isOpen) return null;

  const currentProd = products.find((p) => p.id === productId);

  const calculatePreview = () => {
    if (!currentProd) return { qtyBefore: 0, qtyAfter: 0, change: 0 };
    const qtyBefore = currentProd.currentQuantity;
    const inputVal = Number(quantityInput) || 0;

    let qtyAfter = qtyBefore;
    let change = 0;

    if (adjustmentType === 'add') {
      change = inputVal;
      qtyAfter = qtyBefore + inputVal;
    } else if (adjustmentType === 'reduce') {
      change = -inputVal;
      qtyAfter = Math.max(0, qtyBefore - inputVal);
    } else if (adjustmentType === 'set') {
      qtyAfter = Math.max(0, inputVal);
      change = qtyAfter - qtyBefore;
    }

    return { qtyBefore, qtyAfter, change };
  };

  const { qtyBefore, qtyAfter, change } = calculatePreview();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProd) {
      setError('Please select a valid product to adjust.');
      return;
    }

    const inputVal = Number(quantityInput);
    if (isNaN(inputVal) || inputVal < 0) {
      setError('Please enter a valid non-negative quantity.');
      return;
    }

    if (adjustmentType === 'reduce' && currentProd.currentQuantity - inputVal < 0) {
      setError(`Cannot reduce quantity below 0. Current stock is ${currentProd.currentQuantity}.`);
      return;
    }

    if (change === 0) {
      setError('Adjustment results in no change to inventory quantity.');
      return;
    }

    const refNum = `ADJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const updatedProduct: Product = {
      ...currentProd,
      currentQuantity: qtyAfter,
    };

    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      productId: currentProd.id,
      productName: currentProd.name,
      sku: currentProd.sku,
      category: currentProd.category,
      brand: currentProd.brand,
      type: change > 0 ? 'IN' : change < 0 ? 'OUT' : 'ADJUSTMENT',
      quantityChange: change,
      quantityBefore: qtyBefore,
      quantityAfter: qtyAfter,
      reason,
      referenceId: refNum,
      notes: notes.trim() || undefined,
      performedBy: 'Store Auditor',
      timestamp: new Date().toISOString(),
    };

    onSaveAdjustment(updatedProduct, newMovement);
    onClose();
  };

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-zinc-800/80 rounded-xl border border-zinc-700/60">
              <Sliders className="w-5 h-5 text-zinc-300" />
            </div>
            <div>
              <h3 className="text-base font-medium">Adjust Stock Quantity</h3>
              <p className="text-[11px] text-zinc-400">
                Perform manual audit adjustments, log damage, or correct inventory counts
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          {error && (
            <div className="flex items-center gap-2 text-rose-400 bg-rose-950/40 border border-rose-800/60 p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Select Product */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">Select Product *</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500 cursor-pointer"
            >
              {activeProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — Current: {p.currentQuantity} units ({p.sku})
                </option>
              ))}
            </select>
          </div>

          {/* Current Stock Preview Card */}
          {currentProd && (
            <div className="p-3 bg-zinc-950/60 border border-zinc-800 rounded-xl grid grid-cols-3 gap-2 text-center">
              <div>
                <span className="text-[10px] text-zinc-500 font-medium uppercase">Current Stock</span>
                <p className="text-sm font-semibold text-zinc-200 mt-0.5">{qtyBefore} units</p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-medium uppercase">Change</span>
                <p
                  className={`text-sm font-semibold mt-0.5 ${
                    change > 0
                      ? 'text-emerald-400'
                      : change < 0
                      ? 'text-rose-400'
                      : 'text-zinc-400'
                  }`}
                >
                  {change > 0 ? `+${change}` : change} units
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-medium uppercase">New Stock</span>
                <p className="text-sm font-semibold text-zinc-100 mt-0.5">{qtyAfter} units</p>
              </div>
            </div>
          )}

          {/* Adjustment Mode selector */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">Adjustment Action *</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setAdjustmentType('add')}
                className={`py-2 px-3 rounded-xl border text-center font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  adjustmentType === 'add'
                    ? 'bg-emerald-950/60 border-emerald-700/80 text-emerald-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Stock
              </button>

              <button
                type="button"
                onClick={() => setAdjustmentType('reduce')}
                className={`py-2 px-3 rounded-xl border text-center font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  adjustmentType === 'reduce'
                    ? 'bg-rose-950/60 border-rose-700/80 text-rose-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Minus className="w-3.5 h-3.5" />
                Reduce Stock
              </button>

              <button
                type="button"
                onClick={() => setAdjustmentType('set')}
                className={`py-2 px-3 rounded-xl border text-center font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  adjustmentType === 'set'
                    ? 'bg-zinc-800 border-zinc-600 text-zinc-100'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                Set Exact Qty
              </button>
            </div>
          </div>

          {/* Quantity Input */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">
              {adjustmentType === 'add' && 'Quantity to Add'}
              {adjustmentType === 'reduce' && 'Quantity to Remove'}
              {adjustmentType === 'set' && 'New Total Quantity'} *
            </label>
            <input
              type="number"
              min="1"
              value={quantityInput}
              onChange={(e) => setQuantityInput(e.target.value ? Number(e.target.value) : '')}
              placeholder="e.g. 5"
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono text-sm"
              required
            />
          </div>

          {/* Reason selector */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">Reason for Adjustment *</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as MovementReason)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500 cursor-pointer"
            >
              <option value="Stocktake Audit Correction">Stocktake Audit Correction</option>
              <option value="Damaged / Expired">Damaged / Expired Item</option>
              <option value="Internal Demo / Sample">Internal Demo / Display Unit</option>
              <option value="Customer Return">Customer Return Restock</option>
              <option value="Supplier Return">Returned to Supplier</option>
              <option value="Manual Adjustment">Manual Adjustment</option>
            </select>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">Audit Notes / Explanations (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Provide reason context, box condition, or audit log details..."
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-800">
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
              <span>Confirm & Log Adjustment</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
