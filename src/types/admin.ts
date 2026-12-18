export interface DailySalesEntry {
  date: string;
  sales: number;
  orders: number;
  lines: number;
  items: Array<{ label: string; amount: number }>;
}

export interface AdminOrderRow {
  order_id: string;
  product_id: string;
  product_name: string;
  date: string;
  iso_date: string | null;
  customer_name: string;
  phone: string;
  total: number;
  weight: string;
}

export interface AdminCustomer {
  phone: string;
  name: string;
  orders: number;
  spent: number;
  products: string[];
  last_date: string | null;
}

export interface AdminProductSummary {
  name: string;
  revenue: number;
  lines: number;
}
