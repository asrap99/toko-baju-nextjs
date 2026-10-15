import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import Link from "next/link";
import {isAdmin} from "../../../../lib/admin-auth";
import {adminDb,productFields,productId,rows,uploadImage,rollbackImages} from "../../../../lib/product-security";
import EditProductForm from "../../../../components/EditProductForm";

export const dynamic="force-dynamic";

export default async function EditProduct({params}:{params:Promise<{id:string}>}){
  if(!(await isAdmin())) redirect("/login");
  const {id:rawId}=await params;
  if(!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(Number(rawId))) redirect("/admin");
  const id=Number(rawId);
  const db=await adminDb();
  const {data:product,error}=await db.from("products").select("*").eq("id",id).maybeSingle();
  if(error) throw new Error(`Gagal memuat produk: ${error.message}`);
  if(!product) redirect("/admin");

  async function updateProduk(form:FormData):Promise<void>{
    "use server";
    const db=await adminDb(); // Cek role pada saat request action, bukan cuma saat render
    const formId=productId(form.get("id"));
    if(formId!==id) throw new Error("ID produk tidak sesuai dengan halaman edit.");
    const attrs=productFields(form);
    const variants=rows(form);
    const {data:oldProduct,error:readError}=await db.from("products").select("id,gambar_url,gambar_urls").eq("id",id).maybeSingle();
    if(readError) throw new Error(`Gagal membaca produk lama: ${readError.message}`);
    if(!oldProduct) throw new Error("Produk tidak ditemukan.");
    const allowed=new Set<string>((Array.isArray(oldProduct.gambar_urls)?oldProduct.gambar_urls:[]).filter((x):x is string=>typeof x==="string"));
    if(typeof oldProduct.gambar_url==="string" && oldProduct.gambar_url) allowed.add(oldProduct.gambar_url);
    const uploads:string[]=[];
    try{
      const urls:string[]=[];
      const colors:string[]=[];
      for(const variant of variants){
        let imageUrl:string;
        if(variant.file){
          const image=await uploadImage(db,variant.file);
          uploads.push(image.path);
          imageUrl=image.url;
        }else{
          if(!variant.existing || !allowed.has(variant.existing)) throw new Error("Gambar lama tidak valid. Jangan mengubah URL gambar pada form.");
          imageUrl=variant.existing;
        }
        urls.push(imageUrl);
        colors.push(variant.warna);
      }
      const warna=colors.some(x=>x!=="-")?colors:[];
      const {data:updated,error:updateError}=await db.from("products").update({...attrs,gambar_url:urls[0]??"",gambar_urls:urls,warna}).eq("id",id).select("id").maybeSingle();
      if(updateError) throw new Error(`Gagal memperbarui produk: ${updateError.message}`);
      if(!updated) throw new Error("Produk tidak ditemukan saat menyimpan.");
    }catch(e){await rollbackImages(db,uploads);throw e;}
    revalidatePath("/admin");revalidatePath(`/admin/edit/${id}`);revalidatePath("/");
    redirect("/admin");
  }

  return <main className="mx-auto max-w-3xl p-6"><div className="mb-5 flex items-center justify-between"><h1 className="text-2xl font-bold">Edit Produk</h1><Link href="/admin" className="text-blue-700 hover:underline">Kembali</Link></div><div className="rounded-xl border bg-white p-5"><EditProductForm product={product} updateProduk={updateProduk}/></div></main>;
}
