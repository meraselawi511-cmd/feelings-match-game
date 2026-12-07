import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LockKeyhole, Volume2, VolumeX } from 'lucide-react';
import type { CSSProperties, DragEvent } from 'react';
import './kids-extras.css';

type Locale = 'ar' | 'en';
type StickerMap = typeof import('../journey-data').stickers;
type BaseProps = {locale:Locale;onBack:()=>void};
type AlbumProps = BaseProps & {claims:string[];stickers:StickerMap};
type CustomizerProps = BaseProps & {totalStars:number};
const slots = Array.from({length:5},(_,i)=>[`${i+1}-5`,`${i+1}-10`]).flat();
const albumKey = 'feelings-sticker-album-v1';
const shopKey = 'feelings-companion-v1';
const text = (locale:Locale,ar:string,en:string)=>locale==='ar'?ar:en;
function readStorage(key:string):unknown {try {const raw=localStorage.getItem(key);return raw?JSON.parse(raw):null} catch {return null}}
function writeStorage(key:string,value:unknown) {try {localStorage.setItem(key,JSON.stringify(value))} catch {/* The activity remains usable without storage. */}}

function Header({locale,onBack}:BaseProps) {
  return <header className="ke-top">
    <span className="ke-brand"><span className="ke-brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11" stroke="#2c3e50" strokeWidth="2"/><circle cx="12" cy="14" r="1.5" fill="#2c3e50"/><circle cx="20" cy="14" r="1.5" fill="#2c3e50"/><path d="M11 19q5 6 10 0" stroke="#2c3e50" strokeWidth="2" strokeLinecap="round"/></svg></span>{text(locale,'عالم المشاعر','World of Feelings')}</span>
    <button className="ke-back" type="button" data-testid="button-extras-back" onClick={onBack}>{locale==='ar'?<ArrowRight/>:<ArrowLeft/>}{text(locale,'العودة','Back')}</button>
  </header>;
}

function loadAlbum():string[] {
  const raw=readStorage(albumKey);
  if(!raw||typeof raw!=='object'||(raw as {version?:unknown}).version!==1)return [];
  const placed=(raw as {placed?:unknown}).placed;
  return Array.isArray(placed)?[...new Set(placed.filter((key):key is string=>typeof key==='string'&&slots.includes(key)))]:[];
}

export function StickerAlbum({locale,claims,stickers,onBack}:AlbumProps) {
  const claimed=useMemo(()=>new Set(claims.filter(key=>slots.includes(key))),[claims]);
  const [saved,setSaved]=useState<string[]>(loadAlbum);
  const [selected,setSelected]=useState<string|null>(null);
  const placed=saved.filter(key=>claimed.has(key));
  const placedSet=new Set(placed);
  const available=slots.filter(key=>claimed.has(key)&&!placedSet.has(key));
  useEffect(()=>{if(saved.length!==placed.length) {setSaved(placed);writeStorage(albumKey,{version:1,placed})}},[saved,placed]);
  useEffect(()=>{if(selected&&!available.includes(selected))setSelected(null)},[selected,available]);
  const place=(key:string,choice:string|null)=>{
    if(!choice||choice!==key||!claimed.has(key)||placedSet.has(key))return;
    const next=[...placed,key];
    setSaved(next);writeStorage(albumKey,{version:1,placed:next});setSelected(null);
  };
  const remove=(key:string)=>{
    const next=placed.filter(item=>item!==key);
    setSaved(next);writeStorage(albumKey,{version:1,placed:next});
  };
  const drop=(event:DragEvent<HTMLButtonElement>,key:string)=>{
    event.preventDefault();
    place(key,event.dataTransfer.getData('text/plain'));
  };
  return <main className="kids-extra" dir={locale==='ar'?'rtl':'ltr'} data-testid="screen-sticker-album">
    <Header locale={locale} onBack={onBack}/>
    <div className="ke-intro"><span className="ke-kicker">{text(locale,'ذكريات الرحلة','JOURNEY KEEPSAKES')}</span><h1>{text(locale,'ألبوم ملصقاتي','My sticker album')}</h1><p>{text(locale,'لكل هدية مكان خاص. اختر ملصقًا ثم المس مكانه في الألبوم، أو اسحبه إليه.','Every little gift has its own place. Choose a sticker and tap its spot, or drag it there.')}</p></div>
    <div className="ke-album-layout">
      <section className="ke-card ke-album-book" aria-label={text(locale,'صفحات الألبوم','Album pages')}>
        <div className="ke-book-head"><h2>{text(locale,'صفحات حكايتي','Pages of my story')}</h2><span className="ke-count" data-testid="text-album-progress"><bdi dir="ltr">{placed.length} / 10</bdi> {text(locale,'ملصقات','stickers')}</span></div>
        <div className="ke-progress" role="progressbar" aria-label={text(locale,'تقدم الألبوم','Album progress')} aria-valuenow={placed.length} aria-valuemin={0} aria-valuemax={10}><span style={{transform:`scaleX(${placed.length/10})`}}/></div>
        <div className="ke-album-spread">{slots.map((key,index)=>{
          const sticker=stickers[key],has=claimed.has(key),isPlaced=placedSet.has(key),ready=selected===key&&!isPlaced;
          return <button type="button" key={key} className={`ke-slot ${isPlaced?'filled':''} ${ready?'ready':''}`} data-testid={`button-album-slot-${key}`} disabled={!has} onDragOver={event=>{if(has&&!isPlaced)event.preventDefault()}} onDrop={event=>drop(event,key)} onClick={()=>isPlaced?remove(key):place(key,selected)} aria-label={`${text(locale,'المكان','Slot')} ${key}: ${isPlaced?text(locale,'ملصق مثبت، المس لإعادته إلى الصينية','placed sticker, tap to return to tray'):has?text(locale,'متاح، ضع الملصق المطابق هنا','available, place matching sticker here'):text(locale,'مغلق، اجمع هدية هذه المحطة أولًا','locked, collect this stage gift first')}`}>
            <span className="ke-slot-number">{String(index+1).padStart(2,'0')}</span>
            {isPlaced?<span className="ke-slot-icon" aria-hidden="true">{sticker?.icon}</span>:has?<span className="ke-slot-placeholder" aria-hidden="true"/>:<LockKeyhole size={26} color="#9ab3ae" aria-hidden="true"/>}
            <strong>{isPlaced?sticker?.name:text(locale,`المستوى ${key.split('-')[0]} · المحطة ${key.split('-')[1]}`,`Level ${key.split('-')[0]} · Stage ${key.split('-')[1]}`)}</strong>
            <small>{isPlaced?text(locale,'المس لإعادته','Tap to return'):has?text(locale,'بانتظار ملصقه','Waiting for its sticker'):text(locale,'لم تُجمع الهدية بعد','Gift not collected yet')}</small>
          </button>;
        })}</div>
      </section>
      <aside className="ke-card ke-tray"><h2>{text(locale,'صينية الملصقات','Sticker tray')}</h2><p>{text(locale,'ملصقاتك الجديدة تنتظرك هنا حتى تختار لها مكانًا.','Your new stickers wait here until you find their spots.')}</p>
        {available.length?<div className="ke-tray-list">{available.map(key=><button type="button" key={key} draggable onDragStart={event=>{event.dataTransfer.setData('text/plain',key);event.dataTransfer.effectAllowed='move';setSelected(key)}} className={`ke-sticker ${selected===key?'selected':''}`} data-testid={`button-tray-sticker-${key}`} aria-pressed={selected===key} onClick={()=>setSelected(current=>current===key?null:key)}><span className="ke-sticker-icon" aria-hidden="true">{stickers[key]?.icon}</span><span><strong>{stickers[key]?.name}</strong><small>{text(locale,`المستوى ${key.split('-')[0]} · المحطة ${key.split('-')[1]}`,`Level ${key.split('-')[0]} · Stage ${key.split('-')[1]}`)}</small></span></button>)}</div>:<div className="ke-empty" data-testid="status-album-empty"><strong>{claimed.size===0?text(locale,'الألبوم ينتظر أول هدية','Your first gift is waiting'):text(locale,'كل الملصقات في أماكنها','All stickers are in place')}</strong>{claimed.size===0?text(locale,'افتح صندوق هدية بعد المحطة الخامسة أو العاشرة.','Open a gift chest after stage 5 or 10.'):text(locale,'يمكنك لمس أي ملصق في الألبوم لإعادته هنا.','Tap any placed sticker to return it here.')}</div>}
        <p className="ke-hint" role="status" data-testid="status-album-selection">{selected?text(locale,'الآن المس المكان الذي يحمل رقم هذه الهدية.','Now tap the spot with this gift’s stage number.'):text(locale,`${claimed.size} من 10 هدايا جُمعت`,`${claimed.size} of 10 gifts collected`)}</p>
      </aside>
    </div>
  </main>;
}

const colors=[
  {id:'mint',hex:'#a8e6cf',cost:0,ar:'نعناع هادئ',en:'Soft mint'},
  {id:'peach',hex:'#ffd3b6',cost:6,ar:'خوخ دافئ',en:'Warm peach'},
  {id:'sky',hex:'#b8dce4',cost:9,ar:'سماء رقيقة',en:'Gentle sky'},
  {id:'lavender',hex:'#d7cce8',cost:12,ar:'ليلك ناعم',en:'Soft lilac'}
] as const;
const hats=[
  {id:'none',cost:0,ar:'بلا قبعة',en:'No hat'},
  {id:'cap',cost:8,ar:'قبعة الرحلات',en:'Explorer cap'},
  {id:'flower',cost:11,ar:'زهرة صغيرة',en:'Little flower'},
  {id:'crown',cost:15,ar:'تاج النجوم',en:'Star crown'}
] as const;
type ColorId = typeof colors[number]['id'];
type HatId = typeof hats[number]['id'];
type ShopState = {version:1;purchased:string[];color:ColorId;hat:HatId};
const initialShop:ShopState={version:1,purchased:[],color:'mint',hat:'none'};
const shopItems=[...colors,...hats].filter(item=>item.cost>0);
function sanitizeShop(raw:unknown,totalStars:number):ShopState {
  if(!raw||typeof raw!=='object'||(raw as {version?:unknown}).version!==1)return {...initialShop};
  const input=raw as {purchased?:unknown;color?:unknown;hat?:unknown};
  const budget=Math.max(0,Math.floor(Number.isFinite(totalStars)?totalStars:0));
  const purchased:string[]=[];
  let spent=0;
  if(Array.isArray(input.purchased))for(const id of input.purchased) {
    const item=shopItems.find(entry=>entry.id===id);
    if(item&&!purchased.includes(item.id)&&spent+item.cost<=budget) {purchased.push(item.id);spent+=item.cost}
  }
  const color=colors.find(item=>item.id===input.color&&(!item.cost||purchased.includes(item.id)))?.id??'mint';
  const hat=hats.find(item=>item.id===input.hat&&(!item.cost||purchased.includes(item.id)))?.id??'none';
  return {version:1,purchased,color,hat};
}
const itemCost=(id:string)=>shopItems.find(item=>item.id===id)?.cost??0;

function Companion({color,hat,locale}: {color:string;hat:HatId;locale:Locale}) {
  return <svg viewBox="0 0 280 300" role="img" aria-label={text(locale,'صديق الرحلة','Journey companion')}>
    <ellipse cx="140" cy="278" rx="90" ry="13" fill="#678f8230"/>
    <path d="M91 184C50 189 47 234 72 239c18 3 24-19 34-26M188 184c41 5 44 50 19 55-18 3-24-19-34-26" fill={color} stroke="#789c91" strokeWidth="4"/>
    <path d="M81 185c-9 56 3 91 59 92 56-1 68-36 59-92Z" fill={color} stroke="#789c91" strokeWidth="4"/>
    <path d="M105 269v12m70-12v12" stroke="#789c91" strokeWidth="12" strokeLinecap="round"/>
    <path d="M75 105C61 49 78 31 107 73c20-9 45-9 65 0 29-42 46-24 32 32 20 16 29 37 27 64-3 56-41 87-91 87s-88-31-91-87c-2-27 7-48 26-64Z" fill={color} stroke="#789c91" strokeWidth="4" strokeLinejoin="round"/>
    <path d="M88 88 83 61l20 21m89 6 5-27-20 21" fill="#fff3de"/>
    <ellipse cx="140" cy="197" rx="54" ry="35" fill="#fff8ec" opacity=".62"/>
    <ellipse cx="92" cy="178" rx="13" ry="7" fill="#e7a5a6" opacity=".5"/><ellipse cx="188" cy="178" rx="13" ry="7" fill="#e7a5a6" opacity=".5"/>
    <ellipse cx="113" cy="153" rx="5" ry="8" fill="#2c3e50"/><ellipse cx="167" cy="153" rx="5" ry="8" fill="#2c3e50"/>
    <path d="M132 173q8 9 16 0" fill="none" stroke="#2c3e50" strokeWidth="3" strokeLinecap="round"/>
    {hat==='cap'&&<g><path d="M83 103q5-62 57-62t57 62Z" fill="#efbc92" stroke="#799b91" strokeWidth="4"/><path d="M75 103q65-18 130 0" fill="none" stroke="#d79b79" strokeWidth="12" strokeLinecap="round"/></g>}
    {hat==='flower'&&<g transform="translate(190 89)"><circle r="13" cx="-12" fill="#ffdfb8"/><circle r="13" cx="12" fill="#ffdfb8"/><circle r="13" cy="-12" fill="#ffdfb8"/><circle r="13" cy="12" fill="#ffdfb8"/><circle r="9" fill="#e7ab72"/></g>}
    {hat==='crown'&&<g><path d="M96 91 91 42l25 19 24-29 24 29 25-19-5 49Z" fill="#ffe0a5" stroke="#bb9b6a" strokeWidth="4" strokeLinejoin="round"/><circle cx="140" cy="69" r="6" fill="#a9dccc"/></g>}
  </svg>;
}

export function HomeCompanion({locale,totalStars}:{locale:Locale;totalStars:number}) {
  const state=sanitizeShop(readStorage(shopKey),totalStars);
  return <span className="home-companion" data-testid="image-home-companion"><Companion locale={locale} color={colors.find(item=>item.id===state.color)?.hex??colors[0].hex} hat={state.hat}/></span>;
}

export function MascotCustomizer({locale,totalStars,onBack}:CustomizerProps) {
  const earned=Math.max(0,Math.floor(Number.isFinite(totalStars)?totalStars:0));
  const [raw,setRaw]=useState<unknown>(()=>readStorage(shopKey));
  const state=sanitizeShop(raw,earned);
  const spent=state.purchased.reduce((sum,id)=>sum+itemCost(id),0);
  const balance=earned-spent;
  useEffect(()=>{writeStorage(shopKey,state)},[earned,raw]);
  const choose=(kind:'color'|'hat',id:ColorId|HatId,cost:number)=>{
    if(cost>0&&!state.purchased.includes(id)&&cost>balance)return;
    const next:ShopState={...state,purchased:cost>0&&!state.purchased.includes(id)?[...state.purchased,id]:state.purchased,[kind]:id};
    setRaw(next);writeStorage(shopKey,next);
  };
  return <main className="kids-extra" dir={locale==='ar'?'rtl':'ltr'} data-testid="screen-mascot-customizer">
    <Header locale={locale} onBack={onBack}/>
    <div className="ke-intro"><span className="ke-kicker">{text(locale,'صديق يرافقك','A FRIEND FOR THE JOURNEY')}</span><h1>{text(locale,'زيّ صديقك الصغير','Dress your little friend')}</h1><p>{text(locale,'اختر ما يشبهك. النجوم هنا للزينة فقط؛ نجوم رحلتك ونتائجك تبقى كما هي.','Choose what feels like you. These stars are just for dressing up; your journey stars and scores never change.')}</p></div>
    <div className="ke-custom-layout">
      <section className="ke-card ke-companion-card"><div className="ke-companion-scene" data-testid="image-companion"><Companion locale={locale} color={colors.find(item=>item.id===state.color)?.hex??colors[0].hex} hat={state.hat}/></div><h2>{text(locale,'صديقك كما تحبّه','Your friend, your way')}</h2><p>{text(locale,'يمكنك تبديل الأشياء التي حصلت عليها في أي وقت.','Change anything you own whenever you like.')}</p><div className="ke-balance"><span>{text(locale,'نجوم متاحة','Stars available')}</span><strong data-testid="text-available-stars">{balance} ★</strong></div></section>
      <section className="ke-card ke-shop" aria-label={text(locale,'خيارات الصديق','Companion options')}>
        <div className="ke-shop-group"><h2>{text(locale,'ألوان ناعمة','Soft colors')}</h2><p>{text(locale,'لون جديد، والصديق نفسه.','A new color, the same friend.')}</p><div className="ke-options">{colors.map(item=>{const owned=item.cost===0||state.purchased.includes(item.id),affordable=balance>=item.cost;return <button key={item.id} type="button" className={`ke-choice ${state.color===item.id?'active':''} ${!owned&&!affordable?'unaffordable':''}`} data-testid={`button-color-${item.id}`} aria-pressed={state.color===item.id} onClick={()=>choose('color',item.id,item.cost)}><span className="ke-choice-swatch" style={{'--choice-color':item.hex} as CSSProperties}/><span className="ke-choice-copy"><strong>{item[locale]}</strong><small>{state.color===item.id?text(locale,'يرتديه الآن','Wearing now'):owned?text(locale,'متاح','Owned'):affordable?`${item.cost} ★`:text(locale,`مغلق · ${item.cost} نجوم`,`Locked · ${item.cost} stars`)}</small></span></button>})}</div></div>
        <div className="ke-shop-group"><h2>{text(locale,'قبعات صغيرة','Little hats')}</h2><p>{text(locale,'اختر واحدة أو اترك رأسه حرًا.','Pick one, or leave their head free.')}</p><div className="ke-options">{hats.map(item=>{const owned=item.cost===0||state.purchased.includes(item.id),affordable=balance>=item.cost;return <button key={item.id} type="button" className={`ke-choice ${state.hat===item.id?'active':''} ${!owned&&!affordable?'unaffordable':''}`} data-testid={`button-hat-${item.id}`} aria-pressed={state.hat===item.id} onClick={()=>choose('hat',item.id,item.cost)}><span className="ke-hat-icon" aria-hidden="true">{item.id==='none'?<Check/>:<svg viewBox="0 0 36 36" fill="none"><path d={item.id==='crown'?'M5 27 4 10l9 7 5-11 5 11 9-7-1 17Z':item.id==='flower'?'M18 8c-7-7-14 3-8 8-7 7 3 14 8 8 7 7 14-3 8-8 7-7-3-14-8-8Z':'M6 23Q7 6 18 6t12 17H6Zm-3 2q15-5 30 0'} fill="#ffd3b6" stroke="#789c91" strokeWidth="2"/></svg>}</span><span className="ke-choice-copy"><strong>{item[locale]}</strong><small>{state.hat===item.id?text(locale,'يرتديه الآن','Wearing now'):owned?text(locale,'متاح','Owned'):affordable?`${item.cost} ★`:text(locale,`مغلق · ${item.cost} نجوم`,`Locked · ${item.cost} stars`)}</small></span></button>})}</div></div>
        <p className="ke-hint" role="status" data-testid="status-star-budget">{text(locale,`جمعت ${earned} نجمة · أنفقت ${spent} على الملابس`,`Earned ${earned} stars · spent ${spent} on outfits`)}</p>
      </section>
    </div>
  </main>;
}

const bubbleSizes=[75,99,67,88,74,104];
export function CalmCorner({locale,onBack}:BaseProps) {
  const [phase,setPhase]=useState<'inhale'|'exhale'>('inhale');
  const [reduced,setReduced]=useState(false);
  const [soundOn,setSoundOn]=useState(false);
  const [popped,setPopped]=useState<number[]>([]);
  const [note,setNote]=useState('');
  const [round,setRound]=useState(0);
  const context=useRef<AudioContext|null>(null);
  const timers=useRef<number[]>([]);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(media.matches);
    update();media.addEventListener?.('change',update);
    return()=>media.removeEventListener?.('change',update);
  },[]);
  useEffect(()=>{if(reduced)return;const interval=window.setInterval(()=>setPhase(current=>current==='inhale'?'exhale':'inhale'),4000);return()=>window.clearInterval(interval)},[reduced]);
  useEffect(()=>()=>{timers.current.forEach(window.clearTimeout);void context.current?.close();context.current=null},[]);
  const toggleSound=async()=>{
    if(soundOn){setSoundOn(false);void context.current?.close();context.current=null;return}
    try {
      const Ctor=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
      if(!Ctor)throw Error('No audio');
      context.current=new Ctor();await context.current.resume();setSoundOn(true);setNote('');
    } catch {setSoundOn(false);setNote(text(locale,'الصوت غير متاح، ويمكنك الاستمتاع بصمت.','Sound is unavailable. You can still enjoy the quiet.'))}
  };
  const leave=()=>{setSoundOn(false);void context.current?.close();context.current=null;onBack()};
  const pop=(index:number)=>{
    if(popped.includes(index))return;
    setPopped(current=>[...current,index]);
    if(soundOn&&context.current?.state==='running') {
      const audio=context.current,osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
      osc.type='sine';osc.frequency.setValueAtTime(510+index*28,now);osc.frequency.exponentialRampToValueAtTime(290,now+.13);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.15);
      osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+.16);
    }
    const timer=window.setTimeout(()=>{setPopped(current=>current.filter(item=>item!==index));setRound(value=>value+1)},reduced?120:650);
    timers.current.push(timer);
  };
  return <main className="kids-extra" dir={locale==='ar'?'rtl':'ltr'} data-testid="screen-calm-corner">
    <Header locale={locale} onBack={leave}/>
    <div className="ke-intro"><span className="ke-kicker">{text(locale,'وقفة لطيفة','A GENTLE PAUSE')}</span><h1>{text(locale,'ركن الهدوء','The calm corner')}</h1><p>{text(locale,'لا حاجة إلى الإسراع أو إنجاز شيء. ابقَ هنا قليلًا، وتنفس على راحتك.','Nothing to finish and nowhere to rush. Stay a little while, and breathe at your own pace.')}</p></div>
    <section className="ke-card ke-calm-card"><div className="ke-breath-scene" aria-label={text(locale,'تمرين التنفس','Breathing exercise')}><div className={`ke-breath-orb ${reduced?'paused':''}`} aria-hidden="true"/><div className="ke-phase" aria-live="polite" data-testid="text-breath-phase">{phase==='inhale'?text(locale,'شهيق','Inhale'):text(locale,'زفير','Exhale')}</div><p className="ke-phase-caption">{reduced?text(locale,'تنفس على راحتك، واضغط للتبديل','Breathe at your pace; tap to change'):text(locale,'اتبع الدائرة إن أحببت، أو تنفس بطريقتك','Follow the circle if you like, or breathe your own way')}</p></div>
      {reduced&&<div className="ke-calm-controls"><button className="ke-button" type="button" data-testid="button-change-breath" onClick={()=>setPhase(current=>current==='inhale'?'exhale':'inhale')}>{text(locale,'الخطوة التالية','Next breath')}</button></div>}
      <div className="ke-calm-divider"/>
      <h2 className="ke-bubble-title">{text(locale,'فقاعات صغيرة','Little bubbles')}</h2><p className="ke-bubble-hint">{text(locale,'المس فقاعة؛ ستعود عندما تكون جاهزة.','Tap a bubble. It will come back when it is ready.')}</p>
      <div className="ke-bubble-field" role="group" aria-label={text(locale,'فقاعات للّمس','Bubbles to pop')}>{bubbleSizes.map((size,index)=><button type="button" key={index} className={`ke-bubble ${popped.includes(index)?'popped':''}`} style={{'--bubble-size':`${size}px`} as CSSProperties} disabled={popped.includes(index)} data-testid={`button-calm-bubble-${index+1}`} aria-label={text(locale,`فقاعة ${index+1}`,`Bubble ${index+1}`)} onClick={()=>pop(index)}/>)}</div>
      <div className="ke-calm-controls"><button className="ke-button" type="button" aria-pressed={soundOn} data-testid="button-calm-sound" onClick={toggleSound}>{soundOn?<Volume2 size={19}/>:<VolumeX size={19}/>} {soundOn?text(locale,'إيقاف الصوت','Sound off'):text(locale,'تشغيل الصوت','Sound on')}</button></div>
      <p className="ke-status" role="status" data-testid="status-calm">{note||text(locale,`الصوت مغلق افتراضيًا · ${round>0?'الفقاعات تعود دائمًا':'خذ وقتك'}`,`Sound is off by default · ${round>0?'Bubbles always return':'Take your time'}`)}</p>
    </section>
  </main>;
}