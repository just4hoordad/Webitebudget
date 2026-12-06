import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp } from "lucide-react";
import BudgetForm from "@/components/BudgetForm";
import EditionPreview from '@/components/editions/EditionPreview';
import AdSlot from "@/components/ads/AdSlot";
import CreditBar from "@/components/monetization/CreditBar";
import LastResultButton from "@/components/LastResultButton";
import BudgetOutcomeVisual from "@/components/visuals/BudgetOutcomeVisual";
import { useLanguage } from "@/lib/LanguageContext";
import { modeText } from "@/lib/translations_modes";

export default function BudgetPlanner() {
  const { t, currentLanguage } = useLanguage();
  const m = modeText(currentLanguage?.code);
  const location = useLocation();
  const [showUpHint, setShowUpHint] = useState(false);

  // Arriving via "Start planning" (#plan-form): land on the planning section
  // (not the top of the page) and flash an upward arrow on the side so the
  // user knows the budget section is above.
  useEffect(() => {
    const hash = location.hash.replace(/^#/, "");
    if (hash !== "plan-form") return;
    let t1, t2;
    const run = () => {
      const el = document.getElementById("plan-meals");
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const stickyHeader = 56;
      const restY = Math.max(0, window.scrollY + rect.top - stickyHeader - 8);
      window.scrollTo(0, restY);
      // Only hint upward when there is actually content above to discover.
      if (restY > 80) {
        setShowUpHint(true);
        t1 = setTimeout(() => setShowUpHint(false), 4500);
      }
    };
    t2 = setTimeout(run, 120);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [location.pathname, location.hash]);

  return (
    <div data-screen="budget" className="space-y-5">
      <div className="bba-t bg-[#FF3E7F] text-white space-y-2">
        <span className="bba-sticker">Budget Mode</span>
        <h1 className="font-heading text-3xl sm:text-4xl font-black tracking-tight text-white">{m.budgetTitle}</h1>
        <p className="text-sm text-white/90 font-medium">{m.budgetDesc}</p>
        <CreditBar className="mt-3" />
      </div>
      <EditionPreview><BudgetOutcomeVisual /></EditionPreview>
      <LastResultButton kind="budget" className="w-full" />
      <div id="plan-form">
        <BudgetForm />
      </div>
      <AdSlot layout="fixed-height" style={{ minHeight: 90 }} />

      {/* Side hint: points up to reveal the budget section above */}
      <AnimatePresence>
        {showUpHint && (
          <motion.button
            type="button"
            aria-label={t("scrollUpHint") || "Scroll up for budget overview"}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.3 }}
            className="fixed left-2 top-1/2 -translate-y-1/2 z-40 pointer-events-auto md:left-4"
          >
            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
              className="flex flex-col items-center gap-1 bg-white dark:bg-card border-[2.5px] border-[#111827] dark:border-[#78a71b] shadow-[3px_3px_0_#111827] dark:shadow-[3px_3px_0_#000] rounded-full px-1.5 py-2"
            >
              <ChevronUp className="h-6 w-6 text-[#111827] dark:text-foreground" strokeWidth={2.8} />
            </motion.div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}