import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartItem = {
  id: number, nama: string, harga: number, gambar_url: string, gambar_urls?: string[], warna?: string[], ukuran?: string[], quantity: number, selectedWarna?: string, selectedUkuran?: string
}

type CartState = {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: number, warna?: string, ukuran?: string) => void
  decreaseItem: (id: number, warna?: string, ukuran?: string) => void
  clearCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      
      addItem: (item) => set((state) => {
        const qtyToAdd = item.quantity || 1
        const existingItemIndex = state.items.findIndex(
          (i) => i.id === item.id && i.selectedWarna === item.selectedWarna && i.selectedUkuran === item.selectedUkuran
        )

        if (existingItemIndex !== -1) {
          return {
            items: state.items.map((existingItem, index) =>
              index === existingItemIndex
                ? {
                    ...existingItem,
                    quantity: existingItem.quantity + qtyToAdd,
                  }
                : existingItem
            ),
          };
        }

        return { items: [...state.items, { ...item, quantity: qtyToAdd }] }
      }),

      // Perbarui removeItem agar mengecek warna & ukuran
      removeItem: (id, warna, ukuran) => set((state) => ({
        items: state.items.filter((i) => !(i.id === id && i.selectedWarna === warna && i.selectedUkuran === ukuran))
      })),

      // Perbarui decreaseItem agar mengecek warna & ukuran
      decreaseItem: (id, warna, ukuran) => set((state) => {
        const existingItemIndex = state.items.findIndex(
          (i) => i.id === id && i.selectedWarna === warna && i.selectedUkuran === ukuran
        )
        
        if (existingItemIndex !== -1) {
          const newItems = [...state.items]
          if (newItems[existingItemIndex].quantity > 1) {
            newItems[existingItemIndex].quantity -= 1
            return { items: newItems }
          } else {
            // Jika sisa 1 dan dikurangi, hapus dari keranjang
            return { items: state.items.filter((_, index) => index !== existingItemIndex) }
          }
        }
        return { items: state.items }
      }),
      clearCart: () => set({ items: [] })
    }),
   

    {
      name: 'cart-storage',
    }
  )
)