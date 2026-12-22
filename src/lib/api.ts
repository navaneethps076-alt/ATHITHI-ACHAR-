import type {
  ApiResponse,
  HomeData,
  LookupOrderPayload,
  LookupOrderResult,
  Order,
  Category,
  OrderConfirmation,
  PlaceOrderPayload,
  Product,
  Review,
} from '@/types';
import { cleanImageUrl, normalizeProducts } from './utils';

const DEFAULT_API_URL =
  'https://script.google.com/macros/s/AKfycbxPntOiq8Bxikbjw-XGtepmiAIjM_QoNzxkt4pZxBuBFXXP5cy8TKR_lwx8PyXX0uFang/exec';

export function getAppsScriptUrl(): string {
  return process.env.APPS_SCRIPT_API_URL || DEFAULT_API_URL;
}

async function parseResponse(response: Response): Promise<ApiResponse<unknown>> {
  const text = await response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('The backend returned an invalid response. Please try again.');
  }
  if (!parsed || typeof parsed !== 'object' || !('success' in parsed)) {
    throw new Error('Unexpected response from the backend.');
  }
  const body = parsed as { success: boolean; data?: unknown; error?: string };
  if (!body.success) {
    throw new Error(body.error || 'The backend request was rejected.');
  }
  return { success: true, data: body.data };
}

async function appsScriptGet(action: string): Promise<unknown> {
  const url = new URL(getAppsScriptUrl());
  url.searchParams.set('action', action);
  let response: Response;
  try {
    response = await fetch(url.toString(), { method: 'GET', redirect: 'follow', cache: 'no-store' });
  } catch {
    throw new Error('Unable to reach the Google Sheets backend.');
  }
  if (!response.ok) {
    throw new Error(`Backend returned HTTP ${response.status}.`);
  }
  const result = await parseResponse(response);
  return result.success ? result.data : undefined;
}

async function appsScriptPost(payload: Record<string, unknown>): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(getAppsScriptUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      cache: 'no-store',
    });
  } catch {
    throw new Error('Unable to reach the Google Sheets backend.');
  }
  if (!response.ok) {
    throw new Error(`Backend returned HTTP ${response.status}.`);
  }
  const result = await parseResponse(response);
  return result.success ? result.data : undefined;
}

export async function fetchHomeFromBackend(): Promise<HomeData> {
  return (await appsScriptGet('home')) as HomeData;
}

export async function fetchProductsFromBackend(): Promise<Product[]> {
  const rows = (await appsScriptGet('products')) as Product[];
  if (!Array.isArray(rows)) throw new Error('Product data is unavailable.');
  return normalizeProducts(rows).map((p) => ({ ...p, image_url: cleanImageUrl(p.image_url, p.product_name) }));
}

export async function fetchOrdersFromBackend(): Promise<Order[]> {
  const rows = (await appsScriptGet('orders')) as Order[];
  return Array.isArray(rows) ? rows : [];
}

export async function fetchReviewsFromBackend(): Promise<Review[]> {
  const rows = (await appsScriptGet('reviews')) as Review[];
  return Array.isArray(rows) ? rows : [];
}

export async function submitOrderToBackend(item: {
  product_id: string;
  customer_name: string;
  phone: string;
  total: number;
  weight: string;
}): Promise<string> {
  const data = (await appsScriptPost({ action: 'addOrder', ...item })) as { order_id?: string } | undefined;
  if (!data?.order_id) throw new Error('Order was not confirmed by the backend.');
  return String(data.order_id);
}

export async function submitReviewToBackend(review: {
  customer_name: string;
  product_name: string;
  rating: number;
  review: string;
}): Promise<string> {
  const data = (await appsScriptPost({ action: 'addReview', ...review })) as { review_id?: string } | undefined;
  if (!data?.review_id) throw new Error('Review was not confirmed by the backend.');
  return String(data.review_id);
}

export async function submitProductToBackend(product: {
  product_name: string;
  category: string;
  description: string;
  weight: string;
  price: number;
  image_url: string;
}): Promise<string> {
  const data = (await appsScriptPost({ action: 'addProduct', ...product })) as { product_id?: string } | undefined;
  if (!data?.product_id) throw new Error('Product was not confirmed by the backend.');
  return String(data.product_id);
}

export async function updateProductInBackend(product: {
  product_id: string;
  product_name: string;
  category: string;
  description: string;
  weight: string;
  price: number;
  image_url: string;
}): Promise<string> {
  const data = (await appsScriptPost({ action: 'updateProduct', ...product })) as { product_id?: string } | undefined;
  const productId = String(data?.product_id || product.product_id).trim();
  if (!productId) throw new Error('Product update was not confirmed by the backend.');
  return productId;
}

export async function deleteProductInBackend(product_id: string): Promise<string> {
  const data = (await appsScriptPost({ action: 'deleteProduct', product_id })) as { product_id?: string } | undefined;
  const productId = String(data?.product_id || product_id).trim();
  if (!productId) throw new Error('Product deletion was not confirmed by the backend.');
  return productId;
}

export async function lookupOrderInBackend(payload: LookupOrderPayload): Promise<LookupOrderResult[]> {
  const orderId = payload.order_id.trim().toLowerCase();
  const phone = payload.phone.trim();
  if (!orderId || !/^\d{10}$/.test(phone)) return [];

  const [orders, products] = await Promise.all([fetchOrdersFromBackend(), fetchProductsFromBackend()]);
  const names = new Map(products.map((p) => [p.product_id.toLowerCase(), p.product_name]));

  return orders
    .filter((o) => String(o.order_id).trim().toLowerCase() === orderId && String(o.phone).trim() === phone)
    .map((o) => ({
      ...o,
      product_name: names.get(String(o.product_id).toLowerCase()) || String(o.product_id),
    }));
}

export async function placeOrderInBackend(payload: PlaceOrderPayload): Promise<OrderConfirmation> {
  if (!payload.items.length) throw new Error('Your cart is empty.');

  const subtotal = payload.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal >= 999 ? 0 : 60;
  const order_ids: string[] = [];
  const failed: string[] = [];

  for (const [index, item] of payload.items.entries()) {
    const lineTotal = item.price * item.qty;
    const total = lineTotal + (index === 0 ? delivery : 0);
    try {
      const orderId = await submitOrderToBackend({
        product_id: item.id,
        customer_name: payload.customer_name,
        phone: payload.phone,
        total,
        weight: item.weight,
      });
      order_ids.push(orderId);
    } catch {
      failed.push(`${item.name} (${item.weight})`);
    }
  }

  return {
    success: true,
    order_ids,
    failed,
    total: subtotal + delivery,
    note: 'Delivery address, district, PIN code and quantity are not stored by the current Apps Script backend.',
  };
}

const CLIENT_ENDPOINTS = {
  products: '/api/products',
  reviews: '/api/reviews',
  orders: '/api/orders',
  categories: '/api/categories',
  adminProducts: '/api/admin/products',
  adminCategories: '/api/admin/categories',
};

async function clientRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const body = (await response.json().catch(() => null)) as ApiResponse<T> | null;
  if (!body?.success) {
    throw new Error((body as { error?: string })?.error || `Request failed (${response.status}).`);
  }
  return body.data;
}

export const clientApi = {
  getProducts: () => clientRequest<Product[]>(CLIENT_ENDPOINTS.products),
  getCategories: () => clientRequest<Category[]>(CLIENT_ENDPOINTS.categories),
  getReviews: () => clientRequest<Review[]>(CLIENT_ENDPOINTS.reviews),
  addReview: (review: { customer_name: string; product_name: string; rating: number; review: string }) =>
    clientRequest<{ review_id: string }>(CLIENT_ENDPOINTS.reviews, {
      method: 'POST',
      body: JSON.stringify(review),
    }),
  placeOrder: (payload: PlaceOrderPayload) =>
    clientRequest<OrderConfirmation>(CLIENT_ENDPOINTS.orders, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  lookupOrder: (payload: LookupOrderPayload) =>
    clientRequest<LookupOrderResult[]>(`${CLIENT_ENDPOINTS.orders}?order_id=${encodeURIComponent(payload.order_id)}&phone=${encodeURIComponent(payload.phone)}`),
  addProduct: (product: { product_name: string; category: string; description: string; weight: string; price: number; image_url: string }) =>
    clientRequest<{ product_id: string }>(CLIENT_ENDPOINTS.adminProducts, {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  updateProduct: (product: { product_id: string; product_name: string; category: string; description: string; weight: string; price: number; image_url: string }) =>
    clientRequest<{ product_id: string }>(CLIENT_ENDPOINTS.adminProducts, {
      method: 'PATCH',
      body: JSON.stringify(product),
    }),
  deleteProduct: (product_id: string) =>
    clientRequest<{ product_id: string }>(CLIENT_ENDPOINTS.adminProducts, {
      method: 'DELETE',
      body: JSON.stringify({ product_id }),
    }),
  addCategory: (category_name: string) =>
    clientRequest<Category>(CLIENT_ENDPOINTS.adminCategories, {
      method: 'POST',
      body: JSON.stringify({ category_name }),
    }),
  updateCategory: (category_id: string, category_name: string) =>
    clientRequest<Category>(CLIENT_ENDPOINTS.adminCategories, {
      method: 'PATCH',
      body: JSON.stringify({ category_id, category_name }),
    }),
  deleteCategory: (category_id: string) =>
    clientRequest<Category>(CLIENT_ENDPOINTS.adminCategories, {
      method: 'DELETE',
      body: JSON.stringify({ category_id }),
    }),
};
