import { fetchOrdersFromBackend, fetchProductsFromBackend, fetchReviewsFromBackend } from '@/lib/api';
import type { Order, Product, Review } from '@/types';
import type { AdminCustomer, AdminOrderRow, AdminProductSummary, DailySalesEntry } from '@/types/admin';

const numberFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export function formatInr(amount: number): string {
  return `₹${numberFormatter.format(Number.isFinite(amount) ? amount : 0)}`;
}

function isoFromParts(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

export function toIsoDate(value: string): string | null {
  const raw = String(value || '').trim();
  if (!raw) return null;

  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    return isoFromParts(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  }

  const slash = raw.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
  if (slash) {
    let year = Number(slash[3]);
    if (year < 100) year += year < 70 ? 2000 : 1900;
    return isoFromParts(year, Number(slash[2]), Number(slash[1]));
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

export function formatDisplayDate(value: string, includeYear = true): string {
  const iso = toIsoDate(value);
  if (!iso) return String(value || '—');
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    ...(includeYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function withProductNames(orders: Order[], products: Product[]): AdminOrderRow[] {
  const names = new Map(products.map((product) => [String(product.product_id).trim().toLowerCase(), product.product_name]));
  return orders.map((order) => {
    const productId = String(order.product_id || '').trim();
    return {
      ...order,
      order_id: String(order.order_id || '').trim(),
      product_id: productId,
      product_name: names.get(productId.toLowerCase()) || productId || 'Unknown product',
      iso_date: toIsoDate(String(order.date || '')),
      total: Number(order.total) || 0,
      weight: String(order.weight || '').trim(),
      customer_name: String(order.customer_name || '').trim(),
      phone: String(order.phone || '').trim(),
    };
  });
}

export function sumOrderValue(orders: AdminOrderRow[]): number {
  return orders.reduce((sum, order) => sum + order.total, 0);
}

export function buildDailySales(orders: AdminOrderRow[]): DailySalesEntry[] {
  const map = new Map<string, DailySalesEntry>();

  for (const order of orders) {
    if (!order.iso_date) continue;
    const entry = map.get(order.iso_date) || {
      date: order.iso_date,
      sales: 0,
      orders: 0,
      lines: 0,
      items: [],
    };
    entry.sales += order.total;
    entry.orders += 1;
    entry.lines += 1;
    entry.items.push({
      label: `${order.product_name}${order.weight ? ` · ${order.weight}` : ''}`,
      amount: order.total,
    });
    map.set(order.iso_date, entry);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function buildWeeklyTrend(entries: DailySalesEntry[]) {
  const latest = entries.length ? new Date(`${entries[entries.length - 1].date}T00:00:00Z`) : new Date();
  const end = new Date(Date.UTC(latest.getUTCFullYear(), latest.getUTCMonth(), latest.getUTCDate()));
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  const days: Array<{ label: string; date: string; sales: number }> = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(end);
    date.setUTCDate(date.getUTCDate() - offset);
    const iso = date.toISOString().slice(0, 10);
    days.push({
      label: new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone: 'UTC' }).format(date),
      date: iso,
      sales: byDate.get(iso)?.sales || 0,
    });
  }

  return days;
}

export function buildCustomers(orders: AdminOrderRow[]): AdminCustomer[] {
  const map = new Map<string, AdminCustomer>();

  for (const order of orders) {
    const phone = order.phone || 'Not provided';
    const customer = map.get(phone) || {
      phone,
      name: order.customer_name || 'Unknown customer',
      orders: 0,
      spent: 0,
      products: [],
      last_date: null,
    };
    customer.orders += 1;
    customer.spent += order.total;
    if (!customer.products.includes(order.product_name)) customer.products.push(order.product_name);
    if (order.iso_date && (!customer.last_date || order.iso_date > customer.last_date)) {
      customer.last_date = order.iso_date;
    }
    map.set(phone, customer);
  }

  return Array.from(map.values()).sort((a, b) => b.spent - a.spent || a.name.localeCompare(b.name));
}

export function buildTopProducts(orders: AdminOrderRow[]): AdminProductSummary[] {
  const map = new Map<string, AdminProductSummary>();

  for (const order of orders) {
    const summary = map.get(order.product_name) || { name: order.product_name, revenue: 0, lines: 0 };
    summary.revenue += order.total;
    summary.lines += 1;
    map.set(order.product_name, summary);
  }

  return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
}

export async function loadAdminSnapshot() {
  const [productsResult, ordersResult, reviewsResult] = await Promise.allSettled([
    fetchProductsFromBackend(),
    fetchOrdersFromBackend(),
    fetchReviewsFromBackend(),
  ]);

  const errors: string[] = [];
  const products: Product[] = productsResult.status === 'fulfilled' ? productsResult.value : [];
  const orders: Order[] = ordersResult.status === 'fulfilled' ? ordersResult.value : [];
  const reviews: Review[] = reviewsResult.status === 'fulfilled' ? reviewsResult.value : [];

  if (productsResult.status === 'rejected') errors.push('Products could not be loaded.');
  if (ordersResult.status === 'rejected') errors.push('Orders could not be loaded.');
  if (reviewsResult.status === 'rejected') errors.push('Reviews could not be loaded.');

  return { products, orders, reviews, orderRows: withProductNames(orders, products), errors };
}
