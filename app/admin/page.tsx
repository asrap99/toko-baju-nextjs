import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { isAdmin } from '../../lib/admin-auth'
import { adminDb, productFields, productId, rows, uploadImage, rollbackImages } from '../../lib/product-security'
import AdminProductsPanel from '../../components/AdminProductsPanel'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  if (!(await isAdmin())) redirect('/login')

  const db = await adminDb()
  const { data, error } = await db
    .from('products')
    .select('id,nama,deskripsi,harga,stok,gambar_url,gambar_urls,warna,ukuran')
    .order('id', { ascending: false })

  if (error) throw new Error(`Gagal mengambil produk: ${error.message}`)

  async function tambahProduk(formData: FormData): Promise<void> {
    'use server'
    const db = await adminDb() // cek izin admin setiap aksi dijalankan
    const fields = productFields(formData)
    const variants = rows(formData)
    const paths: string[] = []

    try {
      const imageUrls: string[] = []
      const colors: string[] = []
      for (const row of variants) {
        if (!row.file) throw new Error('Setiap varian wajib memiliki gambar.')
        const uploaded = await uploadImage(db, row.file)
        paths.push(uploaded.path)
        imageUrls.push(uploaded.url)
        colors.push(row.warna)
      }
      const warna = colors.some(color => color !== '-') ? colors : []
      const { error } = await db.from('products').insert({
        ...fields,
        gambar_url: imageUrls[0],
        gambar_urls: imageUrls,
        warna,
      })
      if (error) throw new Error(`Gagal menyimpan produk: ${error.message}`)
    } catch (error) {
      await rollbackImages(db, paths)
      throw error
    }

    revalidatePath('/')
    revalidatePath('/admin')
  }

  async function hapusProduk(formData: FormData): Promise<void> {
    'use server'
    const db = await adminDb()
    const id = productId(formData.get('id'))
    const { data, error } = await db.from('products').delete().eq('id', id).select('id').maybeSingle()
    if (error) throw new Error(`Gagal menghapus produk: ${error.message}`)
    if (!data) throw new Error('Produk tidak ditemukan atau sudah terhapus.')
    // Gambar di Storage tidak dihapus agar referensi pada pesanan lama tidak putus.
    revalidatePath('/')
    revalidatePath('/admin')
  }

  async function logout(): Promise<void> {
    'use server'
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(toSet) {
            toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          },
        },
      },
    )
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(`Logout gagal: ${error.message}`)
    redirect('/login')
  }

  return (
    <AdminProductsPanel
      products={data ?? []}
      tambahProduk={tambahProduk}
      hapusProduk={hapusProduk}
      logout={logout}
    />
  )
}
