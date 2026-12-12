import React,{useEffect,useState} from 'react';
import {supabase,profile} from './api';
type WebApp={initData:string;ready:()=>void;expand:()=>void;requestWriteAccess?:(cb:(ok:boolean)=>void)=>void;onEvent:(name:string,cb:()=>void)=>void;safeAreaInset?:{top:number;bottom:number};contentSafeAreaInset?:{top:number;bottom:number}};
export const telegram=(window as Window & {Telegram?:{WebApp:WebApp}}).Telegram?.WebApp;
export function initializeTelegram(){
 if(!telegram?.initData)return;
 telegram.ready();telegram.expand();
 const inset=()=>{document.documentElement.style.setProperty('--telegram-top',`${(telegram.safeAreaInset?.top||0)+(telegram.contentSafeAreaInset?.top||0)}px`);document.documentElement.style.setProperty('--telegram-bottom',`${(telegram.safeAreaInset?.bottom||0)+(telegram.contentSafeAreaInset?.bottom||0)}px`)};
 inset();telegram.onEvent('safeAreaChanged',inset);telegram.onEvent('contentSafeAreaChanged',inset);document.documentElement.classList.add('in-telegram');
}
export function TelegramSettings(){
 const [enabled,setEnabled]=useState(false),[busy,setBusy]=useState(true),[message,setMessage]=useState('');
 async function call(action:string){const {data,error}=await supabase.functions.invoke('telegram',{body:{action,initData:telegram?.initData,profileId:profile?.profileId}});if(error)throw Error('Не удалось подключиться к уведомлениям. Попробуйте позже.');return data;}
 useEffect(()=>{let active=true;call('status').then(data=>{if(active)setEnabled(data.enabled)}).catch(()=>{if(active)setMessage('Уведомления пока не настроены.')}).finally(()=>{if(active)setBusy(false)});return()=>{active=false}},[]);
 return <details className="telegram-settings"><summary>Уведомления в Telegram</summary><p>Изменения вишлистов — всем подключённым после сохранения. События и дни рождения — за день до даты в 10:00, запасы — в 9:00 по Москве, если пора пополнить.</p><button disabled={busy} onClick={async()=>{setBusy(true);setMessage('');try{
 if(enabled){await call('disconnect');setEnabled(false);setMessage('Уведомления отключены.');return;}
 if(!telegram?.initData)throw Error('Откройте планер через нашего Telegram-бота.');
 const allowed=await new Promise<boolean>(resolve=>telegram.requestWriteAccess?telegram.requestWriteAccess(resolve):resolve(false));
 if(!allowed)throw Error('Разрешите боту отправлять сообщения.');
 await call('connect');setEnabled(true);setMessage('Уведомления подключены.');
 }catch(error){setMessage((error as Error).message)}finally{setBusy(false)}}}>{busy?'Проверяем…':enabled?'Отключить уведомления':'Подключить уведомления'}</button><p role="status">{message}</p></details>;
}
