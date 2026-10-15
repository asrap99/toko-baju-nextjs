import 'server-only';
import { serverClient } from './supabase/server';
import { privilegedClient } from './supabase/admin';
export async function isAdmin():Promise<boolean>{
 const auth=await serverClient();
 const {data:{user},error}=await auth.auth.getUser();
 if(error||!user) return false;
 const db=privilegedClient();
 const {data,error:dbError}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 return !dbError&&!!data;
}
