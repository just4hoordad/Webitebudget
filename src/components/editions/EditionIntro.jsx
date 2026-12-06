import {useState} from 'react';
import {ArrowRight,ReceiptText,NotebookPen,CookingPot,MapPin} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle} from '@/components/ui/dialog';
export default function EditionIntro({theme,copy:c,onComplete,onStart}) {
 const [step,setStep]=useState(0), rows=[1,2,3,4].filter(i=>c[`step${i}Title`]);
 const Mark={basket:ReceiptText,field:NotebookPen,prep:CookingPot,market:MapPin}[theme];
 return <Dialog open onOpenChange={v=>{if(!v)onComplete()}}><DialogContent aria-describedby={undefined} className="edition-intro max-h-[90dvh] w-[94vw] overflow-y-auto">
   <header><Mark/><DialogTitle>BudgetBite</DialogTitle></header>
   {theme==='prep'&&<div className="station-tabs">{rows.map((n,i)=><button type="button" key={n} aria-label={c[`step${n}Title`]} aria-pressed={step===i} onClick={()=>setStep(i)}>0{n}</button>)}</div>}
   {rows.map((n,i)=><section key={n} hidden={theme==='prep'&&step!==i}><small>0{n}</small><div><h2>{c[`step${n}Title`]}</h2><p>{c[`step${n}Desc`]}</p></div></section>)}
   <footer><button type="button" onClick={onComplete}>{c.exploreBtn}</button>{theme==='prep'&&step<rows.length-1?<button type="button" onClick={()=>setStep(step+1)}>{c[`step${rows[step+1]}Title`]} <ArrowRight size={16}/></button>:<button type="button" onClick={onStart}>{c.startBtn}<ArrowRight size={16}/></button>}</footer>
 </DialogContent></Dialog>;
}