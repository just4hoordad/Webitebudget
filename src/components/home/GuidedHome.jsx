import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';
import { modeText } from '@/lib/translations_modes';
import GuidedHomeLinks from '@/components/home/GuidedHomeLinks';
import '@/components/home/guidedHome.css';

const media = 'https://media.base44.com/images/public/69d66c6fdbba74a7439efa90/';
const stages = [
  ['🏷️ Price Engine', 'f976e09288dec14b5104e1884dfbf537_generated_e541f63b.jpg', 'M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h12'],
  ['🥑 Custom Macros', null, 'M20 4C9 4 4 9 4 15a5 5 0 005 5c6 0 11-5 11-16zM4 20c3-6 6-9 11-12'],
  ['✨ Zero Waste', 'a20aef09f534d028623b2f29ba152f62_generated_7e891219.jpg', 'M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6'],
];

function GuideIcon({ path, arrow, wallet }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={arrow ? 2.4 : 2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={arrow ? 'M5 12h14M13 6l6 6-6 6' : path} />
    {wallet && <circle cx="16.5" cy="13.5" r="1.3" fill="currentColor" />}
  </svg>;
}

export default function GuidedHome({ theme, onIntro }) {
  const { t, currentLanguage } = useLanguage();
  const en = currentLanguage?.code === 'en';
  const titles = en ? ['Real German prices', 'Personalized diets', 'Smart shopping list'] : stages.map((_, i) => t(`feature${i + 1}Title`));
  const descriptions = stages.map((_, i) => en && i === 1 ? 'Meal plans tailored to your diet, budget, and preferences' : t(`feature${i + 1}Desc`));
  const modes = modeText(currentLanguage?.code);
  return <div className="guided-home">
    <div className="guide-hero">
      <img src={`${media}0abb7989c192cea4c5b4082c3149957f_generated_c848daef.jpg`} alt="" />
      <div className="guide-scrim" />
      <div className="guide-hin">
        <div className="guide-route" aria-hidden="true"><span className="guide-dot">1</span><span className="guide-line" /><span className="guide-dot">2</span><span className="guide-line" /><span className="guide-dot">3</span></div>
        <h1>{titles[0]}, <em>{en ? 'personalized diets' : titles[1]}</em>, {en ? 'smart shopping list' : titles[2]}.</h1>
        <p className="guide-lead">{descriptions[0]}</p>
      </div>
    </div>
    <div className="guide-sec">{stages.map(([label, image], i) => <section className="guide-stage" key={label}>
      {image && <img src={media + image} alt="" />}
      <span className="guide-num" aria-hidden="true">{i + 1}</span>
      <span className="guide-lab">{label}</span><h3>{titles[i]}</h3><p>{descriptions[i]}</p>
    </section>)}</div>
    <div className="guide-panel">
      <Link className="guide-btn guide-b1" to="/plan-builder"><span>{modes.freeTitle}</span><GuideIcon arrow /></Link>
      <Link className="guide-btn guide-b2" to="/budget"><span>{modes.budgetTitle}</span><GuideIcon arrow /></Link>
    </div>
    <div className="guide-strip">{stages.map(([label, , path], i) => <div className="guide-chip" key={label}><GuideIcon path={path} wallet={i === 0} />{label}</div>)}</div>
    <GuidedHomeLinks theme={theme} onIntro={onIntro} />
  </div>;
}