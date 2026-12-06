import {useEffect,useRef,useState} from 'react';
import {prepareWishPhoto} from '../lib/wish-photo';
export default function WishPhotoPicker({value,onChange,onBusy}:{value:string;onChange:(photo:string)=>void;onBusy:(busy:boolean)=>void}){
 const [working,setWorking]=useState(false),[error,setError]=useState('');const alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;onBusy(false)}},[]);
 return <section className="wish-photo-picker"><label>Фотография<input aria-label="Выбрать фотографию из медиатеки" type="file" accept="image/*" disabled={working} onChange={async event=>{const file=event.target.files?.[0];event.target.value='';if(!file)return;setWorking(true);onBusy(true);setError('');try{const photo=await prepareWishPhoto(file);if(alive.current)onChange(photo)}catch(e){if(alive.current)setError((e as Error).message)}finally{if(alive.current){setWorking(false);onBusy(false)}}}}/></label>
 {working&&<p role="status">Подготавливаем фото…</p>}{error&&<p role="alert">{error}</p>}
 {value&&<><img src={value} alt="Фото желания"/><button type="button" className="text-button" disabled={working} onClick={()=>onChange('')}>Убрать фотографию</button></>}
 <p className="form-note">Фото увидите вы оба после сохранения желания.</p></section>;
}
