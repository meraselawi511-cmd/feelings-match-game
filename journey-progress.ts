export type Progress = {version:1;ratings:Record<string,number>;claims:string[]};
const KEY='feelings-journey-v1';
const empty=():Progress=>({version:1,ratings:{},claims:[]});
const validKey=(key:string)=>/^[1-5]-(10|[1-9])$/.test(key);
const chestKey=(key:string)=>/^[1-5]-(5|10)$/.test(key);
export function loadProgress():Progress {
 try {
  const raw=localStorage.getItem(KEY);
  if(!raw)return empty();
  const data:unknown=JSON.parse(raw);
  if(!data||typeof data!=='object'||(data as Progress).version!==1)return empty();
  const source=(data as Progress).ratings;
  const ratings:Record<string,number>={};
  if(source&&typeof source==='object'&&!Array.isArray(source))for(const [key,value] of Object.entries(source))if(validKey(key)&&Number.isInteger(value)&&value>=1&&value<=3)ratings[key]=value;
  const claims=Array.isArray((data as Progress).claims)?[...new Set((data as Progress).claims.filter((key):key is string=>typeof key==='string'&&chestKey(key)&&!!ratings[key]))]:[];
  return {version:1,ratings,claims};
 }catch{return empty()}
}
export function saveProgress(progress:Progress){try{localStorage.setItem(KEY,JSON.stringify(progress))}catch{/* Private browsing can disable storage; play remains available. */}}
export const stageOpen=(_progress:Progress,level:number,stage:number)=>level>=1&&level<=5&&stage>=1&&stage<=10;
export const completedCount=(progress:Progress,level:number)=>Array.from({length:10},(_,i)=>i+1).filter(stage=>!!progress.ratings[`${level}-${stage}`]).length;
export const levelStars=(progress:Progress,level:number)=>Array.from({length:10},(_,i)=>progress.ratings[`${level}-${i+1}`]||0).reduce((a,b)=>a+b,0);