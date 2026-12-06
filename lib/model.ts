import {validWishPhoto,MAX_PHOTO_LENGTH} from './wish-photo.ts';
import { z } from 'zod';
export const kindSchema = z.enum(['stock','event','wish','meal']);
const safeLink = z.string().max(2000).refine(v=>!v || /^https?:\/\//i.test(v),'Нужна ссылка с https://');
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>!Number.isNaN(Date.parse(v)),'Проверьте дату');
export const schemas = {
 stock: z.object({name:z.string().trim().min(1).max(120),category:z.string().max(40),quantity:z.number().min(0).max(10000),unit:z.string().max(20),days:z.number().int().min(1).max(3650),lead:z.number().int().min(0).max(365),bought:date,history:z.array(z.object({date,action:z.enum(['buy','end']),quantity:z.number().min(0).max(10000)})).max(500)}),
 event:z.object({name:z.string().trim().min(1).max(120),date,time:z.string().regex(/^(\d{2}:\d{2})?$/),type:z.enum(['plan','birthday']),who:z.string().max(80),notes:z.string().max(2000)}),
 wish:z.object({name:z.string().trim().min(1).max(120),who:z.string().max(80),price:z.string().max(40),url:safeLink,notes:z.string().max(2000),done:z.boolean(),photo:z.string().max(MAX_PHOTO_LENGTH).refine(validWishPhoto,'Проверьте фотографию').optional()}),
 meal:z.object({name:z.string().trim().min(1).max(120),ingredients:z.string().max(1000),store:z.string().max(80),style:z.enum(['comfort','light','new']),minutes:z.number().int().min(1).max(300),url:safeLink}),
};
export type Kind = z.infer<typeof kindSchema>;
export type Stock = z.infer<typeof schemas.stock>;
export type EventData = z.infer<typeof schemas.event>;
export type Wish = z.infer<typeof schemas.wish>;
export type Meal = z.infer<typeof schemas.meal>;
export type Entry = {id:string; kind:Kind; data: Stock|EventData|Wish|Meal; version:number; updatedAt:string; author:string};
export {today,daysBetween,stockEstimate,nextEvent} from './model-utils.ts';


