import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, AlertCircle, Phone, Mail, MapPin, UserCheck, Shield } from 'lucide-react';
import { Customer } from '../../types';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  customerToEdit?: Customer | null;
}

export const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customerToEdit,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (customerToEdit) {
        setName(customerToEdit.name);
        setPhone(customerToEdit.phone || '');
        setEmail(customerToEdit.email || '');
        setAddress(customerToEdit.address || '');
        setIsWalkIn(!!customerToEdit.isWalkIn);
      } else {
        setName('');
        setPhone('');
        setEmail('');
        setAddress('');
        setIsWalkIn(false);
      }
      setError('');
    }
  }, [isOpen, customerToEdit]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Customer name is required.');
      return;
    }

    if (!isWalkIn && !phone.trim()) {
      setError('Phone number is required for registered customers.');
      return;
    }

    const updatedCustomer: Customer = {
      id: customerToEdit ? customerToEdit.id : `cust-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim() || 'N/A',
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      isWalkIn,
      isDeactivated: customerToEdit ? customerToEdit.isDeactivated : false,
      createdAt: customerToEdit ? customerToEdit.createdAt : new Date().toISOString(),
      purchaseHistory: customerToEdit ? customerToEdit.purchaseHistory : [],
    };

    onSave(updatedCustomer);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg my-6 overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-zinc-800/80 rounded-xl border border-zinc-700/60">
              <UserPlus className="w-5 h-5 text-zinc-300" />
            </div>
            <div>
              <h3 className="text-base font-medium">
                {customerToEdit ? 'Edit Customer Record' : 'Register New Customer'}
              </h3>
              <p className="text-[11px] text-zinc-400">
                {customerToEdit
                  ? 'Update customer contact info and delivery address'
                  : 'Add a new client profile for purchase tracking & receipts'}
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

          {/* Walk-in Checkbox Toggle */}
          <div className="p-3 bg-zinc-950/60 border border-zinc-800 rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-medium text-zinc-200 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-zinc-400" />
                Walk-in / Casual Customer
              </span>
              <p className="text-[10px] text-zinc-500">
                Check this if creating a generic counter account for quick anonymous sales
              </p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isWalkIn}
                onChange={(e) => setIsWalkIn(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-zinc-100"></div>
            </label>
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">Customer Full Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chief Emeka Nwosu or Walk-in Buyer"
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
              required
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-zinc-500" />
              Phone Number {!isWalkIn && '*'}
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 0803 456 7890"
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 font-mono"
              required={!isWalkIn}
            />
          </div>

          {/* Email Address */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-zinc-500" />
              Email Address (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. customer@example.com"
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Location / Address */}
          <div className="space-y-1">
            <label className="text-zinc-400 font-medium flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-zinc-500" />
              Delivery Address / City (Optional)
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              placeholder="e.g. 14 Joel Ogunnaike Street, Ikeja GRA, Lagos"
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
              <span>{customerToEdit ? 'Save Changes' : 'Register Customer'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
