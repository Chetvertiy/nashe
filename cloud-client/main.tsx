import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Planner from '../app/planner';
import {configurePlannerApi} from '../lib/planner-api';
import {api,supabase,familyEmail,restoreProfile,resolveProfile,type Profile} from './api';
import '../app/globals.css';
import './access.css';
import {initializeTelegram,telegram,TelegramSettings} from './telegram';
initializeTelegram();
configurePlannerApi(api);
function App(){
 const [blocked,setBlocked]=useState(false);
 const [user,setUser]=useState<Profile|null>(null),[checking,setChecking]=useState(true),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [name,setName]=useState(()=>localStorage.getItem('nashe.lastName')||''),[password,setPassword]=useState('');
 useEffect(()=>{const boot=async()=>{if(telegram?.initData){const {error}=await supabase.functions.invoke('telegram',{body:{action:'access',initData:telegram.initData}});if(error){setBlocked(true);return;}}setUser(await restoreProfile());};boot().catch(()=>setError('Не удалось проверить вход. Попробуйте войти снова.')).finally(()=>setChecking(false));const login=()=>setUser(null);window.addEventListener('nashe-login',login);return()=>window.removeEventListener('nashe-login',login)},[]);
 if(checking)return <main className="cloud-access"><p role="status">Проверяем вход…</p></main>;
 if(blocked)return <main className="cloud-access"><section className="access-card"><h1>Семейный планер</h1><p>Не удалось подтвердить доступ этого Telegram-аккаунта. Планер доступен только приглашённым участникам семьи.</p><p>Если вы уже приглашены, закройте и снова откройте мини-приложение.</p><button onClick={()=>window.location.reload()}>Проверить ещё раз</button></section></main>;
 if(user)return <><Planner key={user.profileId} userName={user.displayName} wishDefault={user.wishRole}/>{telegram?.initData&&<TelegramSettings/>}</>;
 return <main className="cloud-access"><section className="access-card"><div className="access-brand">♥ наше.</div><h1>Ваш маленький общий мир</h1><p>Запасы, планы и желания — вместе, где бы вы ни были.</p><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{
  const {error}=await supabase.auth.signInWithPassword({email:familyEmail,password});if(error)throw Error('Пароль не подошёл или нет связи с базой. Проверьте и попробуйте ещё раз.');
  const result=await resolveProfile(name.trim());localStorage.setItem('nashe.lastName',result.displayName);setPassword('');setUser(result);
 }catch(error:any){setError(error.message||'Не удалось войти')}finally{setBusy(false)}}}>
 <label>Ваше имя<input autoComplete="nickname" maxLength={60} required value={name} onChange={e=>setName(e.target.value)}/></label>
 <label>Общий пароль<input type="password" autoComplete="current-password" maxLength={256} required value={password} onChange={e=>setPassword(e.target.value)}/></label>
 <p role="alert">{error}</p><button disabled={busy}>{busy?'Входим…':'Открыть наш планер'}</button></form><small>Каждый входит под своим именем. Все списки общие.</small></section></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
