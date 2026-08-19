import { ShopSettings } from '../types';

export const INITIAL_SHOP_SETTINGS: ShopSettings = {
  shopName: 'Apple Village',
  shopAddress: '14 Computer Village, Ikeja, Lagos, Nigeria',
  phoneNumber: '+234 803 000 1122',
  email: 'support@applevillage.ng',
  receiptHeaderInfo: 'Official Electronics & Accessories Retailer',
  receiptFooterInfo: 'Thank you for shopping with Apple Village! Warranty valid with original receipt within 7 days.',
  taxRegistrationNumber: 'TIN-98765432-001',
  currencySymbol: '₦',
  currencyCode: 'NGN',
  defaultLowStockThreshold: 5,
  enableLowStockAlerts: true,
};
