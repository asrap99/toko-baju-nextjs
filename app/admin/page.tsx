import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'

export default async function AdminDashboard() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name: string) { return cookieStore.get(name)?.value } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: products } = await supabase.from('products').select('*').order('id', { ascending: false })

  // --- SERVER ACTION: TAMBAH PRODUK ---
  async function tambahProduk(formData: FormData) {
    'use server'
    const nama = formData.get('nama') as string
    const deskripsi = formData.get('deskripsi') as string
    const harga = parseInt(formData.get('harga') as string)
    const stok = parseInt(formData.get('stok') as string)
    
    // Memecah teks input (pisahkan koma) menjadi Array
    const rawWarna = formData.get('warna') as string
    const warnaArray = rawWarna ? rawWarna.split(',').map(w => w.trim()).filter(Boolean) : []
    
    const rawUkuran = formData.get('ukuran') as string
    const ukuranArray = rawUkuran ? rawUkuran.split(',').map(u => u.trim().toUpperCase()).filter(Boolean) : []

    // Mengambil SEMUA file yang diupload (Multiple files)
    const files = formData.getAll('gambar') as File[]
    
    const cookieStoreAction = await cookies()
    const supabaseAction = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { get(name: string) { return cookieStoreAction.get(name)?.value } } }
    )

    let uploadedUrls: string[] = []

    // Upload setiap gambar satu per satu
    for (const file of files) {
      if (file && file.size > 0) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

        const { error: uploadError } = await supabaseAction.storage.from('Produk').upload(fileName, file)
        
        if (!uploadError) {
          const { data: publicUrlData } = supabaseAction.storage.from('Produk').getPublicUrl(fileName)
          uploadedUrls.push(publicUrlData.publicUrl)
        }
      }
    }

    // Ambil gambar pertama sebagai cover utama (untuk kompatibilitas dengan fitur lama)
    const gambar_url = uploadedUrls.length > 0 ? uploadedUrls[0] : ''

    // Simpan data lengkap ke database
    const { error: dbError } = await supabaseAction.from('products').insert([{ 
      nama, 
      deskripsi, 
      harga, 
      stok, 
      gambar_url,      // Link utama
      gambar_urls: uploadedUrls, // Array dari semua link
      warna: warnaArray,         // Array warna
      ukuran: ukuranArray        // Array ukuran
    }])

    if (dbError) console.error('Gagal simpan data:', dbError)

    revalidatePath('/')
    revalidatePath('/admin')
  }

  // --- SERVER ACTION: HAPUS PRODUK ---
  async function hapusProduk(formData: FormData) {
    'use server'
    const id = formData.get('id') as string
    const cookieStoreAction = await cookies()
    const supabaseAction = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { get(name: string) { return cookieStoreAction.get(name)?.value } } }
    )
    await supabaseAction.from('products').delete().eq('id', id)
    revalidatePath('/')
    revalidatePath('/admin')
  }

  return (
    <main className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Dashboard Admin</h1>
        <form action={async () => {
          'use server'
          const cookieStore = await cookies()
          const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { cookies: { get(name) { return cookieStore.get(name)?.value } } }
          )
          await supabase.auth.signOut()
          redirect('/login')
        }}>
          <button className="bg-red-50 text-red-600 px-4 py-2 rounded border border-red-200 hover:bg-red-100">Logout</button>
        </form>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* BAGIAN KIRI: Form Tambah Produk */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow border h-fit">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Tambah Produk Lengkap</h2>
          
          <form action={tambahProduk} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Nama Produk</label>
              <input name="nama" type="text" required className="border p-2 rounded" />
            </div>
            
            {/* TAMBAHAN Atribut 'multiple' agar bisa pilih banyak file sekaligus */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Upload Banyak Gambar</label>
              <input name="gambar" type="file" accept="image/*" multiple required className="border p-2 rounded text-sm" />
              <p className="text-xs text-gray-500">Bisa pilih lebih dari satu (tahan CTRL/Shift saat memilih).</p>
            </div>
            
            <div className="flex gap-4">
              <div className="flex flex-col gap-1 w-1/2">
                <label className="text-sm font-medium">Harga (Rp)</label>
                <input name="harga" type="number" required min="0" className="border p-2 rounded" />
              </div>
              <div className="flex flex-col gap-1 w-1/2">
                <label className="text-sm font-medium">Stok</label>
                <input name="stok" type="number" required min="0" className="border p-2 rounded" />
              </div>
            </div>

            {/* INPUT BARU UNTUK WARNA DAN UKURAN */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-1 w-1/2">
                <label className="text-sm font-medium">Warna (Pisah koma)</label>
                <input name="warna" type="text" placeholder="Merah, Biru, Hitam" className="border p-2 rounded text-sm" />
              </div>
              <div className="flex flex-col gap-1 w-1/2">
                <label className="text-sm font-medium">Ukuran (Pisah koma)</label>
                <input name="ukuran" type="text" placeholder="S, M, L, XL" className="border p-2 rounded text-sm uppercase" />
              </div>
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Deskripsi Lengkap</label>
              <textarea name="deskripsi" required rows={3} className="border p-2 rounded"></textarea>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white font-bold p-3 rounded mt-2 hover:bg-blue-700">
              Simpan Produk
            </button>
          </form>
        </div>

        {/* BAGIAN KANAN: Daftar Produk & Tombol Hapus */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow border">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Daftar Produk ({products?.length || 0})</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b text-sm">
                  <th className="p-3">Nama</th>
                  <th className="p-3">Harga</th>
                  <th className="p-3">Stok</th>
                  <th className="p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products?.map((product) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      <div className="font-medium">{product.nama}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[200px]">{product.deskripsi}</div>
                    </td>
                    
                    {/* DUA BARIS INI TERHAPUS SEBELUMNYA */}
                    <td className="p-3 text-blue-600 font-medium">Rp {product.harga.toLocaleString('id-ID')}</td>
                    <td className="p-3">{product.stok}</td>

                    <td className="p-3">
                      <div className="flex gap-3">
                        {/* Ikon Edit (Pencil Square) */}
                        <Link href={`/admin/edit/${product.id}`} className="text-blue-500 hover:text-blue-700" title="Edit Produk">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                          </svg>
                        </Link>

                        {/* Ikon Hapus (Trash) - Tanpa onClick */}
                        <form action={hapusProduk}>
                          <input type="hidden" name="id" value={product.id} />
                          <button type="submit" className="text-red-500 hover:text-red-700" title="Hapus Produk">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg>
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </main>
  )
}