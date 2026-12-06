import {Children} from 'react';
import {Store,ChevronDown} from 'lucide-react';
import {useDesignTheme} from '@/lib/DesignThemeContext';
export default function EditionGroceryGroup({title,total,count,index,children}) {
 const {theme}=useDesignTheme(); const [,items]=Children.toArray(children);
 if(theme==='bento')return <div className="bba-t bg-card text-card-foreground p-0 overflow-hidden">{children}</div>;
 const info=<><small>{String(index+1).padStart(2,'0')}</small><h2>{title}</h2><span>×{count}</span><strong>€{total.toFixed(2)}</strong></>;
 if(theme==='market')return <details className="market-grocery" open={index===0}><summary><Store size={18}/>{info}<ChevronDown size={15}/></summary>{items}</details>;
 if(theme==='field')return <section className="field-grocery"><header>{info}</header>{items}</section>;
 if(theme==='prep')return <article className="prep-grocery"><header>{info}</header>{items}</article>;
 return <section className="receipt-grocery"><header>{info}</header>{items}</section>;
}