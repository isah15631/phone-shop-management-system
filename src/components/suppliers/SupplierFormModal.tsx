import React, { useState, useEffect } from 'react';
import { X, Truck, Save, AlertCircle } from 'lucide-react';
import { Supplier } from '../../types';
import { PRODUCT_CATEGORIES } from '../../data/productsData';

interface SupplierFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supplier: Supplier) => void;
  initialSupplier?: Supplier | null;
}

export const SupplierFormModal: React.FC<SupplierFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSupplier,
}) => {
  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    phone: '',
    email: '',
    address: '',
    productsSupplied: [],
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialSupplier) {
      setFormData({ ...initialSupplier });
    } else {
      setFormData({
        id: `sup-${Date.now()}`,
        name: '',
        phone: '',
        email: '',
        address: '',
        productsSupplied: ['Smartphones'],
        purchaseHistory: [],
      });
    }
    setError('');
  }, [initialSupplier, isOpen]);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryToggle = (cat: string) => {
    setFormData((prev) => {
      const current = prev.productsSupplied || [];
      if (current.includes(cat)) {
        return { ...prev, productsSupplied: current.filter((c) => c !== cat) };
      } else {
        return { ...prev, productsSupplied: [...current, cat] };
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError('Supplier name is required.');
      return;
    }
    if (!formData.phone?.trim()) {
      setError('Phone number is required.');
      return;
    }

    const supplierToSave: Supplier = {
      id: formData.id || `sup-${Date.now()}`,
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email?.trim() || '',
      address: formData.address?.trim() || '',
      productsSupplied:
        formData.productsSupplied && formData.productsSupplied.length > 0
          ? formData.productsSupplied
          : ['General Stock'],
      isDeactivated: formData.isDeactivated || false,
      purchaseHistory: formData.purchaseHistory || [],
    };

    onSave(supplierToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-xl my-8 overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-zinc-400" />
            <h3 className="text-base font-medium">
              {initialSupplier ? 'Edit Supplier' : 'Add New Supplier'}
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

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-zinc-400 font-medium">Supplier / Business Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name || ''}
                onChange={handleChange}
                placeholder="e.g. iHub Wholesale Ltd"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Phone Number *</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  placeholder="e.g. +234 803 123 4567"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 font-mono"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-medium">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                  placeholder="e.g. sales@ihubwholesale.ng"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-zinc-400 font-medium">Physical Address</label>
              <textarea
                name="address"
                value={formData.address || ''}
                onChange={handleChange}
                rows={2}
                placeholder="e.g. Suite 14, Otigba Street, Computer Village, Ikeja, Lagos"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
              />
            </div>

            {/* Products Supplied Selection */}
            <div className="space-y-2 pt-2 border-t border-zinc-800/80">
              <label className="text-zinc-400 font-medium block">
                Products Supplied (Select Categories)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PRODUCT_CATEGORIES.map((cat) => {
                  const isChecked = (formData.productsSupplied || []).includes(cat);
                  return (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => handleCategoryToggle(cat)}
                      className={`flex items-center gap-2 p-2 rounded-xl text-xs text-left border transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-zinc-800 text-zinc-100 border-zinc-600 font-medium'
                          : 'bg-zinc-950/60 text-zinc-400 border-zinc-800/80 hover:text-zinc-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="rounded border-zinc-700 bg-zinc-900 text-zinc-100 focus:ring-0 cursor-pointer"
                      />
                      <span className="truncate">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>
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
              <span>{initialSupplier ? 'Update Supplier' : 'Save Supplier'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
