import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

const portrait = 'https://media.base44.com/images/public/69d66c6fdbba74a7439efa90/33238124c789bdbd905247672b6627ed_generated_image.png';

export default function BasketFieldHero({ badge, title, description, action, onAction }) {
  const reduceMotion = useReducedMotion();
  const enter = (delay) => reduceMotion ? {} : {
    initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 },
    transition: { duration: .65, delay, ease: [.2, .7, .2, 1] },
  };
  return (
    <section className="field-hero" aria-labelledby="field-home-title">
      <div className="field-hero-grid">
        <div className="field-hero-copy">
          <small>{badge}</small>
          <motion.h1 id="field-home-title" {...enter(.05)}>{title}</motion.h1>
          <motion.p {...enter(.18)}>{description}</motion.p>
          <motion.button type="button" className="field-hero-action" onClick={onAction} {...enter(.3)}>
            {action}<ArrowRight size={17} aria-hidden="true" />
          </motion.button>
        </div>
        <div className="field-hero-media" aria-hidden="true">
          <div className="field-hero-strips"><div /></div>
          <motion.img className="field-hero-portrait" src={portrait} alt="" {...enter(.42)} />
        </div>
      </div>
    </section>
  );
}