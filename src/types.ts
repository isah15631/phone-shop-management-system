export type UserRole = 'Admin' | 'Sales Staff';

export interface UserAccount {
  id: string;
  username: string;
  passwordHash: string; // Plaintext or hashed representation for demo auth
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
  createdAt: string;
}

export interface UserSession {
  user: UserAccount | null;
  isLoggedIn: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  iconName: string;
}

export type ProductCategory =
  | 'Smartphones'
  | 'Feature phones'
  | 'Chargers'
  | 'Earphones'
  | 'Power banks'
  | 'Cables'
  | 'Screen protectors'
  | 'Other accessories';

export interface Product {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: ProductCategory;
  sku: string;
  costPrice: number;
  sellingPrice: number;
  currentQuantity: number;
  minStockLevel: number;
  description?: string;
  isDeactivated?: boolean;
  // Phone specific fields
  imei?: string;
  storageCapacity?: string;
  ram?: string;
  colour?: string;
  networkType?: string;
}

export interface PurchaseOrderRecord {
  id: string;
  orderNumber: string;
  date: string;
  itemsSummary: string;
  totalAmount: number;
  status: 'Received' | 'Pending' | 'Cancelled';
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  sku?: string;
  category?: string;
  quantity: number;
  costPrice: number;
  totalPrice: number;
}

export interface PurchaseRecord {
  id: string;
  referenceNumber: string;
  supplierId: string;
  supplierName: string;
  purchaseDate: string;
  items: PurchaseItem[];
  totalAmount: number;
  notes?: string;
  status: 'Completed' | 'Pending' | 'Cancelled';
  createdAt?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  productsSupplied: string[];
  isDeactivated?: boolean;
  purchaseHistory: PurchaseOrderRecord[];
}

export interface CustomerSaleItem {
  productId: string;
  productName: string;
  sku?: string;
  category?: string;
  quantity: number;
  unitPrice: number;
  costPrice?: number;
  totalPrice: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  items: CustomerSaleItem[];
  itemsSummary: string;
  subtotal: number;
  discountType: 'none' | 'fixed' | 'percentage';
  discountValue: number;
  discountAmount: number;
  totalAmount: number;
  costTotal: number;
  profit: number;
  paymentMethod: 'Cash' | 'POS Card' | 'Bank Transfer';
  amountTendered?: number;
  changeGiven?: number;
  status: 'Completed' | 'Refunded';
  cashierName: string;
  createdAt: string;
  notes?: string;
}

export interface CustomerSaleRecord {
  id: string;
  invoiceNumber: string;
  date: string;
  items: CustomerSaleItem[];
  itemsSummary: string;
  totalAmount: number;
  paymentMethod: 'Cash' | 'POS Card' | 'Bank Transfer';
  status: 'Completed' | 'Refunded';
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  isWalkIn?: boolean;
  isDeactivated?: boolean;
  createdAt: string;
  purchaseHistory: CustomerSaleRecord[];
}


export interface ReturnItem {
  productId: string;
  productName: string;
  sku?: string;
  category?: string;
  quantityReturned: number;
  unitPrice: number;
  totalRefundAmount: number;
  restockToInventory: boolean;
  condition: 'Good / Resellable' | 'Defective' | 'Damaged';
}

export interface ReturnRecord {
  id: string;
  returnNumber: string;
  saleId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  items: ReturnItem[];
  itemsSummary: string;
  totalRefundAmount: number;
  refundMethod: 'Cash' | 'Bank Transfer' | 'Store Credit';
  reason: string;
  notes?: string;
  processedBy: string;
  createdAt: string;
}

export type MovementType = 'IN' | 'OUT' | 'ADJUSTMENT';

export type MovementReason =
  | 'Purchase Order Restock'
  | 'POS Sale'
  | 'Customer Return'
  | 'Supplier Return'
  | 'Damaged / Expired'
  | 'Stocktake Audit Correction'
  | 'Internal Demo / Sample'
  | 'Initial Stocking'
  | 'Manual Adjustment';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category: ProductCategory;
  brand: string;
  type: MovementType;
  quantityChange: number; // positive for IN, negative for OUT
  quantityBefore: number;
  quantityAfter: number;
  reason: MovementReason | string;
  referenceId?: string; // e.g. PUR-2026-081 or INV-2026-042 or ADJ-2026-001
  notes?: string;
  performedBy: string;
  timestamp: string;
}

export interface ShopSettings {
  shopName: string;
  shopAddress: string;
  phoneNumber: string;
  email: string;
  receiptHeaderInfo: string;
  receiptFooterInfo: string;
  taxRegistrationNumber?: string;
  currencySymbol: string;
  currencyCode: string;
  defaultLowStockThreshold: number;
  enableLowStockAlerts: boolean;
}

