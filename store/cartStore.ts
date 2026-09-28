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
      
      addItem: (item) => set((state) => {
          // 1. Tangkap jumlah barang yang dikirim dari halaman (jika tidak ada, anggap 1)
          const qtyToAdd = item.quantity || 1; 

          // 2. Cek apakah barang dengan varian yang sama persis sudah ada di keranjang
          const existingItemIndex = state.items.findIndex(
            (i) => i.id === item.id && i.selectedWarna === item.selectedWarna && i.selectedUkuran === item.selectedUkuran
          )

          if (existingItemIndex !== -1) {
            // Jika sudah ada, tambahkan kuantitasnya sebanyak 'qtyToAdd'
            const newItems = [...state.items]
            newItems[existingItemIndex].quantity += qtyToAdd
            return { items: newItems }
          }

          // Jika belum ada, masukkan sebagai item baru
          return { items: [...state.items, { ...item, quantity: qtyToAdd }] }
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