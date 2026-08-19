import React from 'react';
import { X, Smartphone, Edit3, ShieldAlert, Cpu, Tag, Layers, CheckCircle } from 'lucide-react';
import { Product } from '../../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onEdit: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onEdit,
}) => {
  if (!product) return null;

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;
  const margin = product.sellingPrice - product.costPrice;
  const isLowStock = product.currentQuantity <= product.minStockLevel;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-zinc-400" />
            <h3 className="text-base font-medium truncate">{product.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          
          {/* Status & Category row */}
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
              {product.category}
            </span>

            {product.isDeactivated ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-rose-950/50 text-rose-400 border border-rose-800/50">
                Deactivated
              </span>
            ) : isLowStock ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-950/50 text-amber-400 border border-amber-800/50 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" />
                Low Stock ({product.currentQuantity} remaining)
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-800/50 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                In Stock ({product.currentQuantity} units)
              </span>
            )}
          </div>

          {/* Pricing grid */}
          <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div>
              <p className="text-[10px] text-zinc-500 uppercase font-medium">Selling Price</p>
              <p className="text-sm font-semibold text-zinc-100">{formatNaira(product.sellingPrice)}</p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 uppercase font-medium">Cost Price</p>
              <p className="text-sm font-medium text-zinc-400">{formatNaira(product.costPrice)}</p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 uppercase font-medium">Profit Margin</p>
              <p className="text-sm font-semibold text-emerald-400">{formatNaira(margin)}</p>
            </div>
          </div>

          {/* Product Specs */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              General Attributes
            </h4>
            <div className="grid grid-cols-2 gap-2 text-zinc-300">
              <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                <p className="text-zinc-500 text-[10px]">Brand</p>
                <p className="font-medium text-zinc-200">{product.brand || 'N/A'}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                <p className="text-zinc-500 text-[10px]">Model</p>
                <p className="font-medium text-zinc-200">{product.model || 'N/A'}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                <p className="text-zinc-500 text-[10px]">SKU Code</p>
                <p className="font-mono text-zinc-200">{product.sku}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                <p className="text-zinc-500 text-[10px]">Min Stock Level</p>
                <p className="font-medium text-zinc-200">{product.minStockLevel} units</p>
              </div>
            </div>
          </div>

          {/* Hardware Specs if phone */}
          {(product.storageCapacity || product.ram || product.colour || product.imei || product.networkType) && (
            <div className="space-y-3 pt-2 border-t border-zinc-800/80">
              <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                Phone Specs
              </h4>
              <div className="grid grid-cols-2 gap-2 text-zinc-300">
                {product.storageCapacity && (
                  <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                    <p className="text-zinc-500 text-[10px]">Storage</p>
                    <p className="font-medium text-zinc-200">{product.storageCapacity}</p>
                  </div>
                )}
                {product.ram && (
                  <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                    <p className="text-zinc-500 text-[10px]">RAM</p>
                    <p className="font-medium text-zinc-200">{product.ram}</p>
                  </div>
                )}
                {product.colour && (
                  <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                    <p className="text-zinc-500 text-[10px]">Colour</p>
                    <p className="font-medium text-zinc-200">{product.colour}</p>
                  </div>
                )}
                {product.networkType && (
                  <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60">
                    <p className="text-zinc-500 text-[10px]">Network</p>
                    <p className="font-medium text-zinc-200">{product.networkType}</p>
                  </div>
                )}
                {product.imei && (
                  <div className="p-2.5 rounded-lg bg-zinc-950/40 border border-zinc-800/60 col-span-2">
                    <p className="text-zinc-500 text-[10px]">IMEI Number</p>
                    <p className="font-mono text-zinc-200">{product.imei}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          {product.description && (
            <div className="pt-2 border-t border-zinc-800/80">
              <p className="text-zinc-500 text-[10px] uppercase font-semibold mb-1">Description</p>
              <p className="text-zinc-300 leading-relaxed bg-zinc-950/40 p-3 rounded-xl border border-zinc-800/60">
                {product.description}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-zinc-800 bg-zinc-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 rounded-xl border border-zinc-800 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(product);
            }}
            className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Product</span>
          </button>
        </div>

      </div>
    </div>
  );
};
