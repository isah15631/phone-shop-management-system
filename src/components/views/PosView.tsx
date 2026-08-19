import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  UserPlus, 
  CreditCard, 
  Banknote, 
  Building, 
  Tag, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Printer, 
  Percent, 
  DollarSign, 
  RotateCcw,
  Sparkles,
  Smartphone,
  Zap,
  Package
} from 'lucide-react';
import { 
  Product, 
  ProductCategory, 
  Customer, 
  CartItem, 
  SaleRecord, 
  CustomerSaleItem, 
  StockMovement 
} from '../../types';
import { INITIAL_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/productsData';
import { INITIAL_CUSTOMERS } from '../../data/customersData';
import { INITIAL_SALES } from '../../data/salesData';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/stockMovementsData';
import { CustomerFormModal } from '../customers/CustomerFormModal';
import { ReceiptModal } from '../pos/ReceiptModal';

export const PosView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    import('../../api').then(({ api }) => {
      Promise.all([
        api.getProducts(),
        api.getCustomers(),
        api.getSales(),
      ]).then(([productsData, customersData, salesData]) => {
        setProducts(productsData);
        setCustomers(customersData);
        setSales(salesData);
        setIsLoading(false);
      }).catch(err => {
        console.error('Failed to load POSView data:', err);
        setIsLoading(false);
      });
    });
  }, []);

  // Selected Category and Search
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);

  // Selected Customer ID (Default to Walk-in)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('cust-walkin');

  // Discount State
  const [discountType, setDiscountType] = useState<'none' | 'fixed' | 'percentage'>('none');
  const [discountValue, setDiscountValue] = useState<number | ''>('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'POS Card' | 'Bank Transfer'>('Cash');
  const [amountTendered, setAmountTendered] = useState<number | ''>('');

  // Modals State
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [completedSale, setCompletedSale] = useState<SaleRecord | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Sync handled per-operation via API

  // Handle Register New Customer from POS
  const handleSaveNewCustomer = (newCust: Customer) => {
    setCustomers((prev) => [newCust, ...prev]);
    setSelectedCustomerId(newCust.id);
  };

  // Filtered Products for Catalog Grid
  const activeProducts = products.filter((p) => !p.isDeactivated);

  const filteredProducts = activeProducts.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesCategory;

    const matchesSearch =
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.model.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      (p.imei && p.imei.toLowerCase().includes(term));

    return matchesCategory && matchesSearch;
  });

  // Add Product to Cart
  const handleAddToCart = (product: Product) => {
    if (product.currentQuantity <= 0) {
      setErrorMessage(`Cannot add "${product.name}" - item is out of stock!`);
      return;
    }

    setErrorMessage('');
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const currentQtyInCart = prevCart[existingIndex].quantity;
        if (currentQtyInCart + 1 > product.currentQuantity) {
          setErrorMessage(`Cannot add more "${product.name}". Only ${product.currentQuantity} units available.`);
          return prevCart;
        }

        const updated = [...prevCart];
        const newQty = currentQtyInCart + 1;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: newQty * updated[existingIndex].unitPrice,
        };
        return updated;
      }

      return [
        ...prevCart,
        {
          product,
          quantity: 1,
          unitPrice: product.sellingPrice,
          totalPrice: product.sellingPrice,
        },
      ];
    });
  };

  // Update Item Quantity in Cart
  const handleUpdateCartQty = (productId: string, delta: number) => {
    setErrorMessage('');
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;

            if (newQty > item.product.currentQuantity) {
              setErrorMessage(
                `Only ${item.product.currentQuantity} units of "${item.product.name}" available in stock.`
              );
              return item;
            }

            return {
              ...item,
              quantity: newQty,
              totalPrice: newQty * item.unitPrice,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  // Remove Item from Cart
  const handleRemoveFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Clear Cart
  const handleClearCart = () => {
    setCart([]);
    setDiscountType('none');
    setDiscountValue('');
    setAmountTendered('');
    setErrorMessage('');
  };

  // Cart Subtotal Calculation
  const subtotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);

  // Discount Amount Calculation
  let discountAmount = 0;
  if (discountType === 'fixed' && typeof discountValue === 'number') {
    discountAmount = Math.min(subtotal, Math.max(0, discountValue));
  } else if (discountType === 'percentage' && typeof discountValue === 'number') {
    const pct = Math.min(100, Math.max(0, discountValue));
    discountAmount = (subtotal * pct) / 100;
  }

  // Final Total
  const totalAmount = Math.max(0, subtotal - discountAmount);

  // Cost Total & Estimated Profit
  const costTotal = cart.reduce(
    (acc, item) => acc + item.product.costPrice * item.quantity,
    0
  );
  const estimatedProfit = totalAmount - costTotal;

  // Change Calculation (if Cash)
  const numTendered = Number(amountTendered) || 0;
  const changeGiven = paymentMethod === 'Cash' ? Math.max(0, numTendered - totalAmount) : 0;

  // Selected Customer Object
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];

  // Process and Complete Sale
  const handleCompleteSale = () => {
    if (cart.length === 0) {
      setErrorMessage('Cart is empty. Select products to perform sale.');
      return;
    }

    if (paymentMethod === 'Cash' && numTendered < totalAmount) {
      setErrorMessage(`Amount tendered (₦${numTendered.toLocaleString()}) is less than total amount due (₦${totalAmount.toLocaleString()}).`);
      return;
    }

    // Verify stock availability
    for (const item of cart) {
      const liveProd = products.find((p) => p.id === item.product.id);
      if (!liveProd || liveProd.currentQuantity < item.quantity) {
        setErrorMessage(`Insufficient stock for "${item.product.name}". Available: ${liveProd?.currentQuantity || 0}`);
        return;
      }
    }

    const invoiceNumber = `INV-2026-${Math.floor(100 + Math.random() * 900)}`;
    const saleId = `sale-${Date.now()}`;
    const timestamp = new Date().toISOString();

    const saleItems: CustomerSaleItem[] = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      category: item.product.category,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      costPrice: item.product.costPrice,
      totalPrice: item.totalPrice,
    }));

    const itemsSummary = cart
      .map((i) => `${i.quantity}x ${i.product.name}`)
      .join(', ');

    const newSaleRecord: SaleRecord = {
      id: saleId,
      invoiceNumber,
      customerId: selectedCustomer ? selectedCustomer.id : 'cust-walkin',
      customerName: selectedCustomer ? selectedCustomer.name : 'Walk-in Customer',
      customerPhone: selectedCustomer ? selectedCustomer.phone : 'N/A',
      items: saleItems,
      itemsSummary,
      subtotal,
      discountType,
      discountValue: Number(discountValue) || 0,
      discountAmount,
      totalAmount,
      costTotal,
      profit: estimatedProfit,
      paymentMethod,
      amountTendered: paymentMethod === 'Cash' ? numTendered : totalAmount,
      changeGiven: paymentMethod === 'Cash' ? changeGiven : 0,
      status: 'Completed',
      cashierName: 'Store Cashier',
      createdAt: timestamp,
    };

    // 1. DEDUCT STOCK IN PRODUCTS LIST (Local update, API call below)
    const updatedProductsList = products.map((prod) => {
      const cartMatch = cart.find((c) => c.product.id === prod.id);
      if (cartMatch) {
        return {
          ...prod,
          currentQuantity: Math.max(0, prod.currentQuantity - cartMatch.quantity),
        };
      }
      return prod;
    });

    // 2. APPEND TO CUSTOMER PURCHASE HISTORY (Local update, API call below)
    const updatedCustomersList = customers.map((cust) => {
      if (cust.id === newSaleRecord.customerId) {
        const customerSaleRecord = {
          id: saleId,
          invoiceNumber,
          date: timestamp.split('T')[0],
          items: saleItems,
          itemsSummary,
          totalAmount,
          paymentMethod,
          status: 'Completed' as const,
        };
        return {
          ...cust,
          purchaseHistory: [customerSaleRecord, ...(cust.purchaseHistory || [])],
        };
      }
      return cust;
    });

    // LOGIC TO SAVE VIA API
    import('../../api').then(({ api }) => {
      // 3. CREATE SALE IN DB
      api.createSale(newSaleRecord)
        .then(saved => setSales((prev) => [saved, ...prev]))
        .catch(err => console.error('Failed to create sale:', err));

      // 4. UPDATE PRODUCT QUANTITIES IN DB
      updatedProductsList.forEach(prod => {
        if (cart.some(c => c.product.id === prod.id)) {
          api.updateProduct(prod.id, prod).catch(err => console.error('Failed to update product stock:', err));
        }
      });
      setProducts(updatedProductsList);

      // 5. UPDATE CUSTOMER PURCHASE HISTORY IN DB
      const custToUpdate = updatedCustomersList.find(c => c.id === newSaleRecord.customerId);
      if (custToUpdate && custToUpdate.id !== 'cust-walkin') {
        api.updateCustomer(custToUpdate.id, custToUpdate).catch(err => console.error('Failed to update customer history:', err));
      }
      setCustomers(updatedCustomersList);

      // 6. LOG STOCK MOVEMENT ENTRIES (TYPE: OUT) IN DB
      cart.forEach((item) => {
        const liveProd = products.find((p) => p.id === item.product.id);
        const qtyBefore = liveProd ? liveProd.currentQuantity : 0;
        const qtyAfter = qtyBefore - item.quantity;
        const movement: StockMovement = {
          id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: item.product.id,
          productName: item.product.name,
          sku: item.product.sku,
          category: item.product.category,
          brand: item.product.brand,
          type: 'OUT',
          quantityChange: -item.quantity,
          quantityBefore: qtyBefore,
          quantityAfter: qtyAfter,
          reason: 'POS Sale',
          referenceId: invoiceNumber,
          notes: `Sold to ${newSaleRecord.customerName}`,
          performedBy: 'Store Cashier',
          timestamp,
        };
        api.createStockMovement(movement).catch(err => console.error('Failed to log stock movement:', err));
      });
    });

    // SHOW RECEIPT MODAL
    setCompletedSale(newSaleRecord);
    setIsReceiptModalOpen(true);

    // RESET POS CART
    setCart([]);
    setDiscountType('none');
    setDiscountValue('');
    setAmountTendered('');
    setErrorMessage('');
  };

  const formatNaira = (val: number) => `₦${val.toLocaleString()}`;

  return (
    <div id="pos-view-container" className="p-4 md:p-6 max-w-7xl mx-auto text-zinc-100 flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-5rem)]">
      
      {/* LEFT COLUMN: CATALOG SEARCH & PRODUCT SELECTION */}
      <div className="flex-1 flex flex-col space-y-4 min-w-0">
        
        {/* Top Search & Category Filter Header */}
        <div className="space-y-3 bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-medium text-zinc-100 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-zinc-400" />
                POS Product Catalog
              </h2>
              <p className="text-[11px] text-zinc-400">
                Click products to add directly to sale checkout
              </p>
            </div>

            <span className="text-[11px] text-zinc-500 font-mono">
              {filteredProducts.length} items available
            </span>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              id="pos-product-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product title, brand, model, SKU, or IMEI..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === 'All'
                  ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                  : 'text-zinc-400 hover:text-zinc-200 bg-zinc-950 border border-zinc-800'
              }`}
            >
              All Categories
            </button>

            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200 bg-zinc-950 border border-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 overflow-y-auto max-h-[calc(100vh-16rem)] pr-1 content-start">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-16 text-center text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
              <Package className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
              <p className="text-xs">No active inventory products found matching your search.</p>
            </div>
          ) : (
            filteredProducts.map((p) => {
              const isOut = p.currentQuantity <= 0;
              const isLow = p.currentQuantity <= p.minStockLevel && p.currentQuantity > 0;
              const itemInCart = cart.find((c) => c.product.id === p.id);

              return (
                <div
                  key={p.id}
                  onClick={() => !isOut && handleAddToCart(p)}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between group ${
                    isOut
                      ? 'bg-zinc-950/40 border-zinc-800/40 opacity-50 cursor-not-allowed'
                      : itemInCart
                      ? 'bg-zinc-900 border-zinc-500 shadow-md ring-1 ring-zinc-500 cursor-pointer'
                      : 'bg-zinc-900/50 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900 cursor-pointer'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-medium text-zinc-400 px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800">
                        {p.brand}
                      </span>

                      {/* Stock Badge */}
                      {isOut ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-950/60 text-rose-400 border border-rose-800/60">
                          Out of Stock
                        </span>
                      ) : isLow ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-950/60 text-amber-400 border border-amber-800/60">
                          Low: {p.currentQuantity} left
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-800/50">
                          Stock: {p.currentQuantity}
                        </span>
                      )}
                    </div>

                    <h3 className="font-medium text-xs text-zinc-100 group-hover:text-white line-clamp-2">
                      {p.name}
                    </h3>

                    <div className="text-[10px] text-zinc-500 font-mono space-x-2">
                      <span>SKU: {p.sku}</span>
                      {p.storageCapacity && <span>• {p.storageCapacity}</span>}
                      {p.ram && <span>• {p.ram} RAM</span>}
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-zinc-800/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-zinc-500 block">Selling Price</span>
                      <span className="font-bold text-sm text-zinc-100">{formatNaira(p.sellingPrice)}</span>
                    </div>

                    <button
                      type="button"
                      disabled={isOut}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isOut) handleAddToCart(p);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1 transition-all ${
                        isOut
                          ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                          : itemInCart
                          ? 'bg-zinc-100 text-zinc-950 hover:bg-white font-bold'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{itemInCart ? `In Cart (${itemInCart.quantity})` : 'Add'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>

      {/* RIGHT COLUMN: CART & CHECKOUT TERMINAL */}
      <div className="w-full lg:w-[420px] bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden shadow-xl shrink-0">
        
        {/* Cart Header */}
        <div className="p-4 border-b border-zinc-800 bg-zinc-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-zinc-800 rounded-lg text-zinc-200">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-medium text-zinc-100">POS Checkout Cart</h2>
              <p className="text-[10px] text-zinc-400">{cart.length} unique items in cart</p>
            </div>
          </div>

          {cart.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-[11px] text-rose-400 hover:text-rose-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="p-3 bg-rose-950/60 border-b border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span className="flex-1">{errorMessage}</span>
          </div>
        )}

        {/* Customer Selector Bar */}
        <div className="p-3 bg-zinc-950/40 border-b border-zinc-800/80 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400 font-medium flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-zinc-500" />
              Select Customer
            </span>

            <button
              type="button"
              onClick={() => setIsCustomerModalOpen(true)}
              className="text-[11px] text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <UserPlus className="w-3 h-3" />
              <span>+ Register New</span>
            </button>
          </div>

          <select
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 cursor-pointer"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.isWalkIn ? '(Walk-in Counter)' : `— ${c.phone}`}
              </option>
            ))}
          </select>
        </div>

        {/* Cart Line Items List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[220px] max-h-[320px] text-xs">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 space-y-2 py-8">
              <ShoppingCart className="w-8 h-8 text-zinc-700" />
              <p>Cart is currently empty.</p>
              <p className="text-[11px] text-zinc-600">Select items from the catalog on the left to start sale.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="p-3 bg-zinc-950/60 border border-zinc-800 rounded-xl flex items-center justify-between gap-2"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-zinc-100 truncate">{item.product.name}</h4>
                  <div className="text-[10px] text-zinc-500 font-mono flex items-center gap-2">
                    <span>{formatNaira(item.unitPrice)} each</span>
                    <span>• SKU: {item.product.sku}</span>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => handleUpdateCartQty(item.product.id, -1)}
                    className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-100 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center font-mono font-semibold text-xs text-zinc-100">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateCartQty(item.product.id, 1)}
                    className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-100 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                {/* Line Total */}
                <div className="text-right min-w-[70px]">
                  <span className="font-bold text-xs text-zinc-100 block">{formatNaira(item.totalPrice)}</span>
                </div>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => handleRemoveFromCart(item.product.id)}
                  className="p-1 text-zinc-500 hover:text-rose-400 rounded transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Calculation & Payment Controls Footer */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800 space-y-3 text-xs">
          
          {/* Subtotal */}
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span className="font-mono text-zinc-200">{formatNaira(subtotal)}</span>
          </div>

          {/* Discount controls */}
          <div className="space-y-1.5 pt-1 border-t border-zinc-800/60">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="flex items-center gap-1 text-[11px]">
                <Tag className="w-3 h-3 text-zinc-500" />
                Authorized Discount
              </span>

              <div className="flex items-center gap-1">
                {(['none', 'fixed', 'percentage'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setDiscountType(t);
                      if (t === 'none') setDiscountValue('');
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                      discountType === t
                        ? 'bg-zinc-100 text-zinc-950 font-bold'
                        : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {t === 'none' ? 'None' : t === 'fixed' ? '₦ Fixed' : '% Pct'}
                  </button>
                ))}
              </div>
            </div>

            {discountType !== 'none' && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value ? Number(e.target.value) : '')}
                  placeholder={discountType === 'fixed' ? 'e.g. 2000' : 'e.g. 5'}
                  className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
                />
                <span className="text-[11px] font-mono text-rose-400 whitespace-nowrap">
                  -{formatNaira(discountAmount)}
                </span>
              </div>
            )}
          </div>

          {/* Final Total */}
          <div className="flex justify-between items-center pt-2 border-t border-zinc-800 text-sm font-bold text-zinc-100">
            <span>Total Payable</span>
            <span className="text-base text-white">{formatNaira(totalAmount)}</span>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] text-zinc-400 font-medium block">Payment Method</span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash')}
                className={`py-2 px-2 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 transition-all cursor-pointer border ${
                  paymentMethod === 'Cash'
                    ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                }`}
              >
                <Banknote className="w-3.5 h-3.5" />
                Cash
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('POS Card')}
                className={`py-2 px-2 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 transition-all cursor-pointer border ${
                  paymentMethod === 'POS Card'
                    ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                POS Card
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Bank Transfer')}
                className={`py-2 px-2 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1 transition-all cursor-pointer border ${
                  paymentMethod === 'Bank Transfer'
                    ? 'bg-zinc-100 text-zinc-950 border-white font-semibold'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                Transfer
              </button>
            </div>
          </div>

          {/* Cash Tendered Calculator (if Cash selected) */}
          {paymentMethod === 'Cash' && (
            <div className="p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-zinc-400 font-medium">Amount Tendered (₦)</span>
                {changeGiven > 0 && (
                  <span className="text-[10px] font-semibold text-emerald-400">
                    Change: {formatNaira(changeGiven)}
                  </span>
                )}
              </div>

              <input
                type="number"
                min="0"
                value={amountTendered}
                onChange={(e) => setAmountTendered(e.target.value ? Number(e.target.value) : '')}
                placeholder={`Minimum ${formatNaira(totalAmount)}`}
                className="w-full px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
              />

              {/* Quick Preset Cash Buttons */}
              <div className="flex items-center gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => setAmountTendered(totalAmount)}
                  className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300 font-mono cursor-pointer"
                >
                  Exact
                </button>

                {[5000, 10000, 20000, 50000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountTendered(preset)}
                    className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300 font-mono cursor-pointer"
                  >
                    ₦{(preset / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Submit Complete Sale Button */}
          <button
            type="button"
            onClick={handleCompleteSale}
            disabled={cart.length === 0}
            className={`w-full py-3 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer ${
              cart.length === 0
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-zinc-100 hover:bg-white text-zinc-950 font-bold'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Complete Sale & Generate Receipt</span>
          </button>

        </div>

      </div>

      {/* Customer Modal */}
      <CustomerFormModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSave={handleSaveNewCustomer}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        sale={completedSale}
        onNewSale={() => {
          setIsReceiptModalOpen(false);
          setCompletedSale(null);
        }}
      />

    </div>
  );
};
