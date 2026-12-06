import {Children,useState} from 'react';
import {ChevronDown,ChevronsUpDown} from 'lucide-react';
import {useDesignTheme} from '@/lib/DesignThemeContext';
export default function EditionCollection({labels,children,className,heading}) {
 const {theme}=useDesignTheme(), [chosen,setChosen]=useState('');
 const rows=Children.toArray(children);const current=rows.find(r=>r.key===chosen)||rows[0];
 if(theme==='bento')return <div className={className}>{children}</div>;
 if(theme==='field')return <div className="field-catalog">{rows.map((row,i)=><article key={row.key}><small>{String(i+1).padStart(2,'0')}</small>{row}</article>)}</div>;
 if(theme==='basket')return <div className="receipt-catalog">{rows.map((row,i)=><details key={row.key} open={i===0}><summary><small>{String(i+1).padStart(2,'0')}</small>{labels[i]}<ChevronDown size={16}/></summary>{row}</details>)}</div>;
 if(theme==='prep')return <section className="ticket-catalog"><label><span><ChevronsUpDown size={17}/>{heading}</span><select value={current?.key||''} onChange={e=>setChosen(e.target.value)}>{rows.map((row,i)=><option key={row.key} value={row.key}>{String(i+1).padStart(2,'0')} · {labels[i]}</option>)}</select></label>{current}</section>;
 return <div className="stall-catalog">{rows.map((row,i)=><article key={row.key}><small>{String(i+1).padStart(2,'0')}</small>{row}</article>)}</div>;
}