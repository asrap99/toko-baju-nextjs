import { NextRequest,NextResponse } from 'next/server';
import { isAdmin } from '../../../../../lib/admin-auth';
import { privilegedClient } from '../../../../../lib/supabase/admin';
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:'Tidak diizinkan'},{status:403});
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:'ID tidak valid'},{status:400});
 const body=await request.json().catch(()=>null);
 const updates:Record<string,string>={};
 if(body?.status!==undefined){if(!['new','processing','shipping','completed','cancelled'].includes(body.status))return NextResponse.json({error:'Status tidak valid'},{status:400});updates.status=body.status;}
 if(body?.payment_status!==undefined){if(!['unpaid','paid'].includes(body.payment_status))return NextResponse.json({error:'Status bayar tidak valid'},{status:400});updates.payment_status=body.payment_status;}
 if(!Object.keys(updates).length)return NextResponse.json({error:'Perubahan kosong'},{status:400});
 const {data,error}=await privilegedClient().from('orders').update(updates).eq('id',id).select('id,status,payment_status').single();
 if(error)return NextResponse.json({error:'Gagal memperbarui pesanan'},{status:500});
 return NextResponse.json({order:data});
}
