'use client'

import { useCartStore } from '../store/cartStore'
import { useState } from 'react'

export default function AddToCartButton({ product }: { product: any }) {
  const addItem = useCartStore((state) => state.addItem)
  const [isAdded, setIsAdded] = useState(false)

  const handleAdd = () => {
    addItem(product)
    
    // Memberikan efek "Berhasil Ditambahkan!" selama 1,5 detik
    setIsAdded(true)
    setTimeout(() => {
      setIsAdded(false)
    }, 1500)
  }

  return (
    <button 
      onClick={handleAdd} 
      className={`w-full font-bold py-2 px-4 rounded mt-4 transition-all duration-300 ${
        isAdded 
        ? 'bg-green-500 text-white transform scale-105' 
        : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
    >
      {isAdded ? '✓ Berhasil Masuk!' : 'Tambah ke Keranjang'}
    </button>
  )
}