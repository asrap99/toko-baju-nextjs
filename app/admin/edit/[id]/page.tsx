import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { revalidatePath } from 'next/cache'

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params // Mengambil ID produk dari URL
  const cookieStore = await cookies()
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name) { return cookieStore.get(name)?.value } } }
  )

  // Cek sesi login
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/login')

  // Ambil data produk yang lama berdasarkan ID
  const { data: product } = await supabase.from('products').select('*').eq('id', id).single()

  if (!product) {
    return <div className="p-8">Produk tidak ditemukan.</div>
  }

  // --- SERVER ACTION: UPDATE PRODUK ---
  async function updateProduk(formData: FormData) {
    'use server'
    const nama = formData.get('nama') as string
    const deskripsi = formData.get('deskripsi') as string
    const harga = parseInt(formData.get('harga') as string)
    const stok = parseInt(formData.get('stok') as string)
    const fileGambar = formData.get('gambar') as File

    const cookieStoreAction = await cookies()
    const supabaseAction = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { get(name) { return cookieStoreAction.get(name)?.value } } }
    )

    // Data yang pasti diupdate
    let updateData: any = { nama, deskripsi, harga, stok }

    // Jika admin memilih file gambar baru, upload ke Storage
    if (fileGambar && fileGambar.size > 0) {
      const fileExt = fileGambar.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

      const { error: uploadError } = await supabaseAction
        .storage
        // Pastikan nama bucket sesuai (Produk atau produk)
        .from('Produk') 
        .upload(fileName, fileGambar)

      if (!uploadError) {
        const { data: publicUrlData } = supabaseAction.storage.from('Produk').getPublicUrl(fileName)
        // Tambahkan URL gambar baru ke data yang akan diupdate
        updateData.gambar_url = publicUrlData.publicUrl
      }
    }

    // Update ke database
    await supabaseAction.from('products').update(updateData).eq('id', id)
    
    revalidatePath('/')
    revalidatePath('/admin')
    redirect('/admin')
    // Kembali ke halaman admin setelah sukses
    redirect('/admin')
  }

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin" className="text-gray-500 hover:text-gray-800">
          ← Kembali
        </Link>
        <h1 className="text-3xl font-bold">Edit Produk</h1>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow border">
        <form action={updateProduk} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Nama Produk</label>
            <input name="nama" type="text" defaultValue={product.nama} required className="border p-2 rounded" />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Upload Gambar Baru (Opsional)</label>
            <input name="gambar" type="file" accept="image/*" className="border p-2 rounded text-sm" />
            <p className="text-xs text-gray-500">Biarkan kosong jika tidak ingin mengubah gambar.</p>
          </div>
          
          <div className="flex gap-4">
            <div className="flex flex-col gap-1 w-1/2">
              <label className="text-sm font-medium">Harga (Rp)</label>
              <input name="harga" type="number" defaultValue={product.harga} required min="0" className="border p-2 rounded" />
            </div>
            <div className="flex flex-col gap-1 w-1/2">
              <label className="text-sm font-medium">Stok</label>
              <input name="stok" type="number" defaultValue={product.stok} required min="0" className="border p-2 rounded" />
            </div>
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Deskripsi Singkat</label>
            <textarea name="deskripsi" defaultValue={product.deskripsi} required rows={4} className="border p-2 rounded"></textarea>
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white font-bold p-3 rounded mt-4 hover:bg-blue-700">
            Simpan Perubahan
          </button>
        </form>
      </div>
    </main>
  )
}