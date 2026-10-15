import "server-only";
import { isAdmin } from "./admin-auth";
import { privilegedClient } from "./supabase/admin";

export const BUCKET = "Produk";
const MAX_FILE = 5 * 1024 * 1024;
const MAX_FILES = 8;
const MAX_TOTAL = 20 * 1024 * 1024;

export async function adminDb() {
  if (!(await isAdmin())) throw new Error("Akses ditolak: hanya admin.");
  return privilegedClient();
}

const text = (form: FormData, key: string, max: number) => {
  const v = form.get(key);
  if (typeof v !== "string") throw new Error(`${key} wajib diisi.`);
  const result = v.trim();
  if (!result || result.length > max) throw new Error(`${key} tidak valid (maksimal ${max} karakter).`);
  return result;
};
const integer = (form: FormData, key: string, max: number) => {
  const raw = form.get(key);
  if (typeof raw !== "string" || !/^\d+$/.test(raw.trim())) throw new Error(`${key} harus angka bulat positif.`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value > max) throw new Error(`${key} di luar batas.`);
  return value;
};
export function productFields(form: FormData) {
  const nama = text(form, "nama", 180);
  const deskripsi = text(form, "deskripsi", 5000);
  const harga = integer(form, "harga", 2_000_000_000);
  const stok = integer(form, "stok", 1_000_000);
  const ukuranRaw = form.get("ukuran");
  if (ukuranRaw != null && typeof ukuranRaw !== "string") throw new Error("Ukuran tidak valid.");
  const ukuran = String(ukuranRaw ?? "").split(",").map(x => x.trim().toUpperCase()).filter(Boolean);
  if (ukuran.length > 30 || ukuran.some(x => x.length > 30)) throw new Error("Ukuran terlalu banyak atau panjang.");
  return {nama, deskripsi, harga, stok, ukuran};
}
export function productId(raw: FormDataEntryValue | null) {
  if (typeof raw !== "string" || !/^[1-9]\d*$/.test(raw)) throw new Error("ID produk tidak valid.");
  const id = Number(raw);
  if (!Number.isSafeInteger(id)) throw new Error("ID produk tidak valid.");
  return id;
}
export function rows(form: FormData) {
  const fileValues = form.getAll("gambar");
  const colors = form.getAll("warna");
  const old = form.getAll("existing_gambar");
  const length = Math.max(fileValues.length, colors.length, old.length);
  if (length < 1 || length > MAX_FILES) throw new Error(`Jumlah baris gambar harus 1–${MAX_FILES}.`);
  if (fileValues.some(v => !(v instanceof File))) throw new Error("Format upload tidak valid.");
  if (colors.some(v => typeof v !== "string") || old.some(v => typeof v !== "string")) throw new Error("Data gambar/warna tidak valid.");
  let total = 0;
  return Array.from({length}, (_, i) => {
    const file = fileValues[i] as File | undefined;
    const warna = String(colors[i] ?? "").trim();
    const existing = String(old[i] ?? "").trim();
    if (warna.length > 60) throw new Error("Nama warna maksimal 60 karakter.");
    total += file?.size ?? 0;
    if (file?.size && file.size > MAX_FILE) throw new Error("Setiap gambar maksimal 5 MB.");
    return {file: file && file.size > 0 ? file : null, warna: warna || "-", existing};
  }).map(row => {
    if (total > MAX_TOTAL) throw new Error("Total gambar baru maksimal 20 MB.");
    return row;
  });
}

export async function validateImage(file: File): Promise<{ext:string; mime:string}> {
  const declared = file.type.toLowerCase();
  const types: Record<string,{ext:string;mime:string}> = {
    "image/jpeg":{ext:"jpg",mime:"image/jpeg"},
    "image/png":{ext:"png",mime:"image/png"},
    "image/webp":{ext:"webp",mime:"image/webp"},
  };
  const result = types[declared];
  if (!result || file.size <= 0 || file.size > MAX_FILE) throw new Error("Hanya JPEG, PNG, atau WebP maksimal 5 MB.");
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const jpeg = head[0]===0xff && head[1]===0xd8 && head[2]===0xff;
  const png = [137,80,78,71,13,10,26,10].every((v,i)=>head[i]===v);
  const webp = String.fromCharCode(...head.slice(0,4))==="RIFF" && String.fromCharCode(...head.slice(8,12))==="WEBP";
  if (!(declared==="image/jpeg"&&jpeg || declared==="image/png"&&png || declared==="image/webp"&&webp)) throw new Error("Isi file tidak sesuai dengan format gambar yang diizinkan.");
  return result;
}

export async function uploadImage(db: ReturnType<typeof privilegedClient>, file: File): Promise<{path:string; url:string}> {
  const {ext,mime}=await validateImage(file);
  const path = `products/${crypto.randomUUID()}.${ext}`;
  const {error}=await db.storage.from(BUCKET).upload(path,file,{contentType:mime,upsert:false});
  if(error) throw new Error(`Upload gambar gagal: ${error.message}`);
  const {data}=db.storage.from(BUCKET).getPublicUrl(path);
  return {path,url:data.publicUrl};
}
export async function rollbackImages(db: ReturnType<typeof privilegedClient>, paths: string[]) {
  if (paths.length) {
    const {error}=await db.storage.from(BUCKET).remove(paths);
    if(error) console.error("Gagal membersihkan upload baru",error);
  }
}
