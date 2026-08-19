import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Receipt, 
  DollarSign, 
  AlertTriangle, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  FileText, 
  Sliders, 
  Store,
  Printer,
  ShieldCheck
} from 'lucide-react';
import { ShopSettings } from '../../types';
import { INITIAL_SHOP_SETTINGS } from '../../data/settingsData';

export const SettingsView: React.FC = () => {
  const [settings, setSettings] = useState<ShopSettings>(INITIAL_SHOP_SETTINGS);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      api.getSettings().then(data => {
        if (data) setSettings(data);
      }).catch(err => console.error("Failed to fetch settings:", err));
    });
  }, []);

  const [isSavedToast, setIsSavedToast] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'receipt' | 'inventory' | 'preview'>('general');

  // Handle Input Changes
  const handleChange = (field: keyof ShopSettings, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle Save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    import('../../api').then(({ api }) => {
      api.saveSettings(settings).then(updated => {
        if (updated) setSettings(updated);
        setIsSavedToast(true);
        setTimeout(() => {
          setIsSavedToast(false);
        }, 3000);
      }).catch(err => console.error("Error saving settings:", err));
    });
  };

  // Handle Reset Defaults
  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all business settings to initial defaults?')) {
      import('../../api').then(({ api }) => {
        api.saveSettings(INITIAL_SHOP_SETTINGS).then(updated => {
          if (updated) setSettings(updated);
          else setSettings(INITIAL_SHOP_SETTINGS);
          setIsSavedToast(true);
          setTimeout(() => {
            setIsSavedToast(false);
          }, 3000);
        }).catch(err => console.error("Error resetting settings:", err));
      });
    }
  };

  return (
    <div id="business-settings-container" className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto text-zinc-100">
      
      {/* Toast Notification */}
      {isSavedToast && (
        <div className="fixed top-5 right-5 z-50 p-4 bg-emerald-950 border border-emerald-800 text-emerald-200 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold animate-in fade-in slide-in-from-top duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="text-zinc-100 font-bold">Business Settings Saved Successfully!</p>
            <p className="text-emerald-300 font-normal text-[11px]">System and POS receipts have been updated.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-900">
        <div>
          <h1 className="text-lg font-medium text-zinc-100 flex items-center gap-2">
            <Store className="w-5 h-5 text-zinc-400" />
            Business & Store Settings
          </h1>
          <p className="text-xs text-zinc-400">
            Configure shop profile, contact info, receipt templates, tax numbers, and inventory thresholds
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 font-medium rounded-xl text-xs flex items-center gap-1.5 transition-colors border border-zinc-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 border-b border-zinc-800/80 pb-px text-xs no-print">
        <button
          onClick={() => setActiveSubTab('general')}
          className={`px-4 py-2.5 font-medium rounded-t-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'general'
              ? 'bg-zinc-900 text-zinc-100 border-t border-x border-zinc-800 font-bold'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Shop Identity & Contact</span>
        </button>

        <button
          onClick={() => setActiveSubTab('receipt')}
          className={`px-4 py-2.5 font-medium rounded-t-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'receipt'
              ? 'bg-zinc-900 text-zinc-100 border-t border-x border-zinc-800 font-bold'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Receipt & Invoice Text</span>
        </button>

        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`px-4 py-2.5 font-medium rounded-t-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'inventory'
              ? 'bg-zinc-900 text-zinc-100 border-t border-x border-zinc-800 font-bold'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Inventory & Currency</span>
        </button>

        <button
          onClick={() => setActiveSubTab('preview')}
          className={`px-4 py-2.5 font-medium rounded-t-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'preview'
              ? 'bg-zinc-900 text-zinc-100 border-t border-x border-zinc-800 font-bold'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>Live Receipt Preview</span>
        </button>
      </div>

      {/* Main Settings Form Grid */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Settings Fields */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* TAB 1: GENERAL SHOP INFO */}
          {activeSubTab === 'general' && (
            <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100 pb-2 border-b border-zinc-800">
                <Store className="w-4 h-4 text-zinc-400" />
                <span>Shop Identity & Business Details</span>
              </div>

              {/* Shop Name */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300 block">Shop Name / Business Title:</label>
                <div className="relative">
                  <Store className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={settings.shopName}
                    onChange={(e) => handleChange('shopName', e.target.value)}
                    placeholder="e.g. Apple Village"
                    className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 font-medium"
                  />
                </div>
              </div>

              {/* Shop Address */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300 block">Physical Store Address:</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-2.5 text-zinc-500" />
                  <textarea
                    rows={2}
                    required
                    value={settings.shopAddress}
                    onChange={(e) => handleChange('shopAddress', e.target.value)}
                    placeholder="e.g. 14 Computer Village, Ikeja, Lagos, Nigeria"
                    className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>
              </div>

              {/* Contact Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300 block">Phone Number:</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      required
                      value={settings.phoneNumber}
                      onChange={(e) => handleChange('phoneNumber', e.target.value)}
                      placeholder="+234 803 000 1122"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300 block">Email Address:</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="email"
                      required
                      value={settings.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="support@mobistock.ng"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>
              </div>

              {/* Tax Registration Number */}
              <div className="space-y-1 pt-2 border-t border-zinc-800/80">
                <label className="text-xs font-medium text-zinc-300 block">
                  Tax Registration Number (TIN / VAT #):
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={settings.taxRegistrationNumber || ''}
                    onChange={(e) => handleChange('taxRegistrationNumber', e.target.value)}
                    placeholder="e.g. TIN-98765432-001"
                    className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">Optional: Printed on customer tax receipts for compliance</p>
              </div>

            </div>
          )}

          {/* TAB 2: RECEIPT & INVOICE TEXT */}
          {activeSubTab === 'receipt' && (
            <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100 pb-2 border-b border-zinc-800">
                <Receipt className="w-4 h-4 text-zinc-400" />
                <span>Customer Receipt Customization</span>
              </div>

              {/* Receipt Header Tagline */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300 block">Receipt Header Subtitle / Tagline:</label>
                <input
                  type="text"
                  value={settings.receiptHeaderInfo}
                  onChange={(e) => handleChange('receiptHeaderInfo', e.target.value)}
                  placeholder="e.g. Official Electronics & Accessories Retailer"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
                <p className="text-[10px] text-zinc-500">Appears right below the store name at the top of receipts</p>
              </div>

              {/* Receipt Footer Message */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300 block">Receipt Footer & Warranty Terms:</label>
                <textarea
                  rows={4}
                  value={settings.receiptFooterInfo}
                  onChange={(e) => handleChange('receiptFooterInfo', e.target.value)}
                  placeholder="e.g. Thank you for shopping with us! No refunds on electrical items after 7 days."
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
                <p className="text-[10px] text-zinc-500">
                  Printed at the bottom of thermal sales vouchers and return slips
                </p>
              </div>

            </div>
          )}

          {/* TAB 3: INVENTORY & CURRENCY */}
          {activeSubTab === 'inventory' && (
            <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100 pb-2 border-b border-zinc-800">
                <Sliders className="w-4 h-4 text-zinc-400" />
                <span>Inventory Alerts & Currency Configuration</span>
              </div>

              {/* Default Low Stock Threshold */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300 block">
                    Default Low-Stock Threshold Quantity:
                  </label>
                  <div className="relative">
                    <AlertTriangle className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" />
                    <input
                      type="number"
                      min="1"
                      required
                      value={settings.defaultLowStockThreshold}
                      onChange={(e) =>
                        handleChange('defaultLowStockThreshold', parseInt(e.target.value) || 1)
                      }
                      className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 font-mono font-bold"
                    />
                  </div>
                  <p className="text-[10px] text-zinc-500">
                    Products with stock below this quantity trigger low-stock warnings
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300 block">Currency Symbol & Code:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={settings.currencySymbol}
                      onChange={(e) => handleChange('currencySymbol', e.target.value)}
                      placeholder="₦"
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 font-mono font-bold text-center"
                    />
                    <input
                      type="text"
                      required
                      value={settings.currencyCode}
                      onChange={(e) => handleChange('currencyCode', e.target.value)}
                      placeholder="NGN"
                      className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 font-mono font-bold text-center uppercase"
                    />
                  </div>
                </div>
              </div>

              {/* Low Stock Alerts Toggle */}
              <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-zinc-200 block">
                    Enable Low-Stock Badge Alerts
                  </span>
                  <p className="text-[10px] text-zinc-500">
                    Display visual warning indicators across product tables & POS terminal
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableLowStockAlerts}
                    onChange={(e) => handleChange('enableLowStockAlerts', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

            </div>
          )}

          {/* TAB 4: PREVIEW OPTION */}
          {activeSubTab === 'preview' && (
            <div className="p-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-3">
              <h3 className="text-sm font-semibold text-zinc-100">Live Thermal Receipt Preview</h3>
              <p className="text-xs text-zinc-400">
                This is a live representation of how receipts will look when printed out by cashiers on standard thermal paper.
              </p>
            </div>
          )}

          {/* Save Button Bar */}
          <div className="p-4 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl flex items-center justify-between no-print">
            <span className="text-xs text-zinc-400">
              Changes take effect immediately across all POS terminals and printable receipts.
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md"
            >
              <Save className="w-4 h-4" />
              <span>Save Business Settings</span>
            </button>
          </div>

        </div>

        {/* Right Column: Live Paper Receipt Card Preview */}
        <div className="space-y-4">
          <div className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 uppercase tracking-wider">
            <Printer className="w-4 h-4 text-zinc-400" />
            <span>Live Receipt Mockup</span>
          </div>

          <div className="bg-white text-zinc-900 rounded-2xl p-6 shadow-2xl font-mono text-xs space-y-3 select-text border border-zinc-200">
            
            {/* Store Title Header */}
            <div className="text-center space-y-0.5 pb-3 border-b border-zinc-300">
              <h2 className="text-base font-bold tracking-tight text-black uppercase">
                {settings.shopName || 'SHOP NAME'}
              </h2>
              <p className="text-[10px] text-zinc-600 font-sans italic">{settings.receiptHeaderInfo}</p>
              <p className="text-[10px] text-zinc-500 pt-1">{settings.shopAddress}</p>
              <p className="text-[10px] text-zinc-500">Tel: {settings.phoneNumber}</p>
              <p className="text-[10px] text-zinc-500">{settings.email}</p>
              {settings.taxRegistrationNumber && (
                <p className="text-[9px] text-zinc-500">TIN: {settings.taxRegistrationNumber}</p>
              )}
            </div>

            {/* Receipt Sample Meta */}
            <div className="text-[10px] space-y-0.5 py-1 border-b border-zinc-200 text-zinc-600">
              <div className="flex justify-between">
                <span>Receipt #:</span>
                <span className="font-bold text-black">INV-2026-999</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier:</span>
                <span>Blessing (Store Mgr)</span>
              </div>
            </div>

            {/* Sample Items Table */}
            <div className="space-y-1 py-1 text-[10px]">
              <div className="flex justify-between font-bold text-zinc-500 border-b border-zinc-200 pb-1">
                <span>ITEM</span>
                <span>QTY</span>
                <span className="text-right">PRICE</span>
              </div>

              <div className="flex justify-between">
                <span className="w-1/2 truncate">Samsung Galaxy A15 128GB</span>
                <span className="text-center">1</span>
                <span className="text-right font-bold">{settings.currencySymbol}145,000</span>
              </div>

              <div className="flex justify-between">
                <span className="w-1/2 truncate">Anker Powerline USB-C</span>
                <span className="text-center">2</span>
                <span className="text-right font-bold">{settings.currencySymbol}14,000</span>
              </div>
            </div>

            {/* Totals */}
            <div className="pt-2 border-t border-zinc-300 text-[11px] space-y-1">
              <div className="flex justify-between">
                <span className="text-zinc-500">Subtotal:</span>
                <span>{settings.currencySymbol}159,000</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-black pt-1 border-t border-zinc-200">
                <span>TOTAL PAID:</span>
                <span>{settings.currencySymbol}159,000</span>
              </div>
            </div>

            {/* Footer Message */}
            <div className="pt-4 border-t border-zinc-200 text-center text-[9px] text-zinc-500 space-y-1">
              <p className="font-sans italic">{settings.receiptFooterInfo}</p>
              <p className="font-mono text-[8px] text-zinc-400 pt-2">*** THANK YOU FOR YOUR CUSTOM ***</p>
            </div>

          </div>
        </div>

      </form>

    </div>
  );
};
