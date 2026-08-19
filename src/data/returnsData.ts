import { ReturnRecord } from '../types';

export const INITIAL_RETURNS: ReturnRecord[] = [
  {
    id: 'ret-101',
    returnNumber: 'RET-2026-001',
    saleId: 'sale-103',
    invoiceNumber: 'INV-2026-109',
    customerId: 'cust-003',
    customerName: 'Babatunde Adebayo',
    items: [
      {
        productId: 'prod-019',
        productName: 'Anker Powerline USB-C to Lightning Cable 1m',
        sku: 'ANK-C-LGT-1M',
        category: 'Cables',
        quantityReturned: 1,
        unitPrice: 7000,
        totalRefundAmount: 7000,
        restockToInventory: true,
        condition: 'Good / Resellable',
      },
    ],
    itemsSummary: '1x Anker USB-C to Lightning Cable 1m',
    totalRefundAmount: 7000,
    refundMethod: 'Cash',
    reason: 'Customer bought wrong cable type by mistake',
    notes: 'Item sealed in original packaging. Stock returned to rack.',
    processedBy: 'Blessing (Store Mgr)',
    createdAt: '2026-08-08T10:15:00Z',
  },
];
