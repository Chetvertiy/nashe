export const MAX_PHOTO_LENGTH=100000;
export function validWishPhoto(value:string){return value===''||(value.length<=MAX_PHOTO_LENGTH&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value));}
export async function prepareWishPhoto(file:File):Promise<string>{
 if(!file.type.startsWith('image/'))throw Error('Выберите фотографию из медиатеки.');
 if(file.size>30*1024*1024)throw Error('Фото слишком большое. Выберите файл до 30 МБ.');
 const url=URL.createObjectURL(file),img=new Image();
 try{
  img.src=url;await img.decode();
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Не удалось прочитать фото.');
  for(const size of [900,720,540,360]){
   const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
   const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Обработка фото недоступна.');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const quality of [.8,.6,.4]){const result=canvas.toDataURL('image/jpeg',quality);if(validWishPhoto(result))return result;}
  }
  throw Error('Не удалось уменьшить фото. Попробуйте другое.');
 }catch(error){throw Error(error instanceof Error&&error.message.includes('фото')?error.message:'Не удалось открыть фото. Попробуйте JPEG, PNG или скриншот.');}
 finally{URL.revokeObjectURL(url);}
}
