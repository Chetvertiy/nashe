export class EntrySync {
 private epoch=0;
 private sequence=0;
 private writes=0;
 private removed=new Set<string>();
 beginRead(){return this.writes?null:{epoch:this.epoch,sequence:++this.sequence};}
 accepts(ticket:{epoch:number;sequence:number}){return !this.writes&&ticket.epoch===this.epoch&&ticket.sequence===this.sequence;}
 beginWrite(){this.writes++;this.epoch++;}
 endWrite(){this.writes=Math.max(0,this.writes-1);this.epoch++;}
 deleted(id:string){this.removed.add(id);}
 visible<T extends {id:string}>(rows:T[]){return rows.filter(row=>!this.removed.has(row.id));}
}
