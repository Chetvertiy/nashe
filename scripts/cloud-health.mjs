// Checks public availability only. Never fetches family entries or signs in.
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
export function settings(env){
 const database=new URL(env.SUPABASE_URL||'');
 const pages=new URL(env.PAGES_URL||'');
 if(database.protocol!=='https:'||!database.hostname.endsWith('.supabase.co')||database.username||database.password||database.pathname!=='/'||database.search||database.hash)throw Error('Проверьте SUPABASE_URL');
 if(pages.protocol!=='https:'||!pages.hostname.endsWith('.github.io')||pages.username||pages.password||pages.search||pages.hash)throw Error('Проверьте PAGES_URL');
 if(!env.SUPABASE_PUBLISHABLE_KEY)throw Error('Не настроен публичный ключ Supabase');
 return {database:database.origin,pages:pages.href,key:env.SUPABASE_PUBLISHABLE_KEY};
}
export async function check(env=process.env,request=fetch){
 const config=settings(env);
 const page=await request(config.pages,{redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!page.ok)throw Error('Страница планера недоступна: HTTP '+page.status);
 const body=await page.text();if(!body.includes('nashe-planner'))throw Error('По адресу опубликована другая страница');
 const response=await request(config.database+'/rest/v1/nashe_health?select=id&id=eq.1',{headers:{apikey:config.key},redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('Проверка базы не прошла: HTTP '+response.status);
 const rows=await response.json();if(!Array.isArray(rows)||rows.length!==1||rows[0].id!==1)throw Error('Проверочная таблица базы не готова');
 return 'Страница и база планера отвечают.';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const defaults=JSON.parse(readFileSync(new URL('../cloud-settings.json',import.meta.url),'utf8'));const env=Object.fromEntries(Object.entries(process.env).filter(([,v])=>v));console.log(await check({...defaults,...env}))}catch(error){console.error(error.message);process.exitCode=1;}
}
