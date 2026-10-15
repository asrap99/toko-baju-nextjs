import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'
import AdminProductForm from '../../components/AdminProductForm' 
import DeleteButton from '../../components/DeleteButton'

export default async function AdminDashboard() {
const cookieStore = await cookies()
const supabase = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch (error) {
          // Error ini diabaikan karena Next.js tidak mengizinkan set cookie 
          // dari luar Server Action/Route Handler, dan itu wajar.
        }
      },
    },
  }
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
    
    // Menerima input dinamis dari formulir (Berupa Array)
    const warnaArrayInput = formData.getAll('warna') as string[]
    const filesInput = formData.getAll('gambar') as File[]
    
    const rawUkuran = formData.get('ukuran') as string
    const ukuranArray = rawUkuran ? rawUkuran.split(',').map(u => u.trim().toUpperCase()).filter(Boolean) : []
    
    const cookieStoreAction = await cookies()
    const supabaseAction = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { get(name: string) { return cookieStoreAction.get(name)?.value } } }
    )

    const uploadedUrls: string[] = []
    const rawWarnaArray: string[] = []

    // 2. Loop dan Upload Gambar secara paralel dengan Warnanya
    for (let i = 0; i < filesInput.length; i++) {
      const file = filesInput[i]
      const warna = warnaArrayInput[i] ? warnaArrayInput[i].trim() : ''

      if (file && file.size > 0) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

        const { error: uploadError } = await supabaseAction.storage.from('Produk').upload(fileName, file)
        
        if (!uploadError) {
          const { data: publicUrlData } = supabaseAction.storage.from('Produk').getPublicUrl(fileName)
          uploadedUrls.push(publicUrlData.publicUrl)
          
          // Jika warna dikosongkan, beri tanda '-' agar urutan indeks gambar dan warna tidak bergeser
          rawWarnaArray.push(warna !== '' ? warna : '-')
        }
      }
    }

    // Jika tidak ada satu pun warna asli yang diisi (semua bernilai '-'), jadikan array kosong sepenuhnya
    const hasRealColor = rawWarnaArray.some(w => w !== '-')
    const finalWarnaArray = hasRealColor ? rawWarnaArray : []

    const gambar_url = uploadedUrls.length > 0 ? uploadedUrls[0] : ''

    const { error: dbError } = await supabaseAction.from('products').insert([{ 
      nama, deskripsi, harga, stok, 
      gambar_url, 
      gambar_urls: uploadedUrls, 
      warna: finalWarnaArray, // Masukkan array warna yang sudah dipasangkan dengan rapi
      ukuran: ukuranArray        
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
      process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
              cookies: {
                getAll() {
                  return cookieStore.getAll()
                },
                setAll(cookiesToSet) {
                  try {
                    cookiesToSet.forEach(({ name, value, options }) => {
                      cookieStore.set(name, value, options)
                    })
                  } catch (error) {
                    // Error ini diabaikan karena Next.js tidak mengizinkan set cookie 
                    // dari luar Server Action/Route Handler, dan itu wajar.
                  }
                },
              },
            }
          )
          await supabase.auth.signOut()
          redirect('/login')
        }}>
          <button className="bg-red-50 text-red-600 px-4 py-2 rounded border hover:bg-red-100">Logout</button>
        </form>
      </div>
      <div>
        <Link
          href="/admin/pesanan"
          className="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white"
        >
          Kelola Pesanan
        </Link>
        </div>
       

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* BAGIAN KIRI: Form Tambah Produk (Sekarang menggunakan Client Component) */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow border h-fit">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Tambah Produk Baru</h2>
          {/* 3. Panggil komponen form-nya di sini */}
          <AdminProductForm tambahProduk={tambahProduk} />
        </div>

       {/* BAGIAN KANAN: Daftar Produk */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow border overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="p-4 font-semibold text-gray-700">Produk</th>
                  <th className="p-4 font-semibold text-gray-700">Harga</th>
                  <th className="p-4 font-semibold text-gray-700">Stok</th>
                  <th className="p-4 font-semibold text-gray-700 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products && products.length > 0 ? (
                  products.map((p) => (
                    <tr key={p.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={p.gambar_urls?.[0] || p.gambar_url} 
                            alt={p.nama} 
                            className="w-12 h-12 object-cover rounded bg-gray-100" 
                          />
                          <div>
                            <p className="font-bold text-gray-900">{p.nama}</p>
                            {/* Menampilkan varian warna/ukuran jika ada */}
                            <p className="text-xs text-gray-500 truncate max-w-[200px]">
                              {p.warna && p.warna.length > 0 ? `Warna: ${p.warna.join(', ')} ` : ''}
                              {p.ukuran && p.ukuran.length > 0 ? `| Ukuran: ${p.ukuran.join(', ')}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-medium">Rp {p.harga.toLocaleString('id-ID')}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${p.stok > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {p.stok} pcs
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {/* Tombol Edit */}
                            <Link 
                              href={`/admin/edit/${p.id}`} 
                              className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition shadow-sm"
                              title="Edit Produk"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                              </svg>
                            </Link>
                        
                        {/* Form Hapus */}
                          <form action={hapusProduk}>
                            <input type="hidden" name="id" value={p.id} />
                            <DeleteButton />
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500 font-medium">
                      Belum ada produk. Silakan tambahkan produk baru.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
      </div>
    </main>
  )
}