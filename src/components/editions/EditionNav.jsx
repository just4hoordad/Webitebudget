import { Link, useLocation } from 'react-router-dom';
import { Menu, ReceiptText, NotebookPen, CookingPot, Store } from 'lucide-react';
import DesignThemeSwitcher from '@/components/DesignThemeSwitcher';
import { useLanguage } from '@/lib/LanguageContext';

export default function EditionNav({theme, items, onMenu}) {
  const {pathname} = useLocation();
  const {t} = useLanguage();
  const Mark = {basket:ReceiptText,field:NotebookPen,prep:CookingPot,market:Store}[theme];
  return <header className="edition-nav">
    <div className="edition-mast"><Link to="/" className="edition-brand"><Mark aria-hidden="true"/>BudgetBite</Link><div className="edition-tools"><DesignThemeSwitcher variant="icon"/><button type="button" onClick={onMenu} aria-label={t('more') || 'Menu'}><Menu/></button></div></div>
    <nav className="edition-links" aria-label={t('home')}>
      {items.map(({path,label,shortLabel,icon:Icon},i)=><Link key={path} to={path} aria-current={pathname===path?'page':undefined}><span className="edition-num">0{i+1}</span><Icon aria-hidden="true"/><span>{shortLabel||label}</span></Link>)}
    </nav>
  </header>;
}