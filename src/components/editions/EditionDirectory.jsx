import { useEffect,useRef,useState } from 'react';
import { ListTree, MapPin, CornerDownRight } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

// Read the visible section titles, including asynchronously loaded reports. Never index parked tabs or dialogs.
export default function EditionDirectory({theme,path}) {
  const ref=useRef(null), [items,setItems]=useState([]); const {currentLanguage,t}=useLanguage();
  useEffect(()=>{
    const main=ref.current?.closest('main'); if(!main)return;
    let timer; const scan=()=>{
      const visible=new Set(); const next=[];
      for(const el of main.querySelectorAll('[data-screen] :is(h2,h3), [data-jump]')) {
        if(el.closest('[role="dialog"],.fixed,[aria-hidden="true"]') || !el.getClientRects().length) continue;
        const label=(el.getAttribute('data-jump')||el.textContent).trim();
        if(!label||visible.has(label)||label.length>90)continue;
        visible.add(label);next.push({el,label});if(next.length===10)break;
      }
      setItems(prev=>prev.length===next.length&&prev.every((p,i)=>p.el===next[i].el&&p.label===next[i].label)?prev:next);
    };scan();const obs=new MutationObserver(changes=>{if(changes.some(c=>!ref.current?.contains(c.target))){clearTimeout(timer);timer=setTimeout(scan,100)}});
    obs.observe(main,{childList:true,subtree:true,characterData:true}); return()=>{obs.disconnect();clearTimeout(timer)};
  },[path,currentLanguage?.code,theme]);
  const de=currentLanguage?.code==='de'; const title=!['de','en'].includes(currentLanguage.code)?t('contents'):theme==='basket'?(de?'Inhalt':'In this section'):theme==='field'?(de?'Notizbuchregister':'Notebook index'):theme==='prep'?(de?'Arbeitsbereiche':'Work areas'):(de?'Standplan':'Stall directory');
  const Icon=theme==='basket'||theme==='field'?ListTree:theme==='prep'?CornerDownRight:MapPin;
  return <div ref={ref} className="edition-directory">{items.length>1&&<details key={path}><summary><Icon size={16}/>{title}<span>{String(items.length).padStart(2,'0')}</span></summary><nav aria-label={title}>{items.map(({el,label},i)=><button key={label} type="button" onClick={()=>{ref.current.querySelector('details').open=false;el.scrollIntoView({block:'start'});el.tabIndex=-1;el.focus({preventScroll:true})}}><small>{String(i+1).padStart(2,'0')}</small>{label}</button>)}</nav></details>}</div>;
}