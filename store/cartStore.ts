import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartItem = {
  id: number
  nama: string
  harga: number
  gambar_url: string
  quantity: number
  // Dua kolom baru ini sifatnya opsional (boleh tidak diisi)
  selectedWarna?: string 
  selectedUkuran?: string
}

interface CartState {
  items: CartItem[]
  addItem: (product: any) => void
  decreaseItem: (id: number) => void // FUNGSI BARU
  removeItem: (id: number) => void
  clearCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      
      addItem: (product) => set((state) => {
        const existingItem = state.items.find((item) => item.id === product.id)
        if (existingItem) {
          return {
            items: state.items.map((item) =>
              item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            ),
          }
        }
        return { items: [...state.items, { ...product, quantity: 1 }] }
      }),

      // FUNGSI KURANGI BARANG BARU
      decreaseItem: (id) => set((state) => {
        const existingItem = state.items.find((item) => item.id === id)
        if (existingItem && existingItem.quantity > 1) {
          // Jika jumlah lebih dari 1, kurangi 1
          return {
            items: state.items.map((item) =>
              item.id === id ? { ...item, quantity: item.quantity - 1 } : item
            ),
          }
        }
        // Jika jumlah sisa 1 dan dikurangi, hapus barang dari keranjang
        return {
          items: state.items.filter((item) => item.id !== id),
        }
      }),

      removeItem: (id) => set((state) => ({
        items: state.items.filter((item) => item.id !== id),
      })),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'keranjang-belanja' }
  )
)