import type {Stock,EventData} from './model';
export const today = ()=>{const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const daysBetween = (a:string,b:string)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);
export function stockEstimate(s:Stock) {
 let start:string|null=null; const cycles:number[]=[];
 for(const h of s.history) {if(h.action==='buy') {start=start===null?h.date:'overlap';} else {if(start && start!=='overlap') {const n=daysBetween(start,h.date);if(n>0)cycles.push(n);} start=null;}}
 const base=cycles.length?Math.round(cycles.reduce((a,b)=>a+b,0)/cycles.length):s.days;
 const lastEnd=s.history.map(h=>h.action).lastIndexOf('end');
 const buys=s.history.slice(lastEnd+1).filter(h=>h.action==='buy');
 const multiplier=buys.length>1&&buys[0].quantity>0?buys.reduce((sum,h)=>sum+h.quantity,0)/buys[0].quantity:1;
 const duration=Math.max(1,Math.round(base*multiplier));
 return {duration,learned:cycles.length,remaining:s.quantity===0?0:duration-daysBetween(s.bought,today())};
}
export function nextEvent(e:EventData) {if(e.type!=='birthday') return e.date; const year=Number(today().slice(0,4));let d=`${year}${e.date.slice(4)}`;if(d<today()) d=`${year+1}${e.date.slice(4)}`; return d;}

