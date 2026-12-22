import type { CartItem } from '@/types';
import { inr } from '@/lib/utils';

export const DEFAULT_STORE_WHATSAPP_NUMBER = '918943283711';

export function getStoreWhatsAppNumber(): string {
  const configured = (process.env.NEXT_PUBLIC_STORE_WHATSAPP_NUMBER || '').replace(/\D/g, '');
  return configured || DEFAULT_STORE_WHATSAPP_NUMBER;
}

export type WhatsAppOrderDetails = {
  orderIds: string[];
  orderDate: string;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  district: string;
  state: string;
  pinCode: string;
  items: Array<Pick<CartItem, 'name' | 'weight' | 'price' | 'qty'>>;
  subtotal: number;
  delivery: number;
  grandTotal: number;
  paymentMethod: string;
  notes?: string;
};

export function buildOrderWhatsAppMessage(details: WhatsAppOrderDetails): string {
  const lines: string[] = [
    '*New Order – ATHITHI ACHAR*',
    '',
    `Order ID: ${details.orderIds.length ? details.orderIds.join(', ') : 'Pending'}`,
    `Order Date: ${details.orderDate}`,
    `Customer: ${details.customerName}`,
    `Phone: ${details.phone}`,
    `Address: ${[details.deliveryAddress, details.district, details.state].filter(Boolean).join(', ')}`,
  ];

  if (details.pinCode) lines.push(`PIN: ${details.pinCode}`);

  lines.push('', '*Products*');
  for (const item of details.items) {
    const lineTotal = item.price * item.qty;
    lines.push(`- ${item.name} – ${item.weight} × ${item.qty} @ ${inr(item.price)} = ${inr(lineTotal)}`);
  }

  lines.push('', `Subtotal: ${inr(details.subtotal)}`);
  lines.push(`Delivery: ${details.delivery === 0 ? 'FREE' : inr(details.delivery)}`);
  lines.push(`*Grand Total: ${inr(details.grandTotal)}*`);
  lines.push('', `Payment: ${details.paymentMethod}`);

  if (details.notes?.trim()) {
    lines.push(`Notes: ${details.notes.trim()}`);
  }

  return lines.join('\n');
}

export function buildOrderWhatsAppUrl(details: WhatsAppOrderDetails): string {
  const message = buildOrderWhatsAppMessage(details);
  return `https://wa.me/${getStoreWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
}
