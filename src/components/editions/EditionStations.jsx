import {Children,useState,useId} from 'react';
import {ChevronDown,ArrowRight} from 'lucide-react';
import {useDesignTheme} from '@/lib/DesignThemeContext';
export default function EditionStations({labels,className,children}) {
  const {theme}=useDesignTheme(), [selected,setSelected]=useState(0), id=useId();
  const rows=Children.toArray(children), isPrep=theme==='prep', isMarket=theme==='market';
  const active=isPrep&&selected<0?0:selected;
  return <div className={theme==='bento'?className:'edition-stations'}>
    {isPrep&&<div className="station-tabs">{labels.map((label,i)=><button type="button" key={i} aria-pressed={active===i} aria-controls={`${id}-${i}`} onClick={()=>setSelected(i)}><small>0{i+1}</small>{label}</button>)}</div>}
    {rows.map((row,i)=><div key={i} className="station-row">
      {theme==='field'&&<h2 className="field-station-tab"><small aria-hidden="true">{String(i+1).padStart(2,'0')}</small>{labels[i]}</h2>}
      {isMarket&&<button type="button" aria-expanded={active===i} aria-controls={`${id}-${i}`} className="stall-sign" onClick={()=>setSelected(active===i?-1:i)}><small>0{i+1}</small>{labels[i]}<ChevronDown size={16}/></button>}
      <div id={`${id}-${i}`} hidden={(isPrep||isMarket)&&active!==i}>{row}</div>
      {isPrep&&active===i&&i<labels.length-1&&<button type="button" className="station-next" onClick={()=>setSelected(i+1)}>{labels[i+1]} <ArrowRight size={16}/></button>}
    </div>)}
  </div>;
}