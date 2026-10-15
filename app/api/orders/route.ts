import { NextRequest, NextResponse } from 'next/server';
import { privilegedClient } from '../../../lib/supabase/admin';
export const runtime='nodejs';
const store={lat:-5.162303760082235,lng:119.45603651663512};
const allowed=new Set(['KOTA MAKASSAR','KABUPATEN GOWA','KABUPATEN MAROS','KABUPATEN TAKALAR']);
const fail=(message:string,status=400)=>NextResponse.json({error:message},{status});
export async function POST(req:NextRequest){
 try{
  const body=await req.json();
  const s=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max;
  if(!s(body.requestId,40)||!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(body.requestId))return fail('ID permintaan tidak valid');
  if(!s(body.recipientName,100)||!s(body.phone,20)||!/^[0-9]{10,15}$/.test(body.phone)||!s(body.regency,80)||!s(body.district,80)||!s(body.village,80)||!s(body.addressText,500))return fail('Data penerima atau alamat belum lengkap');
  if(!allowed.has(body.regency.toUpperCase()))return fail('Wilayah pengiriman tidak dilayani');
  if(typeof body.addressNotes!=='string'||body.addressNotes.length>500)return fail('Keterangan alamat terlalu panjang');
  if(!['cod','bsi','bni'].includes(body.paymentMethod))return fail('Metode pembayaran tidak valid');
  if(!Array.isArray(body.items)||body.items.length<1||body.items.length>30||body.items.some((i:any)=> !Number.isSafeInteger(Number(i.id))||Number(i.id)<=0||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>99||String(i.color??'').length>80||String(i.size??'').length>80))return fail('Data produk tidak valid');
  const lat=Number(body.latitude),lng=Number(body.longitude);
  if(!Number.isFinite(lat)||!Number.isFinite(lng)||lat < -6.5||lat > -4.4||lng<118.8||lng>120.5)return fail('Koordinat di luar batas pemeriksaan awal');
  const token=process.env.MAPBOX_ACCESS_TOKEN||process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if(!token)return fail('Token Mapbox server belum disetel',500);
  const directionURL=`https://api.mapbox.com/directions/v5/mapbox/driving/${store.lng},${store.lat};${lng},${lat}?overview=false&access_token=${encodeURIComponent(token)}`;
  const response=await fetch(directionURL,{signal:AbortSignal.timeout(15000),cache:'no-store'});
  if(!response.ok)return fail('Gagal memeriksa rute pengiriman',502);
  const route=(await response.json()).routes?.[0];
  if(!route||!Number.isFinite(route.distance)||route.distance<=0||!Number.isFinite(route.duration))return fail('Rute tidak tersedia',400);
  const distanceKm=route.distance/1000;
  const deliveryFee=Math.max(10000,Math.ceil(distanceKm*2500));
  const etaMinutes=Math.max(1,Math.ceil(route.duration/60));
  const db=privilegedClient();
  const {data,error}=await db.rpc('create_shop_order',{
   p_input:{...body,items:body.items.map((i:any)=>({id:Number(i.id),quantity:i.quantity,color:String(i.color??''),size:String(i.size??'')}))},
   p_delivery_fee:deliveryFee,p_distance_km:distanceKm,p_eta_minutes:etaMinutes
  });
  if(error){console.error('create order',error);if(String(error.message??'').includes('STOK_TIDAK_CUKUP'))return fail('Stok produk tidak mencukupi. Silakan perbarui keranjang dan coba lagi.',409);return fail('Tidak dapat menyimpan pesanan. Pastikan produk tersedia pada katalog database.',400);}
  return NextResponse.json({order:data},{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(error){console.error('orders POST',error);return fail('Terjadi kesalahan pada penyimpanan pesanan',500);}
}
