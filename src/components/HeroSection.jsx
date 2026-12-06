import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import { useDesignTheme } from "@/lib/DesignThemeContext";
import { designThemeCopy } from "@/lib/themeCopy";
import HeroJourneyAnimation from "./visuals/HeroJourneyAnimation";
import { Trophy, Sparkles, Hand, MoveDownRight } from "lucide-react";

function HeroPointers() {
  const sparkles = [
    { top: "10%", left: "8%", d: 0, s: 0.9 },
    { top: "20%", left: "86%", d: 0.5, s: 0.7 },
    { top: "72%", left: "6%", d: 0.3, s: 1 },
    { top: "86%", left: "90%", d: 0.7, s: 0.8 },
  ];
  return (
    <div className="bba-hero-pointers" aria-hidden="true">
      {sparkles.map((sp, i) => (
        <motion.span
          key={i}
          className="bba-spark"
          style={{ top: sp.top, left: sp.left }}
          animate={{ scale: [0, 1.15, 0], opacity: [0, 1, 0], rotate: [0, 180] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: sp.d, ease: "easeInOut" }}
        >
          <Sparkles style={{ width: `${20 * sp.s}px`, height: `${20 * sp.s}px` }} className="bba-spark-icon" />
        </motion.span>
      ))}
      {/* Pointing hand - left side, pointing toward button */}
      <motion.div
        className="bba-point-hand bba-point-hand-l"
        animate={{ x: [0, 6, 0], y: [0, 4, 0], rotate: [-12, 2, -12] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <Hand className="bba-pointer-icon" />
      </motion.div>
      {/* Arrow pointing down toward button */}
      <motion.div
        className="bba-point-arrow"
        animate={{ y: [-4, 4, -4], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <MoveDownRight className="bba-pointer-icon" />
      </motion.div>
    </div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.04,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 320, damping: 22 },
  },
};

export default function HeroSection({ onOpenIntro }) {
  const { t, currentLanguage } = useLanguage();
  const { theme: designTheme } = useDesignTheme();
  const dCopy = designThemeCopy(designTheme, currentLanguage?.code);
  const heroRef = useRef(null);
  const [interactionCount, setInteractionCount] = useState(0);

  const handleInteract = () => setInteractionCount(c => c + 1);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const cardScale = useTransform(smoothProgress, [0, 1], [1, 0.97]);
  const headlineY = useTransform(smoothProgress, [0, 1], [0, -10]);
  const badgeRotate = useTransform(smoothProgress, [0, 0.6, 1], [-2, 4, -4]);

  return (
    <motion.div
      ref={heroRef}
      style={{ scale: cardScale }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="bba-t bba-hero relative overflow-hidden"
      aria-label="BudgetBite hero"
    >
      {/* Decorative subtle arcade corner sparkles */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#FFB020]/25 blur-xl" />
      <div className="pointer-events-none absolute -left-10 -bottom-10 h-36 w-36 rounded-full bg-[#78a71b]/25 blur-xl" />
      <HeroPointers />

      {/* Top arcade intro sticker bar */}
      <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="bba-sticker">
            <span className="inline-block h-2 w-2 rounded-full bg-[#78a71b] animate-pulse" />
            {dCopy.smartBadge}
          </span>
          {interactionCount > 0 && (
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-1 rounded-full bg-[#C084FC] text-[#111827] border-2 border-[#111827] px-2.5 py-0.5 text-[11px] font-heading font-black shadow-[2px_2px_0_#111827]"
            >
              <Trophy className="h-3 w-3" /> +{interactionCount * 10} XP
            </motion.span>
          )}
        </div>
        {onOpenIntro && (
          <motion.button
            whileHover={{ scale: 1.04, rotate: 1 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onOpenIntro}
            className="text-[11px] font-heading font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border-2 border-[#111827] bg-[#FFB020] text-[#111827] shadow-[2px_2px_0_#111827] cursor-pointer"
          >
            {dCopy.howItWorks}
          </motion.button>
        )}
      </motion.div>

      {/* Main 2-column Bento Hero body on desktop, punchy stack on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-[1.15fr_0.95fr] gap-6 items-center pt-1">
        <div className="flex flex-col gap-4">
          <motion.h1 variants={itemVariants} style={{ y: headlineY }}>
            {t("heroHeadline") || "Eat well on"}{" "}
            <motion.span
              style={{ rotate: badgeRotate }}
              whileHover={{ scale: 1.06, rotate: 2 }}
              className="inline-block origin-center cursor-default"
            >
              {t("heroHeadline2") || "any budget"}
            </motion.span>
          </motion.h1>

          <motion.p variants={itemVariants} className="bba-lead">
            {t("heroLead") ||
              "Smart meal plans and grocery lists based on real German supermarket prices. Save money, eat healthy, stress less."}
          </motion.p>

          {/* Interactive mini power-up pills */}
          <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-xl bg-[#F3F8E6] dark:bg-secondary text-[#111827] dark:text-foreground border-2 border-[#111827] dark:border-[#78a71b] px-2.5 py-1 text-xs font-heading font-extrabold shadow-[2px_2px_0_#111827]">
              🛒 10+ {t('stores')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-[#FF8FB5] text-[#111827] border-2 border-[#111827] px-2.5 py-1 text-xs font-heading font-extrabold shadow-[2px_2px_0_#111827]">
              🥗 {t('dietPreference')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-[#7DD3FC] text-[#111827] border-2 border-[#111827] px-2.5 py-1 text-xs font-heading font-extrabold shadow-[2px_2px_0_#111827]">
              ⚡ {t('planGroceryTitle')}
            </span>
          </motion.div>

          {/* Pointer directly above the Start planning button */}
          <motion.div
            className="bba-btn-pointer"
            aria-hidden="true"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: [0, 1, 1, 0], y: [-6, 2, 2, -6] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
          >
            <span className="bba-tap-bubble">
              <MoveDownRight className="bba-tap-arrow" />
              {t("tapHere") || "Tap here"}
            </span>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div variants={itemVariants} className="bba-acts sm:flex-row">
            <Link to="/budget#plan-form" className="bba-btn bba-b1 flex-1 px-5">
              <span className="bba-hero-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l2.4 5.1L20 8l-4 3.9.9 5.6L12 14.9 7.1 17.5 8 11.9 4 8l5.6-.9z"/></svg>
                {t("free") || "Free"}
              </span>
              {t("startPlanning") || "Start planning"}{" "}
              <svg viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link to="/community" className="bba-btn bba-b2 flex-1 px-5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9" cy="8" r="3.5" />
                <path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14.5c2.2.7 3.5 2.7 3.5 5.5" />
              </svg>
              {t("browseCommunity") || "Browse community"}
            </Link>
          </motion.div>
        </div>

        {/* Animated Story Walkthrough */}
        <motion.div variants={itemVariants} className="flex flex-col items-center justify-center pt-2 sm:pt-0">
          <HeroJourneyAnimation onInteract={handleInteract} />
        </motion.div>
      </div>
    </motion.div>
  );
}