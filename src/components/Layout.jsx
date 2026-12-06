import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "@/lib/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import CookieBanner from "./CookieBanner";
import { ShoppingCart, Home, BookMarked, ArrowLeft, Download, Utensils, Info, Mail, Lock, MoreHorizontal, User, Users, LogIn, LogOut, Trash2, Wallet, Package, ChefHat, LayoutDashboard } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import ProBadge from "@/components/monetization/ProBadge";
import ProLockBadge from "@/components/monetization/ProLockBadge";
import SupportUsButton from "@/components/monetization/SupportUsButton";
import UpgradeBanner from "@/components/monetization/UpgradeBanner";
import { useMonetization } from "@/lib/MonetizationContext";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import Footer from "@/components/Footer";
import EditionNav from '@/components/editions/EditionNav';
import EditionDirectory from '@/components/editions/EditionDirectory';
import '@/components/editions/editions.css';
import '@/components/editions/pages.css';
import '@/components/editions/stations.css';
import '@/components/editions/groceries.css';
import '@/components/editions/editionSurfaces.css';
import HomePage from "../pages/Home";
import BudgetPlannerPage from "@/pages/BudgetPlanner";
import { modeText } from "@/lib/translations_modes";
import SavedMealPlansPage from "../pages/SavedMealPlans";
import MealPlanPage from "../pages/MealPlan";
import PlanBuilderPage from "@/pages/PlanBuilder";
import GenerationBadge from "@/components/GenerationBadge";
import DesignThemeSwitcher from "@/components/DesignThemeSwitcher";
import { useDesignTheme } from "@/lib/DesignThemeContext";
import { designThemeCopy } from "@/lib/themeCopy";
import { useState, useEffect } from "react";

function LogoMark({ className = "" }) {
  return (
    <div className={`h-9 w-9 rounded-xl bg-[#78a71b] border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] flex items-center justify-center ${className}`}>
      <ShoppingCart className="h-[18px] w-[18px] text-[#111827]" />
    </div>
  );
}

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, currentLanguage } = useLanguage();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { isPro, credits, openPricing, openDonation, clearProStatus } = useMonetization();
  const { isAuthenticated, user, logout, navigateToLogin } = useAuth();
  const { theme: designTheme } = useDesignTheme();
  const dCopy = designThemeCopy(designTheme, currentLanguage?.code);
  const showUpgrade = !isPro;

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setIsInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      setInstallPrompt(null);
      setIsInstalled(true);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm(t("deleteAccountConfirm") || "Are you sure you want to delete your account? This cannot be undone.")) return;
    clearProStatus();
    try {
      if (typeof base44.auth.deleteAccount === "function") {
        await base44.auth.deleteAccount();
      } else {
        alert(t("deleteAccountUnavailable") || "Account deletion is not available yet. Please contact support.");
      }
    } catch { /* ignore */ }
  };

  const PERSIST_PATHS = ["/", "/budget", "/saved-plans", "/meal-plan", "/plan-builder"];
  const budgetLabel = modeText(currentLanguage?.code).budgetTitle;
  const isPersistRoute = PERSIST_PATHS.includes(location.pathname);
  const isRoot = location.pathname === "/";
  const navItems = [
    { path: "/", label: t("home"), icon: Home, accent: "bg-[#78a71b]" },
    { path: "/budget", label: budgetLabel, icon: Wallet, accent: "bg-[#FF3E7F] text-white" },
    { path: "/plan-builder", label: t("planBuilderNav"), shortLabel: t("planBuilderShortNav") || "Plan Meals", icon: Utensils, accent: "bg-[#FFB020]" },
    { path: "/saved-plans", label: t("savedPlans"), icon: BookMarked, accent: "bg-[#7DD3FC]" },
  ];

  const secondaryNavItems = [
    { path: "/dashboard", label: t("dashboardNav") || "Dashboard", icon: LayoutDashboard, badgeBg: "bg-[#78a71b]" },
    { path: "/community", label: t("communityNav") || "Community", icon: Users, badgeBg: "bg-[#7DD3FC]", proOnly: true, promote: true },
    { path: "/recipes", label: t("recipesTitle") || "Recipes", icon: ChefHat, badgeBg: "bg-[#FF8FB5]" },
    { path: "/pantry", label: "Pantry", icon: Package, badgeBg: "bg-[#FFB020]" },
    { path: "/profile", label: t("profileNav") || "Profile", icon: User, badgeBg: "bg-[#C084FC]" },
    { path: "/about", label: t("aboutNav"), icon: Info, badgeBg: "bg-[#F3F8E6]" },
    { path: "/contact", label: t("contactNav"), icon: Mail, badgeBg: "bg-[#F3F8E6]" },
    { path: "/datenschutz", label: t("privacyNav"), icon: Lock, badgeBg: "bg-[#F3F8E6]" },
  ];

  const navLinkBase = "relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-heading font-extrabold transition-all select-none";

  return (
    <div className={designTheme === 'bento' ? 'min-h-screen bg-background flex' : 'edition-shell'} data-route={location.pathname.slice(1) || 'home'}>
      {designTheme !== 'bento' && <EditionNav theme={designTheme} items={navItems} onMenu={() => setMoreOpen(true)} />}
      {/* Sidebar — desktop only */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar border-r-[3px] border-[#111827] dark:border-[#78a71b] sticky top-0 h-screen shrink-0 z-50">
        {/* Logo */}
        <div className="px-5 h-16 flex items-center border-b-[3px] border-[#111827] dark:border-[#78a71b] bg-[#F3F8E6] dark:bg-card shrink-0">
          <Link to="/" className="flex items-center gap-2.5 select-none group">
            <LogoMark className="group-hover:-rotate-6 transition-transform" />
            <span className="font-heading font-black text-lg tracking-tight text-foreground">
              Budget<span className="bg-[#FF3E7F] text-white px-1.5 py-0.5 rounded-lg border-2 border-[#111827] shadow-[2px_2px_0_#111827] ml-0.5 inline-block -rotate-2">Bite</span>
            </span>
            {isPro && <ProBadge className="ml-1" />}
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3.5 py-4 space-y-1.5 overflow-y-auto scrollbar-hide">
          <p className="px-2 pb-1 text-[10px] font-heading font-black uppercase tracking-[0.14em] text-muted-foreground">
            {dCopy.primaryGroup}
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`${navLinkBase} ${
                  isActive
                    ? `${item.accent} text-[#111827] border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] -translate-y-0.5`
                    : "text-foreground/80 hover:text-foreground hover:bg-secondary/80 border-[2.5px] border-transparent"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="leading-snug line-clamp-2">{item.label}</span>
              </Link>
            );
          })}
          {!isAuthenticated && (
            <button
              onClick={navigateToLogin}
              className="mt-2 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full text-sm font-heading font-black bg-[#78a71b] text-[#111827] border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111827] transition-all select-none w-full"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span className="truncate">{t("signInNav")}</span>
            </button>
          )}
          <div className="pt-4 mt-4 border-t-2 border-dashed border-[#111827]/20 dark:border-[#78a71b]/30 space-y-1">
            <p className="px-2 pb-1 text-[10px] font-heading font-black uppercase tracking-[0.14em] text-muted-foreground">
              {dCopy.secondaryGroup}
            </p>
            {secondaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              const isLocked = item.proOnly && !isPro;
              const promoted = item.promote;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`${navLinkBase} ${
                    isActive
                      ? "bg-[#FFB020] text-[#111827] border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827]"
                      : isLocked
                      ? "bba-locked-arcade text-[#F3F8E6]/80 hover:text-white border-[2px] border-[#111827] dark:border-[#FFB020]/50 shadow-[2px_2px_0_#111827]"
                      : promoted
                      ? "text-[#111827] bg-[#7DD3FC]/25 hover:bg-[#7DD3FC]/40 border-[2.5px] border-[#111827] shadow-[2px_2px_0_#111827]"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/70 border-[2.5px] border-transparent"
                  }`}
                >
                  <span
                    className={`relative h-7 w-7 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                      isLocked && !isActive
                        ? "bg-[#111827] border-[#FFB020]/80 text-[#FFB020]"
                        : `${item.badgeBg} border-[#111827] text-[#111827]`
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {promoted && (
                      <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF3E7F] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF3E7F] border border-[#111827]" />
                      </span>
                    )}
                  </span>
                  <span className="truncate flex-1">{item.label}</span>
                  {promoted && !isLocked && (
                    <span className="text-[8px] font-heading font-black uppercase tracking-wider text-[#FF3E7F] bg-[#FF3E7F]/15 border border-[#FF3E7F]/40 rounded-full px-1.5 py-0.5 shrink-0">
                      Live
                    </span>
                  )}
                  {isLocked && <ProLockBadge size="xs" />}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t-[3px] border-[#111827] dark:border-[#78a71b] shrink-0 space-y-3 bg-[#F3F8E6]/60 dark:bg-card/60">
          {isAuthenticated && (
            <>
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-card border-2 border-[#111827] dark:border-[#78a71b] shadow-[2px_2px_0_#111827]">
                <div className="h-9 w-9 rounded-xl bg-[#78a71b] border-2 border-[#111827] flex items-center justify-center shrink-0">
                  <User className="h-4 w-4 text-[#111827]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-heading font-extrabold text-foreground truncate">{user?.full_name || user?.email || t("accountNav")}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                </div>
                <button onClick={logout} className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title={t("logoutNav")} aria-label={t("logoutNav")}>
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={handleDeleteAccount}
                className="flex items-center gap-1.5 px-3 py-1 text-[11px] text-muted-foreground/70 hover:text-destructive transition-colors w-full"
              >
                <Trash2 className="h-3 w-3" />
                {t("deleteAccount") || "Delete account"}
              </button>
            </>
          )}
          {showUpgrade && <UpgradeBanner onClick={openPricing} />}
          <SupportUsButton onClick={openDonation} />
          {installPrompt && !isInstalled && (
            <button
              onClick={handleInstall}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-primary transition-colors w-full"
            >
              <Download className="h-4 w-4" />
              {t("installApp")}
            </button>
          )}
          <DesignThemeSwitcher />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="flex-1 min-w-0">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header — mobile only */}
        <header
          className="md:hidden sticky top-0 z-50 bg-[#F3F8E6]/95 dark:bg-background/95 backdrop-blur-md border-b-[3px] border-[#111827]"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className={`h-14 flex items-center justify-between ${isRoot ? 'px-2 gap-1' : 'px-4'}`}>
            {isRoot ? (
              <Link to="/" className="flex items-center gap-1.5 select-none">
                <LogoMark className="h-8 w-8" />
                <span className="font-heading font-black text-lg tracking-tight text-foreground">
                  Budget<span className="bg-[#FF3E7F] text-white px-1.5 py-0.5 rounded-md border-2 border-[#111827] ml-0.5">Bite</span>
                </span>
                {isPro && <ProBadge className="ml-1" />}
              </Link>
            ) : (
              <button
                onClick={() => navigate("/")}
                className="flex items-center gap-1.5 text-xs font-extrabold text-[#111827] bg-white border-2 border-[#111827] shadow-[2px_2px_0_#111827] rounded-full px-3 py-1.5 select-none"
              >
                <ArrowLeft className="h-4 w-4" />
                {t("back")}
              </button>
            )}
            <div className="flex items-center gap-1.5">
              {!isAuthenticated && (
                <button
                  onClick={navigateToLogin}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold text-[#111827] bg-[#78a71b] border-2 border-[#111827] shadow-[2px_2px_0_#111827] shrink-0"
                  aria-label={t("signInNav")}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span className="text-[11px]">{t("signInNav")}</span>
                </button>
              )}
              <DesignThemeSwitcher variant="icon" />
              <ThemeToggle />
              <LanguageSwitcher />
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className={`flex-1 max-w-5xl w-full mx-auto px-4 py-6 pb-36 md:px-8 md:pb-8${isRoot ? ' guided-home-main' : ''}`}>
          {designTheme !== 'bento' && !isRoot && <EditionDirectory theme={designTheme} path={location.pathname}/>}
          {/* Always-mounted tab pages — hidden via CSS to preserve state */}
          <div style={{ display: location.pathname === "/" ? "block" : "none" }}>
            <HomePage />
          </div>
          <div style={{ display: location.pathname === "/budget" ? "block" : "none" }}>
            <BudgetPlannerPage />
          </div>
          <div style={{ display: location.pathname === "/saved-plans" ? "block" : "none" }}>
            <SavedMealPlansPage />
          </div>
          <div style={{ display: location.pathname === "/meal-plan" ? "block" : "none" }}>
            <MealPlanPage />
          </div>
          <div style={{ display: location.pathname === "/plan-builder" ? "block" : "none" }}>
            <PlanBuilderPage />
          </div>
          {/* Non-persistent routes (About, Contact, etc.) */}
          {!isPersistRoute && (
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.33, 1, 0.68, 1] }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          )}
          <Footer />
        </main>

        <GenerationBadge />
        <CookieBanner />

        {/* Floating Pill Dock — mobile only */}
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex justify-center px-3 pointer-events-none"
          style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 10px)" }}
        >
          <div className="pointer-events-auto flex items-center gap-1 w-full max-w-[390px] rounded-full bg-white dark:bg-card border-[3px] border-[#111827] dark:border-[#78a71b] shadow-[5px_5px_0_#111827] dark:shadow-[5px_5px_0_#000] p-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => { if (isActive) navigate(item.path, { replace: true }); }}
                  className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-full text-[9px] font-heading font-black uppercase tracking-tight transition-all select-none ${
                    isActive
                      ? "bg-[#78a71b] text-[#111827] border-2 border-[#111827] shadow-[2px_2px_0_#111827]"
                      : "text-[#111827]/75 dark:text-foreground/75 hover:text-[#111827] dark:hover:text-foreground"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate max-w-full text-center leading-none">{item.shortLabel || item.label}</span>
                </Link>
              );
            })}
            <button
              onClick={() => setMoreOpen(true)}
              className="flex items-center justify-center h-9 w-9 rounded-full bg-[#FF3E7F] text-white border-2 border-[#111827] shadow-[2px_2px_0_#111827] shrink-0 ml-0.5"
              title={t("more") || "More"}
              aria-label={t("more") || "More"}
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </nav>

        {/* More sheet — mobile only */}
        <AnimatePresence>
          {moreOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMoreOpen(false)}
                className="edition-menu-overlay md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 320 }}
                className="edition-menu md:hidden fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-card border-t-[3px] border-[#111827] dark:border-[#78a71b] p-5 shadow-[0_-6px_0_#111827]"
                style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 24px)" }}
              >
                <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#111827]/25 dark:bg-foreground/30" />
                {designTheme !== 'bento' && <div className="flex items-center justify-between mb-4"><ThemeToggle/><LanguageSwitcher/><button type="button" className="bba-chip px-3 py-2" onClick={() => setMoreOpen(false)}>{t('close') || 'Close'}</button></div>}
                {!isAuthenticated ? (
                  <button
                    onClick={() => { setMoreOpen(false); navigateToLogin(); }}
                    className="flex items-center justify-between gap-3 mb-3 px-4 py-3 rounded-2xl bg-[#78a71b] text-[#111827] font-heading font-black text-sm border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] w-full"
                  >
                    <span className="flex items-center gap-2.5">
                      <LogIn className="h-5 w-5" />
                      {t("signInNav")}
                    </span>
                    <ArrowLeft className="h-4 w-4 rotate-180" />
                  </button>
                ) : (
                  <>
                    <div className="flex items-center gap-3 mb-3 px-3.5 py-3 rounded-2xl bg-secondary border-2 border-[#111827] dark:border-[#78a71b] shadow-[2px_2px_0_#111827]">
                      <div className="h-10 w-10 rounded-xl bg-[#78a71b] border-2 border-[#111827] flex items-center justify-center shrink-0">
                        <User className="h-5 w-5 text-[#111827]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-heading font-extrabold text-foreground truncate">{user?.full_name || user?.email || t("accountNav")}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                      </div>
                      <button onClick={logout} className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors text-xs font-bold">
                        <LogOut className="h-4 w-4" />
                        {t("logoutNav")}
                      </button>
                    </div>
                    <button
                      onClick={handleDeleteAccount}
                      className="flex items-center gap-1.5 mb-3 px-3 py-2 rounded-xl text-xs text-muted-foreground/70 hover:text-destructive transition-colors w-full"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t("deleteAccount") || "Delete account"}
                    </button>
                  </>
                )}
                <div className="grid grid-cols-3 gap-2.5">
                  {secondaryNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    const isLocked = item.proOnly && !isPro;
                    const promoted = item.promote;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMoreOpen(false)}
                        className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-[2.5px] shadow-[3px_3px_0_#111827] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all ${
                          promoted ? "col-span-2 sm:col-span-1" : ""
                        } ${
                          isActive
                            ? "bg-[#78a71b] text-[#111827] border-[#111827]"
                            : isLocked
                            ? "bba-locked-arcade text-[#F3F8E6]/85 border-[#111827] dark:border-[#FFB020]/70"
                            : promoted
                            ? "bg-[#7DD3FC]/30 text-[#111827] border-[#111827]"
                            : "bg-card text-foreground border-[#111827] dark:border-[#78a71b]"
                        }`}
                      >
                        {isLocked && (
                          <ProLockBadge size="xs" className="absolute -top-2 -right-1.5" />
                        )}
                        {promoted && (
                          <span className="absolute top-1.5 left-2 flex items-center gap-1">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF3E7F] opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF3E7F] border border-[#111827]" />
                            </span>
                            <span className="text-[7px] font-heading font-black uppercase tracking-wider text-[#FF3E7F]">Live</span>
                          </span>
                        )}
                        <span
                          className={`h-9 w-9 rounded-xl border-2 flex items-center justify-center ${
                            isLocked && !isActive
                              ? "bg-[#111827] border-[#FFB020] text-[#FFB020]"
                              : `${item.badgeBg} border-[#111827] text-[#111827]`
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="text-[11px] font-heading font-extrabold text-center leading-tight">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
                <div className="mt-4 space-y-2">
                  <DesignThemeSwitcher />
                  {showUpgrade && <UpgradeBanner onClick={() => { setMoreOpen(false); openPricing(); }} variant="sheet" />}
                  <SupportUsButton onClick={() => { setMoreOpen(false); openDonation(); }} variant="sheet" />
                </div>
                {installPrompt && !isInstalled && (
                  <button
                    onClick={() => { handleInstall(); setMoreOpen(false); }}
                    className="mt-3 w-full flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm bb-shadow-glow"
                  >
                    <Download className="h-5 w-5" />
                    {t("installApp")}
                  </button>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}