import { useRef, useState, useEffect } from "react";
import EditionIntro from '@/components/editions/EditionIntro';
import { introLocale } from '@/lib/introLocale';
import { useDesignTheme } from '@/lib/DesignThemeContext';
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import { Wallet, Sparkles, ShoppingBasket, ArrowRight, CheckCircle2, ChevronDown, X, Flame, Leaf } from "lucide-react";

const COPY = {
  en: {
    skip: "Skip intro",
    scrollHint: "Scroll to see how it works",
    step1Badge: "STEP 01 · YOUR BUDGET",
    step1Title: "New to Germany? Start with your food budget.",
    step1Desc: "Pick a supermarket near you and tell us what you want to spend. You don’t have to know the price of everything yet.",
    step2Badge: "STEP 02 · YOUR MEALS",
    step2Title: "What’s for dinner when it’s just you?",
    step2Desc: "Tell us what you like to eat and how many days you’re planning for. We’ll suggest meals so you don’t have to start from scratch each night.",
    step3Badge: "STEP 03 · SHOP & COOK",
    step3Title: "You don’t need to be a chef.",
    step3Desc: "Take your grocery list to the shop, with estimated prices beside each item. Back home, pick a meal and follow the recipe one step at a time.",
    readyBadge: "YOU'RE READY!",
    startBtn: "Start Planning Now",
    exploreBtn: "Enter BudgetBite",
    savedTag: "Avg. savings: €64/month",
  },
  de: {
    skip: "Intro überspringen",
    scrollHint: "Scrollen & entdecken, wie es funktioniert",
    step1Badge: "SCHRITT 01 · DEIN BUDGET",
    step1Title: "Neu in Deutschland? Fang mit deinem Budget an.",
    step1Desc: "Wähle einen Supermarkt in deiner Nähe und sag uns, wie viel du ausgeben möchtest. Du musst die Preise noch nicht auswendig kennen.",
    step2Badge: "SCHRITT 02 · DEINE MAHLZEITEN",
    step2Title: "Was koche ich heute für mich?",
    step2Desc: "Sag uns, was dir schmeckt und für wie viele Tage du planst. Wir schlagen dir Gerichte vor, damit du nicht jeden Abend neu überlegen musst.",
    step3Badge: "SCHRITT 03 · EINKAUFEN & KOCHEN",
    step3Title: "Du musst kein Küchenprofi sein.",
    step3Desc: "Auf deiner Einkaufsliste steht bei jeder Zutat ein geschätzter Preis. Such dir zu Hause ein Gericht aus und koche es mit dem Rezept Schritt für Schritt nach.",
    readyBadge: "STARTKLAR!",
    startBtn: "Jetzt Plan erstellen",
    exploreBtn: "Zur Startseite",
    savedTag: "Ø Ersparnis: 64 €/Monat",
  },
};

const STORES = [
  { name: "Aldi", bg: "#7DD3FC", deal: "-22%" },
  { name: "Lidl", bg: "#FFB020", deal: "-19%" },
  { name: "REWE", bg: "#FF8FB5", deal: "Flyer" },
  { name: "Edeka", bg: "#78a71b", deal: "Fresh" },
  { name: "Penny", bg: "#fff", deal: "-15%" },
  { name: "Netto", bg: "#F3F8E6", deal: "-17%" },
];

const SAMPLE_ITEMS = [
  { name: "Ja! Haferflocken 500g", store: "REWE", price: "€0.79", old: "€1.19" },
  { name: "Milbona Skyr Natur 500g", store: "Lidl", price: "€1.39", old: "€1.89" },
  { name: "Aldi Bio Freiland Eier 10er", store: "Aldi", price: "€2.69", old: "€3.29" },
];

export default function ScrollIntro({ open, onComplete }) {
  const { currentLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const {theme}=useDesignTheme();
  const scrollerRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);
  const c = COPY[currentLanguage.code] || introLocale(currentLanguage.code,t,false);

  // Native scroll listener instead of useScroll({ container }) — the latter
  // fails to track when the scroller mounts conditionally (we return null
  // until `open`), leaving the progress bar stuck empty.
  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, { stiffness: 120, damping: 24 });

  // Track which stage (0, 1, 2, 3) is active based on scroll progress
  useEffect(() => {
    if (!open) return;
    const el = scrollerRef.current;
    if (!el) return;
    const handleScroll = () => {
      const max = el.scrollHeight - el.clientHeight;
      const v = max > 0 ? el.scrollTop / max : 0;
      rawProgress.set(v);
      if (v < 0.22) setActiveStage(0);
      else if (v < 0.52) setActiveStage(1);
      else if (v < 0.82) setActiveStage(2);
      else setActiveStage(3);
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => el.removeEventListener("scroll", handleScroll);
  }, [open, rawProgress]);

  // Prevent body scroll while fullscreen intro is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const progressWidth = useTransform(smoothProgress, [0, 1], ["8%", "100%"]);
  const cardRotate = useTransform(smoothProgress, [0, 0.33, 0.66, 1], [-2, 2, -1.5, 0]);
  const floatY = useTransform(smoothProgress, [0, 0.5, 1], [0, -10, 0]);

  const scrollToStage = (idx) => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const targets = [0, 0.35, 0.68, 1];
    el.scrollTo({ top: maxScroll * targets[idx], behavior: "smooth" });
  };

  if (!open) return null;
  if(theme!=='bento')return <EditionIntro theme={theme} copy={c} onComplete={onComplete} onStart={()=>{onComplete();navigate('/budget')}}/>;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-[#F3F8E6] dark:bg-background text-[#111827] dark:text-foreground flex flex-col"
      >
        {/* Top sticky bar: progress + step pills + Skip button */}
        <div className="relative z-20 px-4 pt-3 pb-2.5 border-b-[3px] border-[#111827] dark:border-[#78a71b] bg-white/95 dark:bg-card/95 backdrop-blur-md">
          <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-[#78a71b] border-2 border-[#111827] shadow-[2px_2px_0_#111827] flex items-center justify-center font-heading font-black text-xs text-[#111827]">
                {activeStage + 1}/4
              </div>
              <div className="flex items-center gap-1">
                {[0, 1, 2, 3].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToStage(idx)}
                    aria-label={`Step ${idx + 1}`}
                    className={`h-2.5 rounded-full border border-[#111827] transition-all ${
                      activeStage === idx
                        ? "w-7 bg-[#FF3E7F]"
                        : idx < activeStage
                        ? "w-2.5 bg-[#78a71b]"
                        : "w-2.5 bg-[#F3F8E6]"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onComplete()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-heading font-extrabold bg-[#F3F8E6] text-[#111827] border-2 border-[#111827] shadow-[2px_2px_0_#111827] active:translate-x-[1px] active:translate-y-[1px]"
            >
              {c.skip}
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Continuous scroll progress bar */}
          <div className="max-w-lg mx-auto mt-2 h-2 rounded-full bg-[#F3F8E6] border-2 border-[#111827] overflow-hidden">
            <motion.div
              style={{ width: progressWidth }}
              className="h-full bg-gradient-to-r from-[#78a71b] via-[#FFB020] to-[#FF3E7F]"
            />
          </div>
        </div>

        {/* Scrollable narrative container */}
        <div
          ref={scrollerRef}
          className="flex-1 overflow-y-auto snap-y snap-mandatory scroll-smooth"
        >
          {/* SCENE 1: Step 1 — Budget & Supermarkets */}
          <section className="min-h-full snap-start flex flex-col justify-center px-4 py-8 max-w-lg mx-auto">
            <motion.div
              style={{ rotate: cardRotate, y: floatY }}
              initial={{ opacity: 0, y: 30, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="bba-t bg-white dark:bg-card space-y-4"
            >
              <span className="bba-sticker">{c.step1Badge}</span>
              <h2 className="font-heading text-3xl font-black tracking-tight leading-[1.05]">
                {c.step1Title}
              </h2>
              <p className="text-sm font-medium opacity-85 leading-relaxed">
                {c.step1Desc}
              </p>

              {/* Animated Interactive Budget Demo Tile */}
              <div className="rounded-2xl bg-[#78a71b] text-[#111827] border-[3px] border-[#111827] shadow-[4px_4px_0_#111827] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-heading font-black uppercase tracking-wider flex items-center gap-1.5">
                    <Wallet className="h-4 w-4" /> {t('yourBudget')}
                  </span>
                  <motion.span
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="font-heading text-2xl font-black bg-white px-3 py-0.5 rounded-full border-2 border-[#111827]"
                  >
                    {new Intl.NumberFormat(currentLanguage.code,{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(45)} / {new Intl.NumberFormat(currentLanguage.code,{style:'unit',unit:'week',unitDisplay:'short'}).format(1)}
                  </motion.span>
                </div>
                <div className="h-3 rounded-full bg-white border-2 border-[#111827] overflow-hidden p-0.5">
                  <motion.div
                    initial={{ width: "20%" }}
                    animate={{ width: ["30%", "72%", "55%"] }}
                    transition={{ duration: 3.5, repeat: Infinity, repeatType: "reverse" }}
                    className="h-full rounded-full bg-[#FF3E7F]"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {STORES.map((s, i) => (
                    <motion.div
                      key={s.name}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 + i * 0.07, type: "spring" }}
                      style={{ backgroundColor: s.bg }}
                      className="border-2 border-[#111827] rounded-xl px-2.5 py-1.5 flex items-center justify-between text-[#111827] shadow-[2px_2px_0_#111827]"
                    >
                      <span className="font-heading font-black text-xs">{s.name}</span>
                      <span className="text-[10px] font-bold bg-white/90 px-1 rounded border border-[#111827]">
                        {s.deal.startsWith('-') ? s.deal : '✓'}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollToStage(1)}
                className="w-full pt-2 flex flex-col items-center gap-1 text-xs font-heading font-extrabold opacity-80 hover:opacity-100"
              >
                <span>{c.scrollHint}</span>
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className="h-7 w-7 rounded-full bg-[#FFB020] text-[#111827] border-2 border-[#111827] flex items-center justify-center shadow-[2px_2px_0_#111827]"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.div>
              </button>
            </motion.div>
          </section>

          {/* SCENE 2: Step 2 — AI Meal Plan & Macros */}
          <section className="min-h-full snap-start flex flex-col justify-center px-4 py-8 max-w-lg mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="bba-t bg-[#FF8FB5] text-[#111827] space-y-4"
            >
              <span className="bba-sticker">{c.step2Badge}</span>
              <h2 className="font-heading text-3xl font-black tracking-tight leading-[1.05] text-[#111827]">
                {c.step2Title}
              </h2>
              <p className="text-sm font-medium text-[#111827]/90 leading-relaxed">
                {c.step2Desc}
              </p>

              {/* Animated Meal Day Cards */}
              <div className="space-y-2.5">
                {[
                  { slot: "Breakfast", dish: "Skyr Berry Bowl & Haferflocken", kcal: "480 kcal", p: "34g P", bg: "#fff" },
                  { slot: "Lunch", dish: "Mediterranean Chickpea Couscous", kcal: "640 kcal", p: "26g P", bg: "#F3F8E6" },
                  { slot: "Dinner", dish: "Crispy Salmon & Oven Potatoes", kcal: "720 kcal", p: "45g P", bg: "#78a71b" },
                ].map((m, idx) => (
                  <motion.div
                    key={m.slot}
                    initial={{ opacity: 0, x: idx % 2 === 0 ? -24 : 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ delay: idx * 0.1, type: "spring", stiffness: 280, damping: 22 }}
                    style={{ backgroundColor: m.bg }}
                    className="border-[2.5px] border-[#111827] rounded-2xl p-3 shadow-[3px_3px_0_#111827] flex items-center justify-between gap-2 text-[#111827]"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-heading font-black uppercase tracking-wider bg-[#111827] text-[#F3F8E6] px-2 py-0.5 rounded-md">
                        {t(m.slot.toLowerCase())}
                      </span>
                      <p className="font-heading font-black text-sm mt-1 truncate">{currentLanguage.code === 'en' ? m.dish : [t('Milk & Dairy'), 'Couscous', t('Fish')][idx]}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-xs font-heading font-black flex items-center gap-0.5 justify-end">
                        <Flame className="h-3.5 w-3.5 text-[#FF3E7F]" /> {m.kcal}
                      </span>
                      <span className="inline-block text-[10px] font-bold bg-white border border-[#111827] px-1.5 py-0.5 rounded-full mt-0.5">
                        💪 {m.p}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollToStage(2)}
                className="w-full pt-1 flex flex-col items-center gap-1 text-xs font-heading font-extrabold text-[#111827]"
              >
                <span>{c.scrollHint}</span>
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className="h-7 w-7 rounded-full bg-white text-[#111827] border-2 border-[#111827] flex items-center justify-center shadow-[2px_2px_0_#111827]"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.div>
              </button>
            </motion.div>
          </section>

          {/* SCENE 3: Step 3 — Smart Grocery List & Real Prices */}
          <section className="min-h-full snap-start flex flex-col justify-center px-4 py-8 max-w-lg mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="bba-t bg-[#7DD3FC] text-[#111827] space-y-4"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="bba-sticker">{c.step3Badge}</span>
                <span className="text-xs font-heading font-black bg-[#78a71b] text-[#111827] border-2 border-[#111827] px-2.5 py-1 rounded-full shadow-[2px_2px_0_#111827]">
                  {c.savedTag}
                </span>
              </div>

              <h2 className="font-heading text-3xl font-black tracking-tight leading-[1.05] text-[#111827]">
                {c.step3Title}
              </h2>
              <p className="text-sm font-medium text-[#111827]/90 leading-relaxed">
                {c.step3Desc}
              </p>

              {/* Animated Grocery Checklist */}
              <div className="rounded-2xl bg-white border-[3px] border-[#111827] shadow-[4px_4px_0_#111827] divide-y-2 divide-[#111827] overflow-hidden">
                {SAMPLE_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{ delay: idx * 0.12, type: "spring" }}
                    className="p-3 flex items-center justify-between gap-2 text-[#111827]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="h-5 w-5 text-[#111827] fill-[#78a71b] shrink-0" />
                      <div className="min-w-0">
                        <p className="font-heading font-bold text-xs sm:text-sm truncate">{item.name}</p>
                        <span className="inline-block text-[10px] font-black uppercase bg-[#FFB020] px-1.5 py-0.2 rounded border border-[#111827]">
                          {item.store}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] line-through opacity-50 mr-1.5">{item.old}</span>
                      <span className="font-heading font-black text-sm bg-[#78a71b] px-2 py-0.5 rounded-lg border-2 border-[#111827]">
                        {item.price}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollToStage(3)}
                className="w-full pt-1 flex flex-col items-center gap-1 text-xs font-heading font-extrabold text-[#111827]"
              >
                <span>{t('onboardingNext')} ↓</span>
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className="h-7 w-7 rounded-full bg-[#78a71b] text-[#111827] border-2 border-[#111827] flex items-center justify-center shadow-[2px_2px_0_#111827]"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.div>
              </button>
            </motion.div>
          </section>

          {/* SCENE 4: Final Call-to-Action Finale */}
          <section className="min-h-full snap-start flex flex-col justify-center px-4 py-8 max-w-lg mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ type: "spring", stiffness: 280, damping: 20 }}
              className="bba-t bg-[#FFB020] text-[#111827] space-y-5 text-center py-7"
            >
              <span className="bba-sticker mx-auto">
                <Sparkles className="h-3.5 w-3.5" /> {c.readyBadge}
              </span>

              <h2 className="font-heading text-3xl sm:text-4xl font-black tracking-tight leading-none text-[#111827]">
                {c.startBtn}
              </h2>

              <p className="text-sm font-bold text-[#111827]/85 max-w-xs mx-auto">
                {t('planSubtitle')}
              </p>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onComplete();
                    navigate("/budget");
                  }}
                  className="w-full min-h-[52px] rounded-full bg-[#78a71b] text-[#111827] border-[3px] border-[#111827] shadow-[4px_4px_0_#111827] font-heading font-black text-base flex items-center justify-center gap-2 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#111827] transition-all"
                >
                  <ShoppingBasket className="h-5 w-5" />
                  {c.startBtn}
                  <ArrowRight className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => onComplete()}
                  className="w-full min-h-[46px] rounded-full bg-white text-[#111827] border-[3px] border-[#111827] shadow-[3px_3px_0_#111827] font-heading font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-[#F3F8E6] transition-all"
                >
                  <Leaf className="h-4 w-4" />
                  {c.exploreBtn}
                </button>
              </div>
            </motion.div>
          </section>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}