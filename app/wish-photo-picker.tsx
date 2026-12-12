import {useCallback,useEffect,useRef,useState} from 'react';
import {prepareWishPhoto} from '../lib/wish-photo';
export default function WishPhotoPicker({value,onChange,onBusy}:{value:string;onChange:(photo:string)=>void;onBusy:(busy:boolean)=>void}){
 const [working,setWorking]=useState(false),[error,setError]=useState('');const alive=useRef(true),locked=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;onBusy(false)}},[]);
 const importPhoto=useCallback(async(source:()=>Promise<File>|File)=>{
  if(locked.current)return;locked.current=true;setWorking(true);onBusy(true);setError('');
  try{const file=await source();if(!alive.current)return;const photo=await prepareWishPhoto(file);if(alive.current)onChange(photo)}
  catch(e){if(alive.current)setError((e as Error).message||'Не удалось вставить фото.')}
  finally{locked.current=false;if(alive.current){setWorking(false);onBusy(false)}}
 },[onChange,onBusy]);
 useEffect(()=>{
  const paste=(event:ClipboardEvent)=>{
   const data=event.clipboardData;if(!data||event.defaultPrevented)return;
   const file=Array.from(data.files).find(file=>file.type.startsWith('image/'))||Array.from(data.items).find(item=>item.kind==='file'&&item.type.startsWith('image/'))?.getAsFile();
   if(!file)return;event.preventDefault();void importPhoto(()=>file);
  };
  window.addEventListener('paste',paste);return()=>window.removeEventListener('paste',paste);
 },[importPhoto]);
 return <section className="wish-photo-picker"><label>Фотография<input aria-label="Выбрать фотографию из медиатеки" type="file" accept="image/*" disabled={working} onChange={event=>{const file=event.target.files?.[0];event.target.value='';if(file)void importPhoto(()=>file)}}/></label>
 <button type="button" className="soft" disabled={working} onClick={()=>void importPhoto(async()=>{
  if(!navigator.clipboard?.read)throw Error('Здесь вставка кнопкой недоступна. Попробуйте Ctrl+V в форме желания или выберите фото из медиатеки.');
  let items:ClipboardItems;
  try{items=await navigator.clipboard.read()}catch{throw Error('Не удалось прочитать буфер. Разрешите вставку, попробуйте Ctrl+V или выберите фото из медиатеки.');}
  for(const item of items){const type=item.types.find(type=>type.startsWith('image/'));if(type){const blob=await item.getType(type);return new File([blob],'clipboard-photo',{type:blob.type||type});}}
  throw Error('В буфере нет фотографии. Скопируйте само изображение, затем нажмите «Вставить фото».');
 })}>📋 Вставить фото</button>
 {working&&<p role="status">Подготавливаем фото…</p>}{error&&<p role="alert">{error}</p>}
 {value&&<><img src={value} alt="Фото желания"/><button type="button" className="text-button" disabled={working} onClick={()=>onChange('')}>Убрать фотографию</button></>}
 <p className="form-note">Можно вставить скопированное изображение кнопкой или через Ctrl+V / ⌘V в форме желания. Фото увидите вы оба после сохранения. Если своего фото нет, попробуем получить его по ссылке на товар.</p></section>;
}
