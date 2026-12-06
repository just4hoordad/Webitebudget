import { useState, useEffect } from "react";
import EditionCollection from '@/components/editions/EditionCollection';
import EditionFilters from '@/components/editions/EditionFilters';
import { useLanguage } from "@/lib/LanguageContext";
import { useMonetization } from "@/lib/MonetizationContext";
import { Link, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Trash2, Calendar, Leaf, BarChart2, ShoppingBasket, ChevronDown, ChevronUp, CalendarPlus, Check, Loader2, LogIn, Link2, Unlink, FileSpreadsheet, Share2, CheckCircle2, Circle, ChefHat, Lock, Search, Users } from "lucide-react";
import PullToRefresh from "@/components/PullToRefresh";
import { useGoogleCalendarSync } from "@/hooks/useGoogleCalendarSync";
import SharePlanModal from "@/components/planbuilder/SharePlanModal";
import RecipeModal from "@/components/RecipeModal";

function RecipeBtn({ onClick }) {
  const { t } = useLanguage();
  const { isPro } = useMonetization();
  return (
    <button
      type="button"
      onClick={onClick}
      className={`mt-1.5 inline-flex items-center gap-1 text-[10px] font-heading font-extrabold px-2 py-0.5 rounded-full transition-all ${
        isPro
          ? "text-primary bg-primary/10 hover:bg-primary/20 border border-primary/30"
          : "bba-locked-arcade text-[#F3F8E6]/85 hover:text-white border border-[#111827] dark:border-[#FFB020]/60 shadow-[1.5px_1.5px_0_#FFB020]"
      }`}
      title={isPro ? t("recipe") : t("recipePro")}
    >
      <ChefHat className="h-3 w-3 shrink-0" />
      <span>{t("recipe")}</span>
      {!isPro && (
        <span className="inline-flex items-center gap-0.5 bg-[#FFB020] text-[#111827] rounded-full px-1.5 py-0.5 text-[8px] font-heading font-black leading-none">
          <Lock className="h-2 w-2 stroke-[3]" /> PRO
        </span>
      )}
    </button>
  );
}

export default function SavedMealPlans() {
  const { t } = useLanguage();
  const { isPro, openPricing } = useMonetization();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dietFilter, setDietFilter] = useState("");
  const [expandedGrocery, setExpandedGrocery] = useState({});
  const [expandedDay, setExpandedDay] = useState({}); // `${planId}:${dayKey}` -> bool
  const [expandedCat, setExpandedCat] = useState({}); // `${planId}:${catName}` -> bool
  const [sharePlan, setSharePlan] = useState(null);
  const [recipeTarget, setRecipeTarget] = useState(null);

  const toggleDay = (planId, dayKey) =>
    setExpandedDay((prev) => ({ ...prev, [`${planId}:${dayKey}`]: !prev[`${planId}:${dayKey}`] }));

  const toggleCat = (planId, catName) =>
    setExpandedCat((prev) => ({ ...prev, [`${planId}:${catName}`]: !prev[`${planId}:${catName}`] }));
  const [boughtItems, setBoughtItems] = useState(() => {
    try {
      const raw = localStorage.getItem("bb_bought_saved");
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch { return new Set(); }
  });
  const toggleBought = (key) => {
    setBoughtItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      try { localStorage.setItem("bb_bought_saved", JSON.stringify([...next])); } catch { /* ignore */ }
      return next;
    });
  };
  const location = useLocation();
  const cal = useGoogleCalendarSync();

  useEffect(() => {
    if (location.pathname === "/saved-plans") loadPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, search, dietFilter]);

  const loadPlans = async () => {
    try {
      const query = {};
      if (search.trim()) query.name = { $regex: search.trim(), $options: "i" };
      if (dietFilter) query.diet = dietFilter;
      const page = await base44.entities.MealPlan.filter(query, { sort: "-created_date", limit: 100 });
      setPlans(page.items || []);
    } catch (error) {
      console.error("Error loading plans:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCommunityPublish = async (plan) => {
    const nextVal = !plan.communityPublic;
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, communityPublic: nextVal } : p)));
    await base44.entities.MealPlan.update(plan.id, { communityPublic: nextVal });
  };

  const deletePlan = async (id) => {
    if (!confirm(t("deletePlanConfirm"))) return;
    setPlans(prev => prev.filter(p => p.id !== id));
    await base44.entities.MealPlan.delete(id);
  };

  const deleteAllPlans = async () => {
    if (!confirm(t("deleteAllPlansConfirm"))) return;
    for (const plan of plans) {
      await base44.entities.MealPlan.delete(plan.id).catch(() => {});
    }
    setPlans([]);
  };

  // Normalizes the many stored meal shapes into a plain meal name string.
  const mealName = (val) => {
    if (!val) return "";
    if (Array.isArray(val)) return val.map((x) => (x && typeof x === "object" ? x.name : x)).filter((n) => n && String(n).trim()).join(", ");
    return String(val).trim();
  };

  const handleRecipe = (plan, dayIdx, mealType, mealNameStr, weekIdx = 0) => {
    if (!isPro) { openPricing?.(); return; }
    if (!mealNameStr) return;
    const key = `${weekIdx}:${dayIdx}:${mealType}`;
    const cached = plan.recipes?.[key];
    setRecipeTarget({
      planId: plan.id,
      plan,
      dayIdx,
      mealType,
      weekIdx,
      key,
      meal: { name: mealNameStr, mealType, ingredients: [] },
      initialRecipe: cached && cached.mealName === mealNameStr ? cached : null,
    });
  };

  const cacheRecipe = async (entry) => {
    if (!recipeTarget) return;
    const plan = recipeTarget.plan;
    if (!plan) return;
    const next = { ...(plan.recipes || {}), [recipeTarget.key]: entry };
    setPlans(prev => prev.map(p => p.id === plan.id ? { ...p, recipes: next } : p));
    try { await base44.entities.MealPlan.update(plan.id, { recipes: next }); } catch { /* offline cache ok */ }
  };

  const exportToSheets = (plan) => {
    const rows = [["Category", "Item", "Quantity", "Price (EUR)", "Store", "Calories Info"]];
    let total = 0;
    plan.groceryList?.categories?.forEach((cat) => {
      cat.items?.forEach((item) => {
        rows.push([cat.name, item.name, item.quantity, (item.price || 0).toFixed(2), item.store || "", item.calories_info || ""]);
        total += item.price || 0;
      });
    });
    rows.push(["", "", "", "", "", ""]);
    rows.push(["", "TOTAL", "", total.toFixed(2), "", ""]);
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(plan.name || "meal-plan").replace(/[^a-z0-9]+/gi, "_")}_grocery.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PullToRefresh onRefresh={loadPlans}>
      <div data-screen="saved" className="max-w-3xl mx-auto space-y-6">
        <div className="bba-t bg-[#FFB020] text-[#111827] flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="bba-sticker">Saved Library</span>
            <h1 className="font-heading text-3xl font-black tracking-tight text-[#111827]">{t("savedMealPlans")}</h1>
            <p className="text-sm font-medium text-[#111827]/85">{t("viewManage")}</p>
          </div>
          {plans.length > 0 && (
            <Button
              onClick={deleteAllPlans}
              variant="destructive"
              size="sm"
              className="gap-1.5 shrink-0"
            >
              <Trash2 className="h-4 w-4" />
              {t("deleteAllPlans")}
            </Button>
          )}
        </div>

        {/* Search + Filter */}
        <EditionFilters className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchPlans") || "Search plans…"}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-card border-2 border-[#111827] dark:border-[#78a71b] shadow-[2.5px_2.5px_0_#111827] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#78a71b]"
            />
          </div>
          <select
            value={dietFilter}
            onChange={(e) => setDietFilter(e.target.value)}
            className="sm:w-48 px-3.5 py-2.5 rounded-2xl bg-card border-2 border-[#111827] dark:border-[#78a71b] shadow-[2.5px_2.5px_0_#111827] text-sm font-heading font-bold focus:outline-none focus:ring-2 focus:ring-[#78a71b]"
          >
            <option value="">{t("allDiets") || "All diets"}</option>
            <option value="balanced">{t("balanced") || "Balanced"}</option>
            <option value="vegetarian">{t("vegetarian") || "Vegetarian"}</option>
            <option value="vegan">{t("vegan") || "Vegan"}</option>
            <option value="high-protein">{t("highProtein") || "High-protein"}</option>
            <option value="pescatarian">{t("pescatarian") || "Pescatarian"}</option>
            <option value="gluten-free">{t("glutenFree") || "Gluten-free"}</option>
            <option value="halal">{t("halal") || "Halal"}</option>
            <option value="frozen">{t("frozenFoods") || "Frozen"}</option>
          </select>
        </EditionFilters>

        {/* Google Calendar sync */}
        <div className="bba-t bg-[#F3F8E6] dark:bg-card text-[#111827] dark:text-foreground flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-2xl bg-[#7DD3FC] border-2 border-[#111827] shadow-[2px_2px_0_#111827] flex items-center justify-center shrink-0 text-[#111827]">
              <CalendarPlus className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-black text-sm">{t("calendarSync") || "Google Calendar sync"}</p>
              <p className="text-xs font-medium text-[#111827]/75 dark:text-muted-foreground truncate">
                {cal.status === "loading" ? (t("loading") || "Loading…") :
                 cal.status === "unauthenticated" ? (t("calLoginNeeded") || "Log in to sync your meal plan to your calendar") :
                 cal.status === "connected" ? (t("calConnected") || "Connected — sync a plan to see what you're cooking each day") :
                 (t("calNotConnected") || "Connect Google Calendar to sync your plans")}
              </p>
              {cal.error && <p className="text-xs text-destructive truncate mt-0.5">{cal.error}</p>}
            </div>
          </div>
          <div className="shrink-0">
            {cal.status === "loading" ? null :
             cal.status === "unauthenticated" ? (
               <Button size="sm" variant="outline" onClick={cal.login}><LogIn className="h-4 w-4" />{t("login") || "Log in"}</Button>
             ) : cal.status === "connected" ? (
               <Button size="sm" variant="outline" onClick={cal.disconnect}><Unlink className="h-4 w-4" />{t("disconnect") || "Disconnect"}</Button>
             ) : (
               <Button size="sm" onClick={cal.connect}><Link2 className="h-4 w-4" />{t("connectCalendar") || "Connect"}</Button>
             )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 font-heading font-bold text-muted-foreground">{t("loading")}</div>
        ) : plans.length === 0 ? (
          <div className="bba-t bg-card p-8 text-center space-y-4">
            <p className="font-semibold text-muted-foreground">{t("noPlans")}</p>
            <Link to="/">
              <Button>{t("createFirst")}</Button>
            </Link>
          </div>
        ) : (
          <EditionCollection labels={plans.map(p=>p.name)} heading={t('savedMealPlans')} className="grid grid-cols-1 gap-4 min-w-0">
            {plans.map((plan) => (
              <div key={plan.id} className="bba-t bg-card p-5 space-y-3 min-w-0 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-heading font-semibold text-foreground break-words">{plan.name}</h3>
                    <div className="flex gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <Leaf className="h-4 w-4" />
                        {plan.diet}
                      </span>
                      {plan.budget != null && <span>€{plan.budget?.toFixed(2)}{t("budgetPerMonth")}</span>}
                      {plan.calories != null && <span>{plan.calories} kcal/day</span>}
                      {plan.days != null && <span>{plan.days} {t("days")}</span>}
                      {plan.people != null && <span>{plan.people} {t("personS")}</span>}
                      {plan.macros && (
                        <span className="flex items-center gap-1.5">
                          <span>🥩 {plan.macros.protein}%</span>
                          <span>🍞 {plan.macros.carbs}%</span>
                          <span>🥑 {plan.macros.fats}%</span>
                        </span>
                      )}
                    </div>
                    {plan.stores && (
                      <p className="text-xs text-muted-foreground mt-2">
                        <strong>{t("stores")}:</strong> {plan.stores}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(plan.created_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => toggleCommunityPublish(plan)}
                      className={`flex items-center gap-1 text-xs font-heading font-extrabold px-2.5 py-1 rounded-full border-[1.5px] border-[#111827] shadow-[1.5px_1.5px_0_#111827] transition-all ${
                        plan.communityPublic
                          ? "bg-[#78a71b] text-[#111827]"
                          : "bg-[#7DD3FC] text-[#111827] hover:translate-x-[1px] hover:translate-y-[1px]"
                      }`}
                      title={plan.communityPublic ? "Published to Community (click to hide)" : "Publish to Community (requires public profile)"}
                    >
                      <Users className="h-3.5 w-3.5" />
                      {plan.communityPublic ? (t("communityPublished") || "In Community") : (t("publishCommunity") || "Community")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSharePlan(plan)}
                      className="flex items-center gap-1 text-xs font-heading font-extrabold text-[#111827] bg-[#FFB020] border-[1.5px] border-[#111827] shadow-[1.5px_1.5px_0_#111827] px-2.5 py-1 rounded-full hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
                      title={t("sharePlan") || "Share plan"}
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {t("share") || "Share"}
                    </button>
                    <button
                      type="button"
                      onClick={() => exportToSheets(plan)}
                      className="flex items-center gap-1 text-xs font-heading font-extrabold text-[#111827] bg-white border-[1.5px] border-[#111827] shadow-[1.5px_1.5px_0_#111827] px-2.5 py-1 rounded-full hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
                      title={t("exportToSheets") || "Export to Google Sheets"}
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      {t("export") || "Export"}
                    </button>
                    {plan.budget != null && (
                      <Link to={`/nutrition?budget=${plan.budget}&stores=${encodeURIComponent(plan.stores || "")}&diet=${plan.diet}&people=${plan.people}&calories=${plan.calories}`}>
                        <button type="button" className="flex items-center gap-1 text-xs font-heading font-extrabold text-[#111827] bg-[#FF8FB5] border-[1.5px] border-[#111827] shadow-[1.5px_1.5px_0_#111827] px-2.5 py-1 rounded-full hover:translate-x-[1px] hover:translate-y-[1px] transition-all" title={t("viewNutrition")}>
                          <BarChart2 className="h-3.5 w-3.5" />
                          {t("nutrition")}
                        </button>
                      </Link>
                    )}
                    {cal.status === "connected" && (
                      <button
                        type="button"
                        onClick={() => { cal.sync(plan.id).catch(() => {}); }}
                        disabled={cal.syncingId === plan.id}
                        className="flex items-center gap-1 text-xs font-heading font-extrabold text-[#111827] bg-[#C084FC] border-[1.5px] border-[#111827] shadow-[1.5px_1.5px_0_#111827] px-2.5 py-1 rounded-full disabled:opacity-50"
                        title={t("syncToCalendar") || "Sync to Google Calendar"}
                      >
                        {cal.syncingId === plan.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> :
                         cal.syncedIds.has(plan.id) ? <Check className="h-3.5 w-3.5" /> :
                         <CalendarPlus className="h-3.5 w-3.5" />}
                        {cal.syncingId === plan.id ? (t("syncing") || "Syncing…") :
                         cal.syncedIds.has(plan.id) ? (t("synced") || "Synced") :
                         (t("syncToCalendar") || "Sync")}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deletePlan(plan.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1.5"
                      title={t("deletePlan")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {/* Grocery List */}
                {plan.groceryList?.categories && (
                  <div className="border-2 border-[#111827] dark:border-[#78a71b] rounded-2xl overflow-hidden shadow-[2.5px_2.5px_0_#111827]">
                    <button
                      type="button"
                      onClick={() => setExpandedGrocery(prev => ({ ...prev, [plan.id]: !prev[plan.id] }))}
                      className="w-full flex items-center justify-between bg-[#F3F8E6] dark:bg-secondary px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <ShoppingBasket className="h-4 w-4 text-[#111827] dark:text-primary" />
                        <span className="font-heading font-black text-sm text-[#111827] dark:text-foreground">{t("yourGroceryList")}</span>
                        <span className="text-xs font-heading font-bold text-[#111827]/75 dark:text-muted-foreground">· €{plan.groceryList.total_estimated_cost?.toFixed(2)}</span>
                      </div>
                      {expandedGrocery[plan.id] ? <ChevronUp className="h-4 w-4 text-foreground" /> : <ChevronDown className="h-4 w-4 text-foreground" />}
                    </button>
                    {expandedGrocery[plan.id] && (
                      <div className="divide-y divide-border">
                        {plan.groceryList.categories.map((cat) => {
                          const catOpen = !!expandedCat[`${plan.id}:${cat.name}`];
                          const itemCount = (cat.items?.length || 0);
                          const catTotal = (cat.items || []).reduce((s, it) => s + (it.price || 0), 0);
                          return (
                            <div key={cat.name}>
                              <button
                                onClick={() => toggleCat(plan.id, cat.name)}
                                className="w-full flex items-center justify-between gap-2 bg-muted px-4 py-2 hover:bg-muted/70 transition-colors text-left"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground truncate">{cat.name}</span>
                                  <span className="text-[11px] text-muted-foreground/70 shrink-0">· {itemCount} {t("items") || "items"} · €{catTotal.toFixed(2)}</span>
                                </div>
                                {catOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground shrink-0" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                              </button>
                              {catOpen && cat.items?.map((item, i) => {
                                const bKey = `${plan.id}::${cat.name}::${item.name}`;
                                const bought = boughtItems.has(bKey);
                                return (
                                  <div key={i} className="flex items-center justify-between px-4 py-2 text-sm">
                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                      <button onClick={() => toggleBought(bKey)} className="shrink-0" title={t("markBought")} aria-label={t("markBought")}>
                                        {bought ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <Circle className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />}
                                      </button>
                                      <div className="min-w-0">
                                        <p className={`font-medium ${bought ? "text-muted-foreground line-through opacity-60" : "text-foreground"}`}>{item.name}</p>
                                        <p className="text-xs text-muted-foreground">{item.quantity} · {item.store}</p>
                                      </div>
                                    </div>
                                    <p className={`font-semibold ${bought ? "text-muted-foreground/50 line-through" : "text-foreground"}`}>€{item.price?.toFixed(2)}</p>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {Array.isArray(plan.plan) ? (
                  <div className="bg-card border-2 border-[#111827] dark:border-[#78a71b] rounded-2xl overflow-hidden shadow-[2.5px_2.5px_0_#111827]">
                    <div className="bg-[#78a71b] border-b-2 border-[#111827] px-5 py-3">
                      <h3 className="font-heading font-black text-[#111827]">{plan.plan.length}-{t("days")}</h3>
                    </div>
                    <div className="divide-y divide-border">
                      {plan.plan.map((day, idx) => {
                        const dayKey = `a:${idx}`;
                        const dayPrep = plan.prep?.days?.[idx];
                        const isOpen = !!expandedDay[`${plan.id}:${dayKey}`];
                        const summary = ["breakfast", "lunch", "dinner"]
                          .map((type) => mealName(day[type]))
                          .filter(Boolean)
                          .join(" · ");
                        const cell = (type, val) => {
                          const name = mealName(val);
                          return (
                            <div>
                              <span className="block text-[10px] uppercase text-muted-foreground mb-0.5">{t(type)}</span>
                              <span className="text-foreground">{name || "—"}</span>
                              {dayPrep?.[type]?.portion && (
                                <span className="block text-[10px] text-primary mt-0.5">🍽 {dayPrep[type].portion}</span>
                              )}
                              {name && (
                                <RecipeBtn onClick={() => handleRecipe(plan, idx, type, name)} />
                              )}
                            </div>
                          );
                        };
                        return (
                          <div key={idx}>
                            <button
                              onClick={() => toggleDay(plan.id, dayKey)}
                              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-muted/40 transition-colors text-left"
                            >
                              <div className="min-w-0 flex-1">
                                <span className="font-semibold text-foreground text-xs">{t("day") || "Day"} {idx + 1}</span>
                                {summary && <p className="text-[11px] text-muted-foreground truncate mt-0.5">{summary}</p>}
                              </div>
                              {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                            </button>
                            {isOpen && (
                              <div className="px-4 pb-3 pt-1 text-sm">
                                <div className="grid grid-cols-3 gap-2 text-xs">
                                  {cell("breakfast", day.breakfast)}
                                  {cell("lunch", day.lunch)}
                                  {cell("dinner", day.dinner)}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : plan.plan?.weeks && plan.plan.weeks.map((week, weekIdx) => (
                  <div key={weekIdx} className="bg-card border-2 border-[#111827] dark:border-[#78a71b] rounded-2xl overflow-hidden shadow-[2.5px_2.5px_0_#111827]">
                    <div className="bg-[#78a71b] border-b-2 border-[#111827] px-5 py-3">
                      <h3 className="font-heading font-black text-[#111827]">
                        {plan.plan.weeks.length > 1 ? `Week ${week.week}` : t("sevenDayPlan")}
                      </h3>
                    </div>
                    <div className="divide-y divide-border">
                      {week.days?.map((day, idx) => {
                        const dayKey = `w:${weekIdx}:${idx}`;
                        const isOpen = !!expandedDay[`${plan.id}:${dayKey}`];
                        const summary = ["breakfast", "lunch", "dinner"]
                          .map((type) => mealName(day[type]))
                          .filter(Boolean)
                          .join(" · ");
                        return (
                          <div key={idx}>
                            <button
                              onClick={() => toggleDay(plan.id, dayKey)}
                              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-muted/40 transition-colors text-left"
                            >
                              <div className="min-w-0 flex-1">
                                <span className="font-semibold text-foreground text-xs">{day.day}</span>
                                {summary && <p className="text-[11px] text-muted-foreground truncate mt-0.5">{summary}</p>}
                              </div>
                              {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                            </button>
                            {isOpen && (
                              <div className="px-4 pb-3 pt-1 grid grid-cols-4 gap-3 text-sm items-start">
                                <div className="text-muted-foreground col-span-4 sm:col-span-1">
                                  <span className="font-medium text-foreground block text-xs mb-0.5">{t("breakfast")} {day.breakfast_calories && <span className="text-primary">({day.breakfast_calories} kcal)</span>}</span>
                                  <span>{day.breakfast}</span>
                                  {Array.isArray(day.breakfast_ingredients) && day.breakfast_ingredients.length > 0 && <ul className="text-xs text-primary/70 mt-1 italic list-disc ml-4">{day.breakfast_ingredients.map((ing, i) => <li key={i}>{ing.name} - {ing.quantity}</li>)}</ul>}
                                  {mealName(day.breakfast) && <RecipeBtn onClick={() => handleRecipe(plan, idx, "breakfast", mealName(day.breakfast), weekIdx)} />}
                                </div>
                                <div className="text-muted-foreground col-span-4 sm:col-span-1">
                                  <span className="font-medium text-foreground block text-xs mb-0.5">{t("lunch")} {day.lunch_calories && <span className="text-primary">({day.lunch_calories} kcal)</span>}</span>
                                  <span>{day.lunch}</span>
                                  {Array.isArray(day.lunch_ingredients) && day.lunch_ingredients.length > 0 && <ul className="text-xs text-primary/70 mt-1 italic list-disc ml-4">{day.lunch_ingredients.map((ing, i) => <li key={i}>{ing.name} - {ing.quantity}</li>)}</ul>}
                                  {mealName(day.lunch) && <RecipeBtn onClick={() => handleRecipe(plan, idx, "lunch", mealName(day.lunch), weekIdx)} />}
                                </div>
                                <div className="text-muted-foreground col-span-4 sm:col-span-1">
                                  <span className="font-medium text-foreground block text-xs mb-0.5">{t("dinner")} {day.dinner_calories && <span className="text-primary">({day.dinner_calories} kcal)</span>}</span>
                                  <span>{day.dinner}</span>
                                  {Array.isArray(day.dinner_ingredients) && day.dinner_ingredients.length > 0 && <ul className="text-xs text-primary/70 mt-1 italic list-disc ml-4">{day.dinner_ingredients.map((ing, i) => <li key={i}>{ing.name} - {ing.quantity}</li>)}</ul>}
                                  {mealName(day.dinner) && <RecipeBtn onClick={() => handleRecipe(plan, idx, "dinner", mealName(day.dinner), weekIdx)} />}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </EditionCollection>
        )}
      </div>
      <SharePlanModal plan={sharePlan} open={!!sharePlan} onClose={() => setSharePlan(null)} />
      {recipeTarget && (
        <RecipeModal
          meal={recipeTarget.meal}
          diet={recipeTarget.plan.diet || "balanced"}
          people={recipeTarget.plan.people || 1}
          initialRecipe={recipeTarget.initialRecipe}
          onCache={cacheRecipe}
          onClose={() => setRecipeTarget(null)}
        />
      )}
    </PullToRefresh>
  );
}