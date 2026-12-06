import {useState} from 'react';
import {SlidersHorizontal, ChevronDown} from 'lucide-react';
import {useDesignTheme} from '@/lib/DesignThemeContext';
import {useLanguage} from '@/lib/LanguageContext';
export default function EditionFilters({children,className}) {
  const {theme}=useDesignTheme(); const {currentLanguage}=useLanguage(); const [open,setOpen]=useState(false);
  return <div className="edition-filter-area">{theme==='prep'&&<button className="filter-trigger" aria-expanded={open} type="button" onClick={()=>setOpen(!open)}><SlidersHorizontal size={16}/>{currentLanguage?.code==='de'?'Suche & Filter':'Search & filters'}<ChevronDown size={15}/></button>}<div className={className} hidden={theme==='prep'&&!open}>{children}</div></div>;
}