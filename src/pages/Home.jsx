import { useState } from "react";
import {useLocation} from 'react-router-dom';
import { useDesignTheme } from '@/lib/DesignThemeContext';
import EditionHome from '@/components/editions/EditionHome';
import { motion } from "framer-motion";
import PlanModeChooser from "@/components/PlanModeChooser";
import HeroSection from "@/components/HeroSection";
import ScrollIntro from "@/components/ScrollIntro";
import { useLanguage } from "@/lib/LanguageContext";

const INTRO_STORAGE_KEY = "bb_scroll_intro_seen_v1";

const BENTO_ARCADE_CSS = `
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes unspin{to{transform:rotate(-360deg)}}
@keyframes wob{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
.bba-pg{background:#F3F8E6;padding:18px 14px 26px;font-family:var(--font-body);color:#111827;display:flex;flex-direction:column;gap:16px;overflow:hidden;box-sizing:border-box;border-radius:28px;border:3px solid #111827;box-shadow:6px 6px 0 #111827}
@media(min-width:768px){.bba-pg{padding:24px 24px 30px;gap:20px}}
.bba-pg *,.bba-pg *::before,.bba-pg *::after{box-sizing:border-box}
a.bba-t,.bba-btn{cursor:pointer;text-decoration:none;color:inherit}
.bba-hero{background:#fff;display:flex;flex-direction:column;gap:14px;padding:20px 18px}
@media(min-width:768px){.bba-hero{padding:26px 26px}}
.bba-pg h1{margin:0;font-family:var(--font-heading);font-size:36px;line-height:1.02;font-weight:900;letter-spacing:-.03em;color:#111827}
@media(min-width:768px){.bba-pg h1{font-size:46px}}
.bba-pg h1 span{display:inline-block;background:#FF3E7F;color:#fff;border:3px solid #111827;border-radius:14px;padding:3px 12px;transform:rotate(-2deg);margin-top:6px;box-shadow:4px 4px 0 #111827}
.bba-lead{margin:0;font-size:15px;line-height:1.55;color:#1f2937;font-weight:500}
.bba-acts{display:flex;flex-direction:column;gap:10px}
.bba-btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border:3px solid #111827;border-radius:999px;font-family:var(--font-heading);font-weight:900;font-size:15px;box-shadow:4px 4px 0 #111827;transition:box-shadow .15s,transform .15s,background-color .15s;color:#111827}
.bba-btn:hover,.bba-btn:focus-visible{box-shadow:1.5px 1.5px 0 #111827;transform:translate(2.5px,2.5px)}
.bba-btn:active{box-shadow:0 0 0 #111827;transform:translate(4px,4px)}
.bba-b1{background:#78a71b}.bba-b2{background:#fff}
.bba-btn svg{width:18px;height:18px}
.bba-hero .bba-acts{gap:12px;padding-top:4px;align-items:stretch}
.bba-hero .bba-acts{align-items:center}
.bba-hero .bba-b1{position:relative;isolation:isolate;overflow:visible;justify-content:space-between;gap:16px;min-height:78px;padding:12px 14px 12px 26px;font-size:clamp(1.4rem,4.2vw,1.75rem);line-height:1.05;letter-spacing:-.035em;background:linear-gradient(110deg,hsl(80 90% 72%),hsl(80 80% 55%) 64%,hsl(80 76% 47%));box-shadow:0 6px 0 #111827,0 14px 28px -8px rgba(120,167,27,.6),inset 0 2px 0 rgba(255,255,255,.6),inset 0 -3px 0 rgba(17,24,39,.18)}
.bba-hero .bba-b1::after{content:'';position:absolute;inset:0;border-radius:999px;background:radial-gradient(circle at 18% 50%,rgba(255,255,255,.5),transparent 45%);pointer-events:none;z-index:0}
.bba-hero .bba-b1>span,.bba-hero .bba-b1>svg{position:relative;z-index:1}
.bba-hero .bba-b1 .bba-hero-badge{position:absolute;top:-9px;right:14px;z-index:2;display:inline-flex;align-items:center;gap:4px;padding:3px 9px;font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;background:#FF3E7F;color:#fff;border:2px solid #111827;border-radius:999px;box-shadow:2px 2px 0 #111827;transform:rotate(6deg)}
.bba-hero .bba-b1 .bba-hero-badge svg{width:11px;height:11px;padding:0;background:transparent;stroke:#fff}
.bba-hero .bba-b1::before{content:'';position:absolute;z-index:0;inset:0;border-radius:999px;background:linear-gradient(105deg,transparent 32%,rgba(255,255,255,.55) 48%,rgba(255,255,255,.75) 52%,transparent 66%);background-size:280% 100%;background-position:180% 0;pointer-events:none;animation:bbaShine 2.6s ease-in-out infinite}
.bba-hero .bba-b1 svg{flex:none;width:40px;height:40px;padding:10px;border-radius:50%;background:#111827;stroke:hsl(80 85% 72%);transition:transform .18s ease}
.bba-hero .bba-b1:focus-visible{outline:3px solid currentColor;outline-offset:5px}
.bba-hero .bba-b1:active{transform:translateY(4px);box-shadow:0 1px 0 #111827}
.bba-hero .bba-b2{align-self:center;flex:none;min-height:44px;max-width:100%;padding:4px 12px;border:0;box-shadow:none;background:transparent;color:hsl(var(--foreground));font-weight:700;font-size:.875rem}
.bba-hero .bba-b2:hover{text-decoration:underline;text-underline-offset:3px}
@media(hover:hover) and (prefers-reduced-motion:no-preference){.bba-hero .bba-b1:hover svg{transform:translateX(3px)}}
@keyframes bbaHeroPulse{0%,100%{box-shadow:0 6px 0 #111827,0 14px 28px -8px rgba(120,167,27,.55),0 0 0 0 rgba(120,167,27,.45),inset 0 2px 0 rgba(255,255,255,.6),inset 0 -3px 0 rgba(17,24,39,.18)}50%{box-shadow:0 6px 0 #111827,0 20px 42px -4px rgba(120,167,27,.85),0 0 0 8px rgba(120,167,27,.18),inset 0 2px 0 rgba(255,255,255,.75),inset 0 -3px 0 rgba(17,24,39,.18)}}
@keyframes bbaShine{0%{background-position:180% 0}55%,100%{background-position:-120% 0}}
@keyframes bbaHeroFloat{0%,100%{transform:translateY(0) rotate(-.4deg)}50%{transform:translateY(-4px) rotate(.4deg)}}
@media(prefers-reduced-motion:no-preference){.bba-hero .bba-b1{animation:bbaHeroPulse 2.4s ease-in-out infinite,bbaHeroFloat 3.6s ease-in-out infinite}}
.bba-hero .bba-b1:hover{animation-play-state:paused}
.bba-hero-pointers{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
.bba-spark{position:absolute;display:block}
.bba-spark-icon{color:#FFB020;filter:drop-shadow(1.5px 1.5px 0 #111827)}
.bba-pointer-icon{width:36px;height:36px;color:#FF3E7F;filter:drop-shadow(2px 2px 0 #111827)}
.bba-point-hand{position:absolute;z-index:2}
.bba-point-hand-l{bottom:24%;left:-6px}
.bba-point-arrow{position:absolute;bottom:20%;right:6px;z-index:2}
@media(max-width:480px){.bba-point-hand-l{bottom:22%}.bba-point-arrow{right:4px}.bba-pointer-icon{width:30px;height:30px}}
@media(prefers-reduced-motion:reduce){.bba-hero-pointers{display:none}}
.bba-btn-pointer{position:relative;display:flex;justify-content:center;align-items:center;margin-bottom:-6px;z-index:3;pointer-events:none}
.bba-tap-bubble{display:inline-flex;align-items:center;gap:6px;padding:5px 12px 5px 8px;font-family:var(--font-heading);font-weight:900;font-size:13px;letter-spacing:-.01em;color:#111827;background:#fff;border:2.5px solid #111827;border-radius:14px 14px 14px 4px;box-shadow:2px 2px 0 #111827;transform:rotate(-3deg)}
.bba-tap-arrow{width:18px;height:18px;color:#FF3E7F;flex:none;animation:bbaTapBob 1s ease-in-out infinite}
@keyframes bbaTapBob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
@media(prefers-reduced-motion:reduce){.bba-btn-pointer{display:none}}
.bba-f{display:flex;flex-direction:column;gap:12px;align-items:flex-start;height:100%}
.bba-ic{flex:none;width:48px;height:48px;border:3px solid #111827;border-radius:16px;display:flex;align-items:center;justify-content:center;background:#fff;box-shadow:3px 3px 0 #111827}
.bba-ic svg{width:24px;height:24px}
.bba-pg h3{margin:0 0 4px;font-family:var(--font-heading);font-size:20px;font-weight:900;letter-spacing:-.02em;line-height:1.15}
.bba-f p{margin:0;font-size:13.5px;line-height:1.45;font-weight:500}
.bba-fa{background:#78a71b}.bba-fb{background:#FF8FB5}.bba-fc{background:#7DD3FC}
.bba-h2{margin:0;font-family:var(--font-heading);display:inline-flex;align-self:flex-start;background:#111827;color:#F3F8E6;font-size:20px;font-weight:900;padding:7px 15px;border-radius:14px;transform:rotate(-1.5deg);line-height:1.15;box-shadow:3px 3px 0 #FF3E7F}
.bba-cart-t{display:flex;flex-direction:column;gap:12px;min-height:100%;padding:20px}
.bba-cr1{background:#FF3E7F;color:#fff}.bba-cr2{background:#78a71b;color:#111827}
.bba-cart-t img{width:86px;height:86px;object-fit:cover;border:3px solid #111827;border-radius:20px;background:#F3F8E6;transform:rotate(-4deg);box-shadow:3px 3px 0 #111827}
.bba-cart-t h3{font-size:22px;line-height:1.18}
.bba-cart-t p{margin:0;font-size:14px;line-height:1.5}
.bba-pro{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800}
.bba-pro svg{width:14px;height:14px;flex:none}
.bba-go{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;background:#111827;color:#fff;border-radius:999px;padding:11px 18px;font-family:var(--font-heading);font-weight:900;font-size:14px;border:3px solid #111827}
.bba-go svg{width:16px;height:16px}
.bba-dock{display:flex;flex-direction:column;gap:12px;background:#fff}
.dark .bba-pg{background:hsl(var(--card));color:hsl(var(--foreground));border-color:#78a71b;box-shadow:6px 6px 0 #000}
.dark .bba-hero,.dark .bba-dock{background:hsl(var(--background));color:hsl(var(--card-foreground));border-color:#78a71b;box-shadow:5px 5px 0 #000}
.dark .bba-pg h1{color:hsl(var(--foreground))}
.dark .bba-lead{color:hsl(var(--muted-foreground))}
.dark .bba-b2{background:hsl(var(--secondary));color:hsl(var(--foreground));border-color:#78a71b;box-shadow:3px 3px 0 #000}
.dark .bba-fa,.dark .bba-fb,.dark .bba-fc,.dark .bba-cr2{color:#111827}
.dark .bba-h2{background:#78a71b;color:#111827;box-shadow:3px 3px 0 #FF3E7F}
`;

export default function Home() {
  const { t } = useLanguage();
  const { theme } = useDesignTheme();
  const {pathname}=useLocation();
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return !localStorage.getItem(INTRO_STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const handleCompleteIntro = () => {
    try {
      localStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setShowIntro(false);
  };

  return (
    <>
      <style>{BENTO_ARCADE_CSS}</style>
      <ScrollIntro open={showIntro && pathname === '/'} onComplete={handleCompleteIntro} />
      {theme !== 'bento' ? <EditionHome theme={theme} onIntro={() => setShowIntro(true)} /> : <div className="bba-pg -mx-2 sm:mx-0">
        <HeroSection onOpenIntro={() => setShowIntro(true)} />

        {/* 3-Column Bento Feature Power-Ups */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ y: -4, rotate: -1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="bba-t bba-f bba-fa"
          >
            <div className="flex items-center justify-between w-full">
              <div className="bba-ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h12" />
                  <circle cx="16.5" cy="13.5" r="1.3" fill="#111827" />
                </svg>
              </div>
              <span className="text-[10px] font-heading font-black uppercase px-2.5 py-1 rounded-full bg-white border-2 border-[#111827] shadow-[2px_2px_0_#111827]">
                🏷️ {t('stores')}
              </span>
            </div>
            <div>
              <h3>{t("feature1Title") || "Real German prices"}</h3>
              <p>{t("feature1Desc") || "Compare prices across Aldi, Lidl, REWE, Edeka, Penny & Netto"}</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ y: -4, rotate: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.05 }}
            className="bba-t bba-f bba-fb"
          >
            <div className="flex items-center justify-between w-full">
              <div className="bba-ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 4C9 4 4 9 4 15a5 5 0 005 5c6 0 11-5 11-16zM4 20c3-6 6-9 11-12" />
                </svg>
              </div>
              <span className="text-[10px] font-heading font-black uppercase px-2.5 py-1 rounded-full bg-white border-2 border-[#111827] shadow-[2px_2px_0_#111827]">
                🥑 {t('nutritionNav')}
              </span>
            </div>
            <div>
              <h3>{t("feature2Title") || "Personalized diets"}</h3>
              <p>{t("feature2Desc") || "Meal plans tailored to your diet, budget, and preferences"}</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ y: -4, rotate: -1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.1 }}
            className="bba-t bba-f bba-fc"
          >
            <div className="flex items-center justify-between w-full">
              <div className="bba-ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6" />
                </svg>
              </div>
              <span className="text-[10px] font-heading font-black uppercase px-2.5 py-1 rounded-full bg-white border-2 border-[#111827] shadow-[2px_2px_0_#111827]">
                ✨ {t('pbViewList')}
              </span>
            </div>
            <div>
              <h3>{t("feature3Title") || "Smart shopping list"}</h3>
              <p>{t("feature3Desc") || "Weekly shopping lists with the best store for each item"}</p>
            </div>
          </motion.div>
        </div>

        <PlanModeChooser />
      </div>}
    </>
  );
}