import { Link } from "react-router-dom";
import { CookingPot, NotebookPen, ReceiptText, ShoppingCart, Store } from "lucide-react";
import { useDesignTheme } from "@/lib/DesignThemeContext";
import { useLanguage } from "@/lib/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  const { theme } = useDesignTheme();
  const alternate = theme !== 'bento';
  const Mark = { basket: ReceiptText, field: NotebookPen, prep: CookingPot, market: Store }[theme];
  return (
    <footer className={`mt-14 border-t-[3px] border-[#111827] dark:border-[#78a71b] pt-10 pb-4${alternate ? ' edition-end' : ''}`}>
      <div className="space-y-8">
        {alternate ? (
          <div className="edition-end-brand">
            <Link to="/" className="edition-brand"><Mark aria-hidden="true" />BudgetBite</Link>
            <p>{t('planSubtitle')}</p>
          </div>
        ) : <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#78a71b] border-[2.5px] border-[#111827] flex items-center justify-center shrink-0 shadow-[3px_3px_0_#111827]">
            <ShoppingCart className="h-[18px] w-[18px] text-[#111827]" />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-black text-lg text-foreground tracking-tight">
              Budget<span className="bg-[#FF3E7F] text-white px-1.5 py-0.5 rounded-lg border-2 border-[#111827] shadow-[2px_2px_0_#111827] ml-0.5 inline-block -rotate-2">Bite</span>
            </p>
            <p className="text-xs font-medium text-muted-foreground mt-1.5 leading-relaxed max-w-xs">{t("planSubtitle")}</p>
          </div>
        </div>}

        <div className="edition-end-links grid grid-cols-3 gap-4 text-xs">
          <div className="space-y-2.5">
            <p className="font-heading font-semibold text-foreground uppercase tracking-[0.14em] text-[11px]">
              {t("footerProduct") || "Product"}
            </p>
            <Link to="/plan-builder" className="block text-muted-foreground hover:text-primary transition-colors">{t("planBuilderNav")}</Link>
            <Link to="/saved-plans" className="block text-muted-foreground hover:text-primary transition-colors">{t("savedPlans")}</Link>
            <Link to="/nutrition" className="block text-muted-foreground hover:text-primary transition-colors">{t("nutritionNav") || "Nutrition"}</Link>
          </div>
          <div className="space-y-2.5">
            <p className="font-heading font-semibold text-foreground uppercase tracking-[0.14em] text-[11px]">
              {t("footerResources") || "Resources"}
            </p>
            <Link to="/about" className="block text-muted-foreground hover:text-primary transition-colors">{t("aboutNav")}</Link>
            <Link to="/contact" className="block text-muted-foreground hover:text-primary transition-colors">{t("contactNav")}</Link>
            <Link to="/repo-stats" className="block text-muted-foreground hover:text-primary transition-colors">{t("repoStatsNav") || "Repo Stats"}</Link>
          </div>
          <div className="space-y-2.5">
            <p className="font-heading font-semibold text-foreground uppercase tracking-[0.14em] text-[11px]">
              {t("footerLegal") || "Legal"}
            </p>
            <Link to="/datenschutz" className="block text-muted-foreground hover:text-primary transition-colors">{t("privacyNav")}</Link>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex items-center justify-between gap-4">
          <p className="text-[11px] text-muted-foreground">© {new Date().getFullYear()} BudgetBite</p>
          <p className="text-[11px] text-muted-foreground/70">Made with care for budget-conscious foodies</p>
        </div>
      </div>
    </footer>
  );
}