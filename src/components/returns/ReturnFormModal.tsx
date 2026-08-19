import React, { useState } from 'react';
import { X, Search, CheckCircle2, RotateCcw, AlertTriangle, Package, DollarSign, Calendar, User, Tag } from 'lucide-react';
import { SaleRecord, CustomerSaleItem, ReturnRecord, ReturnItem } from '../../types';

interface ReturnFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  sales: SaleRecord[];
  onSaveReturn: (newReturn: ReturnRecord, restockedItemsList: { productId: string; qty: number }[]) => void;
}

export const ReturnFormModal: React.FC<ReturnFormModalProps> = ({
  isOpen,
  onClose,
  sales,
  onSaveReturn,
}) => {
  if (!isOpen) return null;

  // Step state: 'select-sale' | 'enter-return-details'
  const [step, setStep] = useState<'select-sale' | 'enter-return-details'>('select-sale');

  // Search Sale State
  const [searchInvoice, setSearchInvoice] = useState('');
  const [selectedSale, setSelectedSale] = useState<SaleRecord | null>(null);

  // Return Items State
  // Map of productId -> { selected: boolean, qty: number, condition: 'Good / Resellable' | 'Defective' | 'Damaged', restock: boolean }
  const [returnItemsState, setReturnItemsState] = useState<
    Record<
      string,
      {
        selected: boolean;
        qty: number;
        condition: 'Good / Resellable' | 'Defective' | 'Damaged';
        restock: boolean;
      }
    >
  >({});

  // Return Details
  const [reason, setReason] = useState<string>('Defective / Not Working');
  const [customReason, setCustomReason] = useState<string>('');
  const [refundMethod, setRefundMethod] = useState<'Cash' | 'Bank Transfer' | 'Store Credit'>('Cash');
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Filter completed sales
  const completedSales = sales.filter((s) => s.status === 'Completed');

  const filteredSales = completedSales.filter((s) => {
    const term = searchInvoice.toLowerCase().trim();
    if (!term) return true;
    return (
      s.invoiceNumber.toLowerCase().includes(term) ||
      s.customerName.toLowerCase().includes(term) ||
      (s.customerPhone && s.customerPhone.toLowerCase().includes(term)) ||
      s.itemsSummary.toLowerCase().includes(term)
    );
  });

  // Handle Select Sale
  const handleSelectSale = (sale: SaleRecord) => {
    setSelectedSale(sale);
    
    // Initialize item states
    const initialState: Record<
      string,
      {
        selected: boolean;
        qty: number;
        condition: 'Good / Resellable' | 'Defective' | 'Damaged';
        restock: boolean;
      }
    > = {};

    sale.items.forEach((item) => {
      initialState[item.productId] = {
        selected: true,
        qty: item.quantity,
        condition: 'Good / Resellable',
        restock: true,
      };
    });

    setReturnItemsState(initialState);
    setErrorMessage('');
    setStep('enter-return-details');
  };

  // Toggle Item Selection
  const handleToggleItem = (productId: string) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        selected: !prev[productId]?.selected,
      },
    }));
  };

  // Change Quantity
  const handleQtyChange = (productId: string, maxQty: number, val: number) => {
    const validQty = Math.max(1, Math.min(maxQty, val));
    setReturnItemsState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        qty: validQty,
      },
    }));
  };

  // Change Condition
  const handleConditionChange = (
    productId: string,
    condition: 'Good / Resellable' | 'Defective' | 'Damaged'
  ) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        condition,
        // Auto uncheck restock if defective/damaged
        restock: condition === 'Good / Resellable',
      },
    }));
  };

  // Toggle Restock
  const handleRestockToggle = (productId: string) => {
    setReturnItemsState((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        restock: !prev[productId]?.restock,
      },
    }));
  };

  // Total Refund Calculation
  let totalRefund = 0;
  if (selectedSale) {
    selectedSale.items.forEach((item) => {
      const state = returnItemsState[item.productId];
      if (state && state.selected) {
        totalRefund += item.unitPrice * state.qty;
      }
    });
  }

  // Handle Submit Return
  const handleSubmitReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSale) return;

    // Validate at least one item selected
    const selectedItemKeys = Object.keys(returnItemsState).filter(
      (k) => returnItemsState[k]?.selected
    );

    if (selectedItemKeys.length === 0) {
      setErrorMessage('Please select at least one item to return.');
      return;
    }

    const finalReason = reason === 'Other' ? customReason || 'Other reason' : reason;
    const returnNumber = `RET-2026-${Math.floor(100 + Math.random() * 900)}`;
    const timestamp = new Date().toISOString();

    const returnItems: ReturnItem[] = [];
    const restockedItemsList: { productId: string; qty: number }[] = [];

    selectedSale.items.forEach((item) => {
      const state = returnItemsState[item.productId];
      if (state && state.selected) {
        const itemRefundAmount = item.unitPrice * state.qty;

        returnItems.push({
          productId: item.productId,
          productName: item.productName,
          sku: item.sku,
          category: item.category,
          quantityReturned: state.qty,
          unitPrice: item.unitPrice,
          totalRefundAmount: itemRefundAmount,
          restockToInventory: state.restock,
          condition: state.condition,
        });

        if (state.restock) {
          restockedItemsList.push({
            productId: item.productId,
            qty: state.qty,
          });
        }
      }
    });

    const itemsSummary = returnItems
      .map((i) => `${i.quantityReturned}x ${i.productName}`)
      .join(', ');

    const newReturnRecord: ReturnRecord = {
      id: `ret-${Date.now()}`,
      returnNumber,
      saleId: selectedSale.id,
      invoiceNumber: selectedSale.invoiceNumber,
      customerId: selectedSale.customerId,
      customerName: selectedSale.customerName,
      items: returnItems,
      itemsSummary,
      totalRefundAmount: totalRefund,
      refundMethod,
      reason: finalReason,
      notes,
      processedBy: 'Blessing (Store Mgr)',
      createdAt: timestamp,
    };

    onSaveReturn(newReturnRecord, restockedItemsList);
  };

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-zinc-100 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950/60">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-zinc-800 text-rose-400 rounded-lg">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                {step === 'select-sale' ? 'Select Original Sale Invoice' : `Record Return for ${selectedSale?.invoiceNumber}`}
              </h3>
              <p className="text-[11px] text-zinc-400">
                {step === 'select-sale'
                  ? 'Find original sale transaction to process return'
                  : `Customer: ${selectedSale?.customerName}`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
          
          {errorMessage && (
            <div className="p-3 bg-rose-950/60 border border-rose-800/80 text-rose-300 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: SELECT ORIGINAL SALE */}
          {step === 'select-sale' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchInvoice}
                  onChange={(e) => setSearchInvoice(e.target.value)}
                  placeholder="Search invoice number (e.g. INV-2026-104), customer name, or phone..."
                  className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                />
              </div>

              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {filteredSales.length === 0 ? (
                  <div className="py-12 text-center text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
                    <Package className="w-6 h-6 mx-auto mb-1 text-zinc-600" />
                    <p>No completed sales matching your search query.</p>
                  </div>
                ) : (
                  filteredSales.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => handleSelectSale(s)}
                      className="p-3.5 bg-zinc-950/60 border border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-zinc-100 group-hover:text-white">
                            {s.invoiceNumber}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-mono">
                            {new Date(s.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="text-zinc-300 font-medium">{s.customerName}</div>
                        <div className="text-[11px] text-zinc-500 line-clamp-1">{s.itemsSummary}</div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-bold text-zinc-100 block">{formatNaira(s.totalAmount)}</span>
                        <span className="text-[10px] text-emerald-400 font-medium">Select →</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* STEP 2: ENTER RETURN DETAILS */}
          {step === 'enter-return-details' && selectedSale && (
            <form onSubmit={handleSubmitReturn} className="space-y-4">
              
              {/* Back to Sale selection button */}
              <button
                type="button"
                onClick={() => setStep('select-sale')}
                className="text-zinc-400 hover:text-zinc-200 text-[11px] font-medium flex items-center gap-1 mb-2 cursor-pointer"
              >
                ← Back to Sale Selection
              </button>

              {/* Items to Return List */}
              <div className="space-y-2">
                <label className="font-semibold text-zinc-300 block text-xs">
                  Select Product(s) Being Returned:
                </label>

                {selectedSale.items.map((item) => {
                  const state = returnItemsState[item.productId] || {
                    selected: true,
                    qty: item.quantity,
                    condition: 'Good / Resellable',
                    restock: true,
                  };

                  return (
                    <div
                      key={item.productId}
                      className={`p-3.5 rounded-xl border transition-all space-y-3 ${
                        state.selected
                          ? 'bg-zinc-950 border-zinc-700'
                          : 'bg-zinc-950/40 border-zinc-800/60 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={state.selected}
                            onChange={() => handleToggleItem(item.productId)}
                            className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-rose-500 focus:ring-0 cursor-pointer"
                          />
                          <div>
                            <span className="font-semibold text-zinc-100 block">{item.productName}</span>
                            <span className="text-[10px] text-zinc-500 font-mono">
                              Unit Price: {formatNaira(item.unitPrice)} • Originally Purchased: {item.quantity}
                            </span>
                          </div>
                        </label>

                        {state.selected && (
                          <div className="text-right">
                            <span className="font-bold text-rose-400 text-xs font-mono block">
                              {formatNaira(item.unitPrice * state.qty)}
                            </span>
                          </div>
                        )}
                      </div>

                      {state.selected && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-zinc-800 text-[11px]">
                          
                          {/* Return Qty */}
                          <div>
                            <span className="text-zinc-400 block mb-1">Return Quantity:</span>
                            <input
                              type="number"
                              min="1"
                              max={item.quantity}
                              value={state.qty}
                              onChange={(e) =>
                                handleQtyChange(item.productId, item.quantity, parseInt(e.target.value) || 1)
                              }
                              className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg font-mono text-zinc-100"
                            />
                          </div>

                          {/* Item Condition */}
                          <div>
                            <span className="text-zinc-400 block mb-1">Item Condition:</span>
                            <select
                              value={state.condition}
                              onChange={(e) =>
                                handleConditionChange(
                                  item.productId,
                                  e.target.value as 'Good / Resellable' | 'Defective' | 'Damaged'
                                )
                              }
                              className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 cursor-pointer"
                            >
                              <option value="Good / Resellable">Good / Resellable</option>
                              <option value="Defective">Defective / Not Working</option>
                              <option value="Damaged">Damaged / Cracked</option>
                            </select>
                          </div>

                          {/* Restock Checkbox */}
                          <div className="flex items-center pt-4">
                            <label className="flex items-center gap-1.5 cursor-pointer text-zinc-300 text-[11px]">
                              <input
                                type="checkbox"
                                checked={state.restock}
                                onChange={() => handleRestockToggle(item.productId)}
                                className="w-3.5 h-3.5 rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-0 cursor-pointer"
                              />
                              <span>Restock to Inventory</span>
                            </label>
                          </div>

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* General Reason & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
                <div>
                  <label className="font-semibold text-zinc-300 block mb-1">Return Reason:</label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 cursor-pointer"
                  >
                    <option value="Defective / Not Working">Defective / Not Working</option>
                    <option value="Customer Changed Mind">Customer Changed Mind</option>
                    <option value="Wrong Product Model">Wrong Product Model Delivered</option>
                    <option value="Damaged Item">Damaged in Transit</option>
                    <option value="Other">Other Reason</option>
                  </select>
                  {reason === 'Other' && (
                    <input
                      type="text"
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      placeholder="Specify reason..."
                      className="w-full mt-2 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100"
                    />
                  )}
                </div>

                <div>
                  <label className="font-semibold text-zinc-300 block mb-1">Refund Method:</label>
                  <select
                    value={refundMethod}
                    onChange={(e) =>
                      setRefundMethod(e.target.value as 'Cash' | 'Bank Transfer' | 'Store Credit')
                    }
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 cursor-pointer"
                  >
                    <option value="Cash">Cash Refund</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Store Credit">Store Credit Voucher</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-zinc-300 block mb-1">Additional Internal Notes:</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add inspection notes or serial/IMEI details..."
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
                />
              </div>

              {/* Total Refund Banner */}
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between font-bold text-sm">
                <span className="text-zinc-300">Total Refund Payable:</span>
                <span className="text-rose-400 text-base">{formatNaira(totalRefund)}</span>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 rounded-xl border border-zinc-800 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={totalRefund <= 0}
                  className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                    totalRefund <= 0
                      ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      : 'bg-zinc-100 hover:bg-white text-zinc-950 shadow-md'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Execute Return & Refund ({formatNaira(totalRefund)})</span>
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
