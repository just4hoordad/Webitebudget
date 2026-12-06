import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Pause, Play } from 'lucide-react';
import '@/components/editions/editionStory.css';
import {useLanguage} from '@/lib/LanguageContext';

export default function EditionStory({ stages, stageMeta, stage, playing, toggle, select, advance, headerLabel, replayLabel, ariaLabel, wide }) {
  const reduceMotion = useReducedMotion();
  const {t}=useLanguage();
  const { badge, pill, title, caption } = stages[stage];
  const Icon = stageMeta[stage].icon;
  return (
    <section className="edition-story" data-wide={wide} aria-label={ariaLabel}>
      <header className="edition-story-header">
        {headerLabel && <span>{headerLabel}</span>}
        <button type="button" onClick={toggle} aria-label={t(playing ? 'pauseAnimation' : 'playAnimation')}>
          {playing ? <Pause size={14} /> : <Play size={14} />} {stage + 1}/{stages.length}
        </button>
      </header>
      <div className="edition-story-body">
        <button type="button" className="edition-story-panel" onClick={advance} title={replayLabel}>
          <span className="edition-story-meta"><span>{badge}</span><span>{pill}</span></span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={stage} initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : .14 }} className="edition-story-copy">
              <span className="edition-story-art" aria-hidden="true"><Icon className="edition-story-icon" /></span>
              <span><strong>{title}</strong><span>{caption}</span></span>
            </motion.span>
          </AnimatePresence>
          <ArrowRight className="edition-story-arrow" size={15} aria-hidden="true" />
        </button>
        <ol className="edition-story-steps">
          {stages.map((item, index) => (
            <li key={item.short}>
              <button type="button" aria-current={index === stage ? 'step' : undefined} onClick={() => select(index)}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> {item.short}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}