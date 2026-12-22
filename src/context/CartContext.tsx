'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '@/types';
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD, getProductPriceForWeight } from '@/lib/utils';

const STORAGE_KEY = 'athithi_cart';

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  delivery: number;
  grandTotal: number;
  addItem: (product: Product, weight: string, quantity?: number) => void;
  addCartItem: (item: CartItem) => void;
  removeItem: (id: string, weight: string) => void;
  removeMany: (keys: Array<{ id: string; weight: string }>) => void;
  updateQuantity: (id: string, weight: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && typeof item.id === 'string' && typeof item.weight === 'string' && Number.isFinite(item.price) && Number.isFinite(item.qty),
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  const addCartItem = useCallback((incoming: CartItem) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === incoming.id && item.weight === incoming.weight);
      if (existing) {
        return current.map((item) =>
          item.id === incoming.id && item.weight === incoming.weight
            ? { ...item, qty: item.qty + incoming.qty }
            : item,
        );
      }
      return [...current, incoming];
    });
  }, []);

  const addItem = useCallback(
    (product: Product, weight: string, quantity = 1) => {
      addCartItem({
        id: product.product_id,
        name: product.product_name,
        image: product.image_url,
        weight,
        price: getProductPriceForWeight(product, weight),
        qty: quantity,
      });
    },
    [addCartItem],
  );

  const removeItem = useCallback((id: string, weight: string) => {
    setItems((current) => current.filter((item) => !(item.id === id && item.weight === weight)));
  }, []);

  const removeMany = useCallback((keys: Array<{ id: string; weight: string }>) => {
    setItems((current) =>
      current.filter((item) => !keys.some((key) => key.id === item.id && key.weight === item.weight)),
    );
  }, []);

  const updateQuantity = useCallback((id: string, weight: string, quantity: number) => {
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => !(item.id === id && item.weight === weight))
        : current.map((item) =>
            item.id === id && item.weight === weight ? { ...item, qty: quantity } : item,
          ),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const delivery = items.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    return {
      items,
      hydrated,
      count,
      subtotal,
      delivery,
      grandTotal: subtotal + delivery,
      addItem,
      addCartItem,
      removeItem,
      removeMany,
      updateQuantity,
      clearCart,
    };
  }, [items, hydrated, addItem, addCartItem, removeItem, removeMany, updateQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider.');
  return context;
}
