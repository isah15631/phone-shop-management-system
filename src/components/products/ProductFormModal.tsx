import React, { useState, useEffect } from 'react';
import { X, Smartphone, Save, AlertCircle } from 'lucide-react';
import { Product, ProductCategory } from '../../types';
import { PRODUCT_CATEGORIES } from '../../data/productsData';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  initialProduct?: Product | null;
}

const COMMON_BRANDS = [
  'Apple',
  'Samsung',
  'Tecno',
  'Infinix',
  'Xiaomi',
  'Oraimo',
  'Anker',
  'Google',
  'Oppo',
  'Vivo',
  'Nokia',
  'OnePlus',
  'Huawei',
  'Sony',
  'Generic',
];

const STORAGE_OPTIONS = ['16GB', '32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];
const RAM_OPTIONS = ['1GB', '2GB', '3GB', '4GB', '6GB', '8GB', '12GB', '16GB'];
const COLOUR_OPTIONS = [
  'Space Grey',
  'Silver',
  'Gold',
  'Rose Gold',
  'Black',
  'Jet Black',
  'Midnight Green',
  'Pacific Blue',
  'Sierra Blue',
  'Deep Purple',
  'Natural Titanium',
  'Space Black',
  'Blue',
  'Red',
  'Purple',
  'White',
  'Green',
  'Yellow',
  'Coral',
  'Pink',
];
const NETWORK_OPTIONS = ['5G', '4G LTE', '3G', '2G/GSM', 'Wi-Fi Only'];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProduct,
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    brand: 'Apple',
    model: '',
    category: 'Smartphones',
    sku: '',
    costPrice: 0,
    sellingPrice: 0,
    currentQuantity: 1,
    minStockLevel: 2,
    description: '',
    imei: '',
    storageCapacity: '128GB',
    ram: '4GB',
    colour: 'Space Grey',
    networkType: '4G LTE',
  });

  const [customStorage, setCustomStorage] = useState('');
  const [customRam, setCustomRam] = useState('');
  const [customColour, setCustomColour] = useState('');
  const [isCustomStorage, setIsCustomStorage] = useState(false);
  const [isCustomRam, setIsCustomRam] = useState(false);
  const [isCustomColour, setIsCustomColour] = useState(false);

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialProduct) {
      setFormData({ ...initialProduct });

      if (initialProduct.storageCapacity && !STORAGE_OPTIONS.includes(initialProduct.storageCapacity)) {
        setIsCustomStorage(true);
        setCustomStorage(initialProduct.storageCapacity);
      } else {
        setIsCustomStorage(false);
        setCustomStorage('');
      }

      if (initialProduct.ram && !RAM_OPTIONS.includes(initialProduct.ram)) {
        setIsCustomRam(true);
        setCustomRam(initialProduct.ram);
      } else {
        setIsCustomRam(false);
        setCustomRam('');
      }

      if (initialProduct.colour && !COLOUR_OPTIONS.includes(initialProduct.colour)) {
        setIsCustomColour(true);
        setCustomColour(initialProduct.colour);
      } else {
        setIsCustomColour(false);
        setCustomColour('');
      }
    } else {
      setFormData({
        id: `prod-${Date.now()}`,
        name: '',
        brand: 'Apple',
        model: '',
        category: 'Smartphones',
        sku: `SKU-${Math.floor(100000 + Math.random() * 900000)}`,
        costPrice: 0,
        sellingPrice: 0,
        currentQuantity: 1,
        minStockLevel: 2,
        description: '',
        imei: '',
        storageCapacity: '128GB',
        ram: '4GB',
        colour: 'Space Grey',
        networkType: '4G LTE',
      });
      setIsCustomStorage(false);
      setIsCustomRam(false);
      setIsCustomColour(false);
      setCustomStorage('');
      setCustomRam('');
      setCustomColour('');
    }
    setError('');
  }, [initialProduct, isOpen]);

  if (!isOpen) return null;

  const isPhoneCategory =
    formData.category === 'Smartphones' || formData.category === 'Feature phones';

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleStorageSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'CUSTOM') {
      setIsCustomStorage(true);
      setFormData((prev) => ({ ...prev, storageCapacity: customStorage }));
    } else {
      setIsCustomStorage(false);
      setFormData((prev) => ({ ...prev, storageCapacity: val }));
    }
  };

  const handleRamSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'CUSTOM') {
      setIsCustomRam(true);
      setFormData((prev) => ({ ...prev, ram: customRam }));
    } else {
      setIsCustomRam(false);
      setFormData((prev) => ({ ...prev, ram: val }));
    }
  };

  const handleColourSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'CUSTOM') {
      setIsCustomColour(true);
      setFormData((prev) => ({ ...prev, colour: customColour }));
    } else {
      setIsCustomColour(false);
      setFormData((prev) => ({ ...prev, colour: val }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!formData.category) {
      setError('Category is required.');
      return;
    }
    if ((formData.sellingPrice ?? 0) <= 0) {
      setError('Please enter a valid selling price.');
      return;
    }

    const finalStorage = isCustomStorage ? customStorage.trim() : formData.storageCapacity?.trim();
    const finalRam = isCustomRam ? customRam.trim() : formData.ram?.trim();
    const finalColour = isCustomColour ? customColour.trim() : formData.colour?.trim();

    const productToSave: Product = {
      id: formData.id || `prod-${Date.now()}`,
      name: formData.name.trim(),
      brand: formData.brand?.trim() || 'Generic',
      model: formData.model?.trim() || formData.name.trim(),
      category: formData.category as ProductCategory,
      sku: formData.sku?.trim() || `SKU-${Math.floor(100000 + Math.random() * 900000)}`,
      costPrice: Number(formData.costPrice) || 0,
      sellingPrice: Number(formData.sellingPrice) || 0,
      currentQuantity: Number(formData.currentQuantity) || 0,
      minStockLevel: Number(formData.minStockLevel) || 1,
      description: formData.description?.trim(),
      isDeactivated: formData.isDeactivated || false,
      ...(isPhoneCategory
        ? {
            imei: formData.imei?.trim(),
            storageCapacity: finalStorage,
            ram: finalRam,
            colour: finalColour,
            networkType: formData.networkType?.trim(),
          }
        : {}),
    };

    onSave(productToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl my-8 overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-zinc-400" />
            <h3 className="text-base font-medium">
              {initialProduct ? 'Edit Product' : 'Register New Product'}
            </h3>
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
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {error && (
            <div className="flex items-center gap-2 text-rose-400 bg-rose-950/40 border border-rose-800/60 p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Core Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-zinc-400 font-medium">Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name || ''}
                onChange={handleChange}
                placeholder="e.g. iPhone 13 Pro Max 256GB Sierra Blue"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 font-medium">Category *</label>
              <select
                name="category"
                value={formData.category || 'Smartphones'}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Brand Dropdown + Suggestions Combo */}
            <div className="space-y-1">
              <label className="text-zinc-400 font-medium">Brand (Select or Type New)</label>
              <div className="relative">
                <input
                  type="text"
                  name="brand"
                  list="brand-suggestions-list"
                  value={formData.brand || ''}
                  onChange={handleChange}
                  placeholder="Select or type brand..."
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
                <datalist id="brand-suggestions-list">
                  {COMMON_BRANDS.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 font-medium">Model</label>
              <input
                type="text"
                name="model"
                value={formData.model || ''}
                onChange={handleChange}
                placeholder="e.g. iPhone 13 Pro Max"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 font-medium">SKU / Product Code</label>
              <input
                type="text"
                name="sku"
                value={formData.sku || ''}
                onChange={handleChange}
                placeholder="e.g. APL-IP13PM-256"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
              />
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="pt-2 border-t border-zinc-800/80">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-3">
              Pricing & Inventory
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Cost Price (₦)</label>
                <input
                  type="number"
                  name="costPrice"
                  value={formData.costPrice ?? ''}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Selling Price (₦) *</label>
                <input
                  type="number"
                  name="sellingPrice"
                  value={formData.sellingPrice ?? ''}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Current Stock</label>
                <input
                  type="number"
                  name="currentQuantity"
                  value={formData.currentQuantity ?? ''}
                  onChange={handleChange}
                  placeholder="1"
                  min="0"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Min Alert Level</label>
                <input
                  type="number"
                  name="minStockLevel"
                  value={formData.minStockLevel ?? ''}
                  onChange={handleChange}
                  placeholder="2"
                  min="0"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>
            </div>
          </div>

          {/* Conditional Phone Hardware Specs using Dropdowns */}
          {isPhoneCategory && (
            <div className="pt-2 border-t border-zinc-800/80 space-y-3">
              <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Phone Hardware Specs
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Storage Capacity Dropdown */}
                <div className="space-y-1">
                  <label className="text-zinc-400 font-medium">Storage Capacity</label>
                  <select
                    value={isCustomStorage ? 'CUSTOM' : (formData.storageCapacity || '128GB')}
                    onChange={handleStorageSelect}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    {STORAGE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    <option value="CUSTOM">Custom Value...</option>
                  </select>
                  {isCustomStorage && (
                    <input
                      type="text"
                      value={customStorage}
                      onChange={(e) => {
                        setCustomStorage(e.target.value);
                        setFormData((prev) => ({ ...prev, storageCapacity: e.target.value }));
                      }}
                      placeholder="e.g. 512MB or 2TB"
                      className="w-full mt-1.5 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 text-xs placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  )}
                </div>

                {/* RAM Dropdown */}
                <div className="space-y-1">
                  <label className="text-zinc-400 font-medium">RAM</label>
                  <select
                    value={isCustomRam ? 'CUSTOM' : (formData.ram || '4GB')}
                    onChange={handleRamSelect}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    {RAM_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    <option value="CUSTOM">Custom Value...</option>
                  </select>
                  {isCustomRam && (
                    <input
                      type="text"
                      value={customRam}
                      onChange={(e) => {
                        setCustomRam(e.target.value);
                        setFormData((prev) => ({ ...prev, ram: e.target.value }));
                      }}
                      placeholder="e.g. 512MB"
                      className="w-full mt-1.5 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 text-xs placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  )}
                </div>

                {/* Colour Dropdown */}
                <div className="space-y-1">
                  <label className="text-zinc-400 font-medium">Colour</label>
                  <select
                    value={isCustomColour ? 'CUSTOM' : (formData.colour || 'Space Grey')}
                    onChange={handleColourSelect}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    {COLOUR_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    <option value="CUSTOM">Custom Colour...</option>
                  </select>
                  {isCustomColour && (
                    <input
                      type="text"
                      value={customColour}
                      onChange={(e) => {
                        setCustomColour(e.target.value);
                        setFormData((prev) => ({ ...prev, colour: e.target.value }));
                      }}
                      placeholder="Type custom colour..."
                      className="w-full mt-1.5 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 text-xs placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                    />
                  )}
                </div>

                {/* IMEI Number */}
                <div className="space-y-1">
                  <label className="text-zinc-400 font-medium">IMEI Number (Optional)</label>
                  <input
                    type="text"
                    name="imei"
                    value={formData.imei || ''}
                    onChange={handleChange}
                    placeholder="e.g. 352093081234567"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 font-mono"
                  />
                </div>

                {/* Network Type Dropdown */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-zinc-400 font-medium">Network Type (Optional)</label>
                  <select
                    name="networkType"
                    value={formData.networkType || '4G LTE'}
                    onChange={handleChange}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-500"
                  >
                    {NETWORK_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="pt-2 border-t border-zinc-800/80 space-y-1">
            <label className="text-zinc-400 font-medium">Product Description</label>
            <textarea
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              rows={2}
              placeholder="Add product details, condition, or special notes..."
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-950 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white rounded-xl transition-all cursor-pointer flex items-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{initialProduct ? 'Update Product' : 'Save Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

