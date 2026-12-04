export type PlannerTransport=(url:string,options?:RequestInit)=>Promise<Response>;
let transport:PlannerTransport|null=null;
export function configurePlannerApi(value:PlannerTransport){transport=value;}
export function plannerFetch(url:string,options?:RequestInit){return transport?transport(url,options):fetch(url,options);}
export function plannerLogin(){if(transport)window.dispatchEvent(new Event('nashe-login'));else window.location.replace('/family-login');}
export function cloudPlanner(){return Boolean(transport);}
