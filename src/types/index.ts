export interface Product {
  product_id: string;
  product_name: string;
  category: string;
  description: string;
  weight: string;
  price: string | number;
  image_url: string;
}

export interface Category {
  category_id: string;
  category_name: string;
  product_count?: number;
}

export interface Order {
  order_id: string;
  product_id: string | number;
  date: string;
  customer_name: string;
  phone: string;
  total: number;
  weight: string;
}

export interface Review {
  review_id: string;
  customer_name: string;
  product_name: string;
  rating: number;
  review: string;
}

export interface CartItem {
  id: string;
  name: string;
  image: string;
  weight: string;
  price: number;
  qty: number;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiFailure {
  success: false;
  error: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export interface HomeData {
  message: string;
  version: string;
  status: string;
  endpoints: string[];
}

export interface PlaceOrderItem {
  id: string;
  name: string;
  weight: string;
  price: number;
  qty: number;
}

export interface PlaceOrderPayload {
  items: PlaceOrderItem[];
  customer_name: string;
  phone: string;
  delivery_address: string;
  district: string;
  state: string;
  pin_code: string;
  payment_method: string;
}

export interface OrderConfirmation {
  success: true;
  order_ids: string[];
  failed: string[];
  total: number;
  note: string;
}

export interface LookupOrderPayload {
  order_id: string;
  phone: string;
}

export interface LookupOrderResult extends Order {
  product_name: string;
}
