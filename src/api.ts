import axios from 'axios';
import { Product, Customer, Supplier, UserAccount, ShopSettings, SaleRecord, PurchaseRecord, ReturnRecord, StockMovement } from './types';

const API_BASE_URL = 'http://localhost:8081/api';

// Helper to serialize complex nested objects to JSON string fields for backend storage
const toBackendSale = (sale: SaleRecord) => ({
  ...sale,
  itemsJson: JSON.stringify(sale.items ?? []),
  items: undefined,
});
const fromBackendSale = (s: any): SaleRecord => ({
  ...s,
  items: s.itemsJson ? JSON.parse(s.itemsJson) : [],
});

const toBackendPurchase = (p: PurchaseRecord) => ({
  ...p,
  itemsJson: JSON.stringify(p.items ?? []),
  items: undefined,
});
const fromBackendPurchase = (p: any): PurchaseRecord => ({
  ...p,
  items: p.itemsJson ? JSON.parse(p.itemsJson) : [],
});

const toBackendReturn = (r: ReturnRecord) => ({
  ...r,
  itemsJson: JSON.stringify(r.items ?? []),
  items: undefined,
});
const fromBackendReturn = (r: any): ReturnRecord => ({
  ...r,
  items: r.itemsJson ? JSON.parse(r.itemsJson) : [],
});

const toBackendSupplier = (s: Supplier) => ({
  ...s,
  productsSuppliedJson: JSON.stringify(s.productsSupplied ?? []),
  productsSupplied: undefined,
  purchaseHistoryJson: JSON.stringify(s.purchaseHistory ?? []),
  purchaseHistory: undefined,
});
const fromBackendSupplier = (s: any): Supplier => ({
  ...s,
  productsSupplied: s.productsSuppliedJson
    ? JSON.parse(s.productsSuppliedJson)
    : (Array.isArray(s.productsSupplied) ? s.productsSupplied : []),
  purchaseHistory: s.purchaseHistoryJson
    ? JSON.parse(s.purchaseHistoryJson)
    : (Array.isArray(s.purchaseHistory) ? s.purchaseHistory : []),
});

const fromBackendCustomer = (c: any): Customer => ({
  ...c,
  purchaseHistory: c.purchaseHistoryJson
    ? JSON.parse(c.purchaseHistoryJson)
    : (Array.isArray(c.purchaseHistory) ? c.purchaseHistory : []),
});

export const api = {
  // Products
  getProducts: () => axios.get<Product[]>(`${API_BASE_URL}/products`).then(res => res.data),
  createProduct: (product: Product) => axios.post<Product>(`${API_BASE_URL}/products`, product).then(res => res.data),
  updateProduct: (id: string, product: Product) => axios.put<Product>(`${API_BASE_URL}/products/${id}`, product).then(res => res.data),
  deleteProduct: (id: string) => axios.delete(`${API_BASE_URL}/products/${id}`),

  // Customers
  getCustomers: () => axios.get<any[]>(`${API_BASE_URL}/customers`).then(res => res.data.map(fromBackendCustomer)),
  createCustomer: (customer: Customer) => axios.post<Customer>(`${API_BASE_URL}/customers`, customer).then(res => fromBackendCustomer(res.data)),
  updateCustomer: (id: string, customer: Customer) => axios.put<Customer>(`${API_BASE_URL}/customers/${id}`, customer).then(res => fromBackendCustomer(res.data)),
  deleteCustomer: (id: string) => axios.delete(`${API_BASE_URL}/customers/${id}`),

  // Suppliers
  getSuppliers: () => axios.get<any[]>(`${API_BASE_URL}/suppliers`).then(res => res.data.map(fromBackendSupplier)),
  createSupplier: (supplier: Supplier) => axios.post<any>(`${API_BASE_URL}/suppliers`, toBackendSupplier(supplier)).then(res => fromBackendSupplier(res.data)),
  updateSupplier: (id: string, supplier: Supplier) => axios.put<any>(`${API_BASE_URL}/suppliers/${id}`, toBackendSupplier(supplier)).then(res => fromBackendSupplier(res.data)),
  deleteSupplier: (id: string) => axios.delete(`${API_BASE_URL}/suppliers/${id}`),

  // Users
  getUsers: () => axios.get<UserAccount[]>(`${API_BASE_URL}/useraccounts`).then(res => res.data),
  createUser: (user: UserAccount) => axios.post<UserAccount>(`${API_BASE_URL}/useraccounts`, user).then(res => res.data),
  updateUser: (id: string, user: UserAccount) => axios.put<UserAccount>(`${API_BASE_URL}/useraccounts/${id}`, user).then(res => res.data),
  deleteUser: (id: string) => axios.delete(`${API_BASE_URL}/useraccounts/${id}`),

  // Settings
  getSettings: () => axios.get<ShopSettings[]>(`${API_BASE_URL}/shopsettingss`).then(res => res.data[0] || null),
  saveSettings: (settings: ShopSettings & { id?: number }) => {
    if (settings.id) {
      return axios.put<ShopSettings>(`${API_BASE_URL}/shopsettingss/${settings.id}`, settings).then(res => res.data);
    } else {
      return axios.post<ShopSettings>(`${API_BASE_URL}/shopsettingss`, settings).then(res => res.data);
    }
  },

  // Sales
  getSales: () => axios.get<any[]>(`${API_BASE_URL}/sales`).then(res => res.data.map(fromBackendSale)),
  createSale: (sale: SaleRecord) => axios.post<any>(`${API_BASE_URL}/sales`, toBackendSale(sale)).then(res => fromBackendSale(res.data)),
  updateSale: (id: string, sale: SaleRecord) => axios.put<any>(`${API_BASE_URL}/sales/${id}`, toBackendSale(sale)).then(res => fromBackendSale(res.data)),
  deleteSale: (id: string) => axios.delete(`${API_BASE_URL}/sales/${id}`),

  // Purchases
  getPurchases: () => axios.get<any[]>(`${API_BASE_URL}/purchases`).then(res => res.data.map(fromBackendPurchase)),
  createPurchase: (purchase: PurchaseRecord) => axios.post<any>(`${API_BASE_URL}/purchases`, toBackendPurchase(purchase)).then(res => fromBackendPurchase(res.data)),
  updatePurchase: (id: string, purchase: PurchaseRecord) => axios.put<any>(`${API_BASE_URL}/purchases/${id}`, toBackendPurchase(purchase)).then(res => fromBackendPurchase(res.data)),
  deletePurchase: (id: string) => axios.delete(`${API_BASE_URL}/purchases/${id}`),

  // Returns
  getReturns: () => axios.get<any[]>(`${API_BASE_URL}/returns`).then(res => res.data.map(fromBackendReturn)),
  createReturn: (ret: ReturnRecord) => axios.post<any>(`${API_BASE_URL}/returns`, toBackendReturn(ret)).then(res => fromBackendReturn(res.data)),
  deleteReturn: (id: string) => axios.delete(`${API_BASE_URL}/returns/${id}`),

  // Stock Movements
  getStockMovements: () => axios.get<StockMovement[]>(`${API_BASE_URL}/stock-movements`).then(res => res.data),
  createStockMovement: (movement: StockMovement) => axios.post<StockMovement>(`${API_BASE_URL}/stock-movements`, movement).then(res => res.data),
};
