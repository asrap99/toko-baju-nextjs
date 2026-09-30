import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'
import EditProductForm from '../../../../components/EditProductForm'

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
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

  const { data: product } = await supabase.from('products').select('*').eq('id', id).single()
  if (!product) redirect('/admin')

  // --- SERVER ACTION: UPDATE PRODUK ---
  async function updateProduk(formData: FormData) {
    'use server'
    const productId = formData.get('id') as string
    const nama = formData.get('nama') as string
    const deskripsi = formData.get('deskripsi') as string
    const harga = parseInt(formData.get('harga') as string)
    const stok = parseInt(formData.get('stok') as string)
    
    const warnaArrayInput = formData.getAll('warna') as string[]
    const filesInput = formData.getAll('gambar') as File[]
    const existingGambarInput = formData.getAll('existing_gambar') as string[] // Ambil data URL gambar lama
    
    const rawUkuran = formData.get('ukuran') as string
    const ukuranArray = rawUkuran ? rawUkuran.split(',').map(u => u.trim().toUpperCase()).filter(Boolean) : []
    
    const cookieStoreAction = await cookies()
    const supabaseAction = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { get(name: string) { return cookieStoreAction.get(name)?.value } } }
    )

    let finalUrls: string[] = []
    let rawWarnaArray: string[] = []

    // Memeriksa satu per satu baris yang dikirim
    for (let i = 0; i < filesInput.length; i++) {
      const file = filesInput[i]
      const existingUrl = existingGambarInput[i]
      const warna = warnaArrayInput[i] ? warnaArrayInput[i].trim() : ''

      // Jika ada file baru di-upload, simpan file barunya
      if (file && file.size > 0) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
        const { error: uploadError } = await supabaseAction.storage.from('Produk').upload(fileName, file)
        
        if (!uploadError) {
          const { data: publicUrlData } = supabaseAction.storage.from('Produk').getPublicUrl(fileName)
          finalUrls.push(publicUrlData.publicUrl)
        }
      } else if (existingUrl && existingUrl !== '') {
        // Jika tidak upload file baru, tapi punya URL lama, pertahankan URL lamanya!
        finalUrls.push(existingUrl)
      }

      // Tandai warna
      rawWarnaArray.push(warna !== '' ? warna : '-')
    }

    const hasRealColor = rawWarnaArray.some(w => w !== '-')
    const finalWarnaArray = hasRealColor ? rawWarnaArray : []
    const gambar_url = finalUrls.length > 0 ? finalUrls[0] : ''

    const { error: dbError } = await supabaseAction.from('products')
      .update({ 
        nama, deskripsi, harga, stok, 
        gambar_url, 
        gambar_urls: finalUrls, 
        warna: finalWarnaArray, 
        ukuran: ukuranArray        
      }).eq('id', productId)

    if (dbError) console.error('Gagal update data:', dbError)
    
    revalidatePath('/')
    revalidatePath('/admin')
    redirect('/admin')
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Edit Produk</h1>
        <Link href="/admin" className="text-gray-500 hover:text-gray-800 font-medium">Batal & Kembali</Link>
      </div>

      <div className="bg-white p-6 rounded-lg shadow border">
        {/* Panggil komponen Form Edit yang baru */}
        <EditProductForm product={product} updateProduk={updateProduk} />
      </div>
    </main>
  )
}