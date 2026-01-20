// file: apps/web/src/store/useCartStore.ts
import { create } from 'zustand';

export interface CartItem {
  cartId: string; // ID unik gabungan ProductID + Note
  productId: string;
  name: string;
  price: number;
  quantity: number;
  note: string; // Untuk menyimpan pilihan (cth: Less Ice)
}

interface CartState {
  items: CartItem[];
  addItem: (product: any, selectedNote?: string) => void;
  removeItem: (cartId: string) => void;
  updateQuantity: (cartId: string, qty: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  
  addItem: (product, selectedNote = "") => set((state) => {
    // Buat ID unik berdasarkan Produk + Catatan
    const cartId = `${product.id}-${selectedNote}`;
    const existing = state.items.find((i) => i.cartId === cartId);

    if (existing) {
      return {
        items: state.items.map((i) =>
          i.cartId === cartId ? { ...i, quantity: i.quantity + 1 } : i
        ),
      };
    }
    
    return { 
      items: [...state.items, { 
        cartId: cartId,
        productId: product.id, 
        name: product.name, 
        price: product.price, 
        quantity: 1,
        note: selectedNote 
      }] 
    };
  }),

  removeItem: (cartId) => set((state) => ({
    items: state.items.filter((i) => i.cartId !== cartId),
  })),

  updateQuantity: (cartId, qty) => set((state) => ({
    items: state.items.map((i) => 
      i.cartId === cartId ? { ...i, quantity: Math.max(0, qty) } : i
    ).filter(i => i.quantity > 0),
  })),

  clearCart: () => set({ items: [] }),

  getTotal: () => {
    return get().items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  },
}));