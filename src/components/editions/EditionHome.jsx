import { Link } from 'react-router-dom';
import {useState} from 'react';
import { ArrowUpRight, BookOpen, ShoppingBasket, CookingPot, Store } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';
import { designThemeCopy, designThemeActions } from '@/lib/themeCopy';
import { modeText } from '@/lib/translations_modes';
import LastResultButton from '@/components/LastResultButton';
import HeroJourneyAnimation from '@/components/visuals/HeroJourneyAnimation';
import BasketFieldHero from '@/components/editions/BasketFieldHero';
import '@/components/editions/basketEditions.css';

const journalArt='https://media.base44.com/images/public/69d66c6fdbba74a7439efa90/5b292887e1f6e7cd6181197cccef0317_generated_image.png';

const marketArt='https://media.base44.com/images/public/69d66c6fdbba74a7439efa90/828f6bfd91b61deedec46a03765c45a9_generated_image.png';
export default function EditionHome({theme,onIntro}) {
  const {t,currentLanguage}=useLanguage(); const lang=currentLanguage?.code; const [interactions,setInteractions]=useState(0);
  const copy=designThemeCopy(theme,lang), a=designThemeActions(theme,lang), m=modeText(lang);
  const cards=[[ShoppingBasket,a.mode1Tag,a.action1,m.budgetDesc,'/budget'],[CookingPot,a.mode2Tag,a.action2,m.freeDesc,'/plan-builder']];
  const actions=<div className="home-paths">{cards.map(([Icon,tag,title,desc,path])=><Link key={path} to={path}><span className="path-symbol"><Icon/></span><div><small>{tag}</small><h2>{title}</h2><p>{desc}</p></div><ArrowUpRight size={18}/></Link>)}</div>;
  const resume=<div className="home-resume"><LastResultButton kind="budget"/><LastResultButton kind="plan"/></div>;
  const title=<div className="home-title"><small>{copy.smartBadge}</small><h1>{copy.chooserHeading}</h1><p>{t('heroLead')}</p></div>;
  const aside=<div className="home-index"><button onClick={onIntro}><BookOpen size={17}/>{copy.howItWorks.replace('▶ ','')}</button><Link to="/community"><Store size={17}/>{t('browseCommunity')}</Link></div>;
  const features=<div className="edition-features">{[1,2,3].map(i=><section key={i}><small>0{i}</small><div><h3>{t(`feature${i}Title`)}</h3><p>{t(`feature${i}Desc`)}</p></div></section>)}</div>;
  const how=copy.howItWorks.replace('▶ ','');
  const walk=<details className="edition-walk"><summary>{how}</summary><HeroJourneyAnimation onInteract={()=>setInteractions(n=>n+1)}/>{interactions>0&&<small>+{interactions*10} XP</small>}<p>{m.proNote}</p></details>;
  if(theme==='basket')return <div className="edition-home home-basket">
    <header className="journal-cover"><img src={journalArt} alt=""/>{title}</header>
    <section className="journal-index">{actions}{resume}</section>
    <div className="journal-spread"><div>{aside}{walk}</div>{features}</div>
  </div>;
  if(theme==='field')return <div className="edition-home home-field">
    <BasketFieldHero badge={copy.smartBadge} title={copy.chooserHeading} description={t('heroLead')} action={how} onAction={onIntro}/>
    {walk}<section className="field-index">{actions}{resume}</section>{features}
    <div className="home-index"><Link to="/community"><Store size={17}/>{t('browseCommunity')}</Link></div>
  </div>;
  return <div className={'edition-home home-'+theme}>
    {theme==='prep'?<><header className="prep-home-head">{title}{aside}</header><section className="bench-home"><div className="bench-photo" role="img" aria-label={t('planBuilderTitle')}/>{actions}</section>{resume}</>:<><header className="map-banner"><img src={marketArt} alt=""/>{title}</header>{actions}{aside}{resume}</>}
    {features}{walk}
  </div>;
}