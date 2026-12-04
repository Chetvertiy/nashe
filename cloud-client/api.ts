import {createClient} from '@supabase/supabase-js';
import {schemas,kindSchema} from '../lib/model';
import {familyRecipient} from '../lib/wish-owner';
import type {PlannerTransport} from '../lib/planner-api';
import publicSettings from '../cloud-settings.json';
export type Profile={profileId:string;displayName:string;wishRole:string};
const config=(import.meta as any).env;
export const supabase=createClient(config.VITE_SUPABASE_URL||publicSettings.SUPABASE_URL,config.VITE_SUPABASE_PUBLISHABLE_KEY||publicSettings.SUPABASE_PUBLISHABLE_KEY);
export const familyEmail='family@nashe.invalid';
export let profile:Profile|null=null;
const response=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
export async function resolveProfile(name:string){const {data,error}=await supabase.rpc('nashe_profile',{display_name:name});if(error)throw error;profile=data as Profile;localStorage.setItem('nashe.cloudProfile',profile.profileId);return profile;}
export async function restoreProfile(){
 const {data:{session}}=await supabase.auth.getSession();if(!session)return null;
 const id=localStorage.getItem('nashe.cloudProfile');if(!id)return null;
 const {data,error}=await supabase.from('nashe_profiles').select('id,name,role').eq('id',id).maybeSingle();
 if(error)throw error;if(!data)return null;
 profile={profileId:data.id,displayName:data.name,wishRole:data.role==='wife'?'Жена':'Муж'};return profile;
}
export const api:PlannerTransport=async(url,options={})=>{
 try{
  if(!profile)return response({error:'Войдите в планер'},401);
  if(options.signal?.aborted)throw new DOMException('Aborted','AbortError');
  if(url==='/api/family-logout'){const {error}=await supabase.auth.signOut({scope:'local'});if(error)throw error;profile=null;localStorage.removeItem('nashe.cloudProfile');return response({ok:true});}
  const body=options.body?JSON.parse(String(options.body)):null;
  if(url==='/api/profile'){
   const {data,error}=await supabase.rpc('nashe_profile',{display_name:body.displayName,profile_id:profile.profileId});if(error)throw error;profile=data;return response(data);
  }
  if(url!=='/api/entries')return response({error:'Неизвестный запрос'},404);
  if(!options.method||options.method==='GET'){
   const query=supabase.from('nashe_entries').select('*').order('updated_at');
   const {data,error}=await (options.signal?query.abortSignal(options.signal):query);if(error)throw error;
   const {data:people,error:peopleError}=await supabase.from('nashe_profiles').select('id,role');if(peopleError)throw peopleError;
   return response((data||[]).map(r=>({...r,updatedAt:r.updated_at,data:r.kind==='wish'&&r.data.recipient?{...r.data,who:familyRecipient(r.data.recipient,profile!.profileId,id=>people?.find(p=>p.id===id)?.role)}:r.data})));
  }
  if(options.method!=='DELETE'){const kind=kindSchema.parse(body.kind);body.data=schemas[kind].parse(body.data);}
  const {data,error}=await supabase.rpc('nashe_write',{entry:body,actor:profile.profileId,remove_entry:options.method==='DELETE'});
  if(error)throw error;return response(options.method==='DELETE'?{ok:true}:{...data,updatedAt:data.updated_at});
 }catch(error:any){if(options.signal?.aborted)throw error;return response({error:error.issues?.[0]?.message||error.message||'Нет соединения с базой'},error.code==='P0001'?409:['PGRST301','PGRST302','PGRST303'].includes(error.code)?401:503);}
};
