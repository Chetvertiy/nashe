export type Recipient = {kind:'person'|'partner';profileId:string}|{kind:'shared'}|{kind:'role';role:'husband'|'wife'};
export function relativeRecipient(recipient:Recipient,viewer:string):string {
 if(recipient.kind==='shared')return 'Нам';
 if(recipient.kind==='role')return recipient.role==='husband'?'Муж':'Жена';
 const mine=recipient.kind==='person'?recipient.profileId===viewer:recipient.profileId!==viewer;
 return mine?'Мне':'Партнёру';
}
export function recipientForWrite(who:string,viewer:string,previous?:Recipient):Recipient {
 if(who==='Муж'||who==='Жена')return {kind:'role',role:who==='Муж'?'husband':'wife'};
 if(previous&&relativeRecipient(previous,viewer)===who)return previous;
 return who==='Нам'?{kind:'shared'}:{kind:who==='Мне'?'person':'partner',profileId:viewer};
}
export function familyRecipient(recipient:Recipient,viewer:string,roleFor:(id:string)=>string|undefined):string {
 if(recipient.kind==='shared'||recipient.kind==='role')return relativeRecipient(recipient,viewer);
 const role=roleFor(recipient.profileId);
 if(role){const target=recipient.kind==='partner'?(role==='husband'?'wife':'husband'):role;return target==='husband'?'Муж':'Жена';}
 return relativeRecipient(recipient,viewer);
}
