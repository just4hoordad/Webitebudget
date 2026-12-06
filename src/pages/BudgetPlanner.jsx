import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import BudgetForm from "@/components/BudgetForm";
import EditionPreview from '@/components/editions/EditionPreview';
import AdSlot from "@/components/ads/AdSlot";
import CreditBar from "@/components/monetization/CreditBar";
import LastResultButton from "@/components/LastResultButton";
import BudgetOutcomeVisual from "@/components/visuals/BudgetOutcomeVisual";
import { useLanguage } from "@/lib/LanguageContext";
import { modeText } from "@/lib/translations_modes";

export default function BudgetPlanner() {
  const { currentLanguage } = useLanguage();
  const m = modeText(currentLanguage?.code);
  const location = useLocation();

  // Arriving via "Start planning" (#plan-form): land on the planning section,
  // then briefly peek upward so the user sees the budget section is above.
  useEffect(() => {
    if (location.hash !== "plan-form") return;
    let t1, t2, t3;
    const run = () => {
      const el = document.getElementById("plan-form");
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const stickyHeader = 56;
      const restY = Math.max(0, window.scrollY + rect.top - stickyHeader - 8);
      // Land directly on the planning section.
      window.scrollTo(0, restY);
      // Peek: reveal the budget section above, then settle back down.
      t1 = setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        t2 = setTimeout(() => {
          window.scrollTo({ top: restY, behavior: "smooth" });
        }, 620);
      }, 260);
    };
    t3 = setTimeout(run, 120);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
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
    </div>
  );
}