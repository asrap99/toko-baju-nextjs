import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/admin-auth";
import { privilegedClient } from "../../../lib/supabase/admin";
import OrderDashboard from "../../../components/OrderDashboard";
export const dynamic='force-dynamic';
export default async function AdminPage(){
 if(!await isAdmin())redirect('/login');
 const db=privilegedClient();
 const {data,error}=await db.from('orders').select('id,order_number,created_at,recipient_name,phone,regency,district,village,address_text,address_notes,latitude,longitude,payment_method,payment_status,status,subtotal,delivery_fee,total,distance_km,eta_minutes,order_items(product_name,quantity,unit_price,color,size,line_total)').order('created_at',{ascending:false}).limit(100);
 if(error) return <main className="p-6">Gagal membaca pesanan.</main>;
 return <OrderDashboard initialOrders={data??[]}/>;
}
