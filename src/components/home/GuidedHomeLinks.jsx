import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';
import { designThemeCopy } from '@/lib/themeCopy';
import { modeText } from '@/lib/translations_modes';
import LastResultButton from '@/components/LastResultButton';
import HeroJourneyAnimation from '@/components/visuals/HeroJourneyAnimation';

export default function GuidedHomeLinks({ theme, onIntro }) {
  const { t, currentLanguage } = useLanguage();
  const [interactions, setInteractions] = useState(0);
  const lang = currentLanguage?.code;
  const how = designThemeCopy(theme, lang).howItWorks.replace('▶ ', '');
  return <div className="guide-links">
    <button type="button" className="guide-btn guide-b1" onClick={onIntro}>{how}</button>
    <Link className="guide-btn guide-b1" to="/community">{t('browseCommunity')}</Link>
    <LastResultButton className="guide-btn guide-b1" kind="budget" alwaysShow={theme === 'bento'} />
    <LastResultButton className="guide-btn guide-b1" kind="plan" alwaysShow={theme === 'bento'} />
    <details>
      <summary>{how}</summary>
      <HeroJourneyAnimation onInteract={() => setInteractions(n => n + 1)} />
      {interactions > 0 && <small>+{interactions * 10} XP</small>}
      <p>{modeText(lang).proNote}</p>
    </details>
  </div>;
}