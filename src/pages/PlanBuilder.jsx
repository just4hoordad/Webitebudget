import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import PlanSetup from "@/components/planbuilder/PlanSetup";
import PlanGrid from "@/components/planbuilder/PlanGrid";
import PlanGroceryResult from "@/components/planbuilder/PlanGroceryResult";
import GeneratingLoader from "@/components/GeneratingLoader";
import CreditBar from "@/components/monetization/CreditBar";
import SharePlanModal from "@/components/planbuilder/SharePlanModal";
import PlanConfirm from "@/components/planbuilder/PlanConfirm";
import { MEAL_LIBRARY, FALLBACK_MEALS } from "@/lib/mealLibrary";
import { toDishes, filledDishes } from "@/lib/planDishes";
import { savePriceObservations, fetchKnownPrices, dropUnselectedStores } from "@/lib/generateGroceries";
import { sanitizeGroceryCalories } from "@/lib/calorieSanity";
import { verifyPrices } from "@/lib/verifyPrices";
import { invokeAI } from "@/lib/aiClient";
import { Button } from "@/components/ui/button";
import { useMonetization } from "@/lib/MonetizationContext";
import { groceryDaysForUser, isGroceryCapped } from "@/lib/freeTier";
import FreeGroceryCapNotice from "@/components/FreeGroceryCapNotice";
import PlanBuilderIntro from "@/components/PlanBuilderIntro";
import PlanBuilderFlowVisual from "@/components/visuals/PlanBuilderFlowVisual";
import EditionPreview from '@/components/editions/EditionPreview';
import { useDesignTheme } from '@/lib/DesignThemeContext';
import { ArrowLeft, Share2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import LastResultButton from "@/components/LastResultButton";
import { saveLastPlan, getLastPlan } from "@/lib/lastResult";
import { storeNameFromId } from "@/lib/groceryStores";
import { GROCERY_MODEL } from "@/lib/groceryModel";

const PREFS_KEY = "bb_planbuilder_prefs";
const RECENT_KEY = "bb_recent_meals";
const INTRO_STORAGE_KEY = "bb_planbuilder_intro_seen_v1";
function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch { return {}; }
}
function loadRecent() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; }
}

export default function PlanBuilder() {
  const { t, currentLanguage } = useLanguage();
  const { guarded, isPro } = useMonetization();
  const {theme}=useDesignTheme();
  const steps=theme==='bento'?['Loadout','Meal Deck','Loot List']:currentLanguage?.code==='de'?['Einstellungen','Mahlzeiten','Einkaufsliste']:['Preferences','Meals','Shopping list'];
  const [phase, setPhase] = useState("setup");
  const [diet, setDiet] = useState(() => loadPrefs().diet || "");
  const [days, setDays] = useState(() => loadPrefs().days || 0);
  const [people, setPeople] = useState(() => loadPrefs().people || 0);
  const [stores, setStores] = useState(() => loadPrefs().stores || []);
  const [postalCode, setPostalCode] = useState(() => loadPrefs().postalCode || "");
  const [selectedStoreLocations, setSelectedStoreLocations] = useState(() => loadPrefs().selectedStoreLocations || []);
  const [cityCoords, setCityCoords] = useState(null);
  const [macros, setMacrosRaw] = useState(() => loadPrefs().macros || { protein: 30, carbs: 40, fats: 30 });
  const [macrosSet, setMacrosSet] = useState(() => !!loadPrefs().macros);
  const setMacros = (m) => { setMacrosRaw(m); setMacrosSet(true); };

  // Restore saved inputs from the logged-in user's account
  useEffect(() => {
    base44.auth.isAuthenticated().then(async (ok) => {
      if (!ok) return;
      const p = (await base44.auth.me())?.planBuilderPrefs;
      if (!p) return;
      if (p.diet) setDiet(p.diet);
      if (p.days) setDays(p.days);
      if (p.people) setPeople(p.people);
      if (p.stores) setStores(p.stores);
      if (p.postalCode) setPostalCode(p.postalCode);
      if (p.selectedStoreLocations) setSelectedStoreLocations(p.selectedStoreLocations);
      if (p.macros) { setMacrosRaw(p.macros); setMacrosSet(true); }
    });
  }, []);
  const [enabled, setEnabled] = useState({ diet: true, people: true, days: true, stores: true, macros: true });
  const [prepEnabled, setPrepEnabled] = useState(true);
  const [easyMode, setEasyMode] = useState(() => localStorage.getItem("bb_planbuilder_easy") !== "detailed");
  const handleEasyChange = (v) => { setEasyMode(v === "easy"); try { localStorage.setItem("bb_planbuilder_easy", v); } catch { /* ignore */ } };
  const effEnabled = easyMode ? { diet: true, people: true, days: true, stores: true, macros: false } : enabled;
  // Easy mode: only button selections. Detailed mode: pinned locations take priority, then buttons.
  const activeStoreNames = easyMode
    ? stores.map(storeNameFromId)
    : (selectedStoreLocations.length > 0 ? selectedStoreLocations.map((s) => s.name) : stores.map(storeNameFromId));
  const promptStoreList = easyMode
    ? activeStoreNames.join(", ")
    : (selectedStoreLocations.length > 0
        ? selectedStoreLocations.map((s) => s.name + (s.address ? ` (${s.address})` : "")).join(", ")
        : activeStoreNames.join(", "));
  const [plan, setPlan] = useState(null);
  const [grocery, setGrocery] = useState(null);
  const [prep, setPrep] = useState(null);
  const [loadingGrocery, setLoadingGrocery] = useState(false);
  const [autofilling, setAutofilling] = useState(false);
  const [suggesting, setSuggesting] = useState({});
  const [recentMeals, setRecentMeals] = useState(loadRecent);
  const [showShare, setShowShare] = useState(false);
  const [showIntro, setShowIntro] = useState(() => {
    try { return !localStorage.getItem(INTRO_STORAGE_KEY); } catch { return false; }
  });
  const savedPlanId = useRef(null);
  const savedPlanName = useRef(null);

  const handleCompleteIntro = () => {
    try { localStorage.setItem(INTRO_STORAGE_KEY, "1"); } catch { /* ignore */ }
    setShowIntro(false);
  };

  const CACHE_KEY = "bb_plan_grocery_cache_v2";

  const todayStr = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD (local)

  const toggleStore = (s) => setStores((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  const toggleSetting = (key) => setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));

  const hasValidCache = () => {
    const cacheKey = JSON.stringify({ plan, effEnabled, diet, people, stores, selectedStoreLocations, macros, prepEnabled, lang: currentLanguage.code });
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached.key === cacheKey && cached.date === todayStr()) return true;
      }
    } catch { /* ignore */ }
    return false;
  };

  const handleGenerate = () => {
    if (hasValidCache()) { generateGrocery(); return; }
    guarded(generateGrocery);
  };

  const startPlan = () => {
    const prefs = { diet, people, days, stores, postalCode, selectedStoreLocations, macros };
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* ignore */ }
    base44.auth.isAuthenticated().then((ok) => ok && base44.auth.updateMe({ planBuilderPrefs: prefs }));
    setPlan(Array.from({ length: days }, () => ({ breakfast: [], lunch: [], dinner: [] })));
    setGrocery(null);
    setPhase("grid");
    window.scrollTo(0, 0);
  };

  const setSlot = (d, type, value) =>
    setPlan((prev) => prev.map((day, i) => (i === d ? { ...day, [type]: value } : day)));

  const addDish = (d, type, name = "", side = false) =>
    setPlan((prev) => prev.map((day, i) => (i === d ? { ...day, [type]: [...toDishes(day[type]), { name, side }] } : day)));
  const updateDish = (d, type, idx, name) =>
    setPlan((prev) => prev.map((day, i) => {
      if (i !== d) return day;
      return { ...day, [type]: toDishes(day[type]).map((dish, j) => (j === idx ? { ...dish, name } : dish)) };
    }));
  const removeDish = (d, type, idx) =>
    setPlan((prev) => prev.map((day, i) => {
      if (i !== d) return day;
      return { ...day, [type]: toDishes(day[type]).filter((_, j) => j !== idx) };
    }));
  const addSideDish = (d, type) => addDish(d, type, "", true);

  const addRecentMeal = (name) => {
    const n = (name || "").trim();
    if (!n) return;
    setRecentMeals((prev) => {
      const next = [n, ...prev.filter((m) => m.toLowerCase() !== n.toLowerCase())].slice(0, 12);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };

  const suggestMeal = (dayIndex, slotKey) => {
    const lib = MEAL_LIBRARY[diet] || FALLBACK_MEALS;
    const opts = lib.filter((m) => m.type === slotKey);
    if (!opts.length) { toast.error(t("suggestFailed")); return; }
    const name = opts[Math.floor(Math.random() * opts.length)].name;
    addDish(dayIndex, slotKey, name);
    addRecentMeal(name);
  };

  const autoFillMeals = () => {
    setAutofilling(true);
    try {
      const lib = MEAL_LIBRARY[diet] || FALLBACK_MEALS;
      const pick = (type) => {
        const opts = lib.filter((m) => m.type === type);
        return opts.length ? opts[Math.floor(Math.random() * opts.length)].name : "";
      };
      const next = Array.from({ length: plan.length }, () => ({
        breakfast: [{ name: pick("breakfast"), side: false }],
        lunch: [{ name: pick("lunch"), side: false }],
        dinner: [{ name: pick("dinner"), side: false }],
      }));
      setPlan(next);
      next.forEach((day) => ["breakfast", "lunch", "dinner"].forEach((k) => filledDishes(day, k).forEach((dd) => addRecentMeal(dd.name))));
    } catch {
      toast.error("Autofill failed. Please try again.");
    } finally {
      setAutofilling(false);
    }
  };

  const generateGrocery = async () => {
    // Reuse today's generated list if the plan hasn't changed (saves credits).
    const cacheKey = JSON.stringify({ plan, effEnabled, diet, people, stores, selectedStoreLocations, macros, prepEnabled, lang: currentLanguage.code });
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached.key === cacheKey && cached.date === todayStr()) {
          setGrocery(cached.grocery);
          setPrep(cached.prep || null);
          saveLastPlan({ plan, grocery: cached.grocery, prep: cached.prep || null });
          setPhase("result");
          window.scrollTo(0, 0);
          toast.success(t("usingCachedList"));
          return;
        }
      }
    } catch { /* ignore cache read errors */ }

    plan.forEach((day) => ["breakfast", "lunch", "dinner"].forEach((k) => {
      filledDishes(day, k).forEach((dd) => addRecentMeal(dd.name));
    }));
    setLoadingGrocery(true);
    savedPlanId.current = null;
    try {
      const allowedStores = effEnabled.stores ? activeStoreNames : [];
      const { text: knownPricesText, known: knownMap } = await fetchKnownPrices(postalCode, allowedStores);
      const storeField = allowedStores.length ? { type: "string", enum: allowedStores } : { type: "string" };
      // Free-tier grocery list is capped at 7 days — only the first `groceryDays`
      // of the user's plan are used to build the shopping list.
      const groceryDays = groceryDaysForUser(plan.length, isPro);
      const planForGrocery = plan.slice(0, groceryDays);
      const lines = planForGrocery
        .map((day, d) => {
          const parts = [];
          ["breakfast", "lunch", "dinner"].forEach((type) => {
            const dishes = filledDishes(day, type);
            if (!dishes.length) return;
            const mains = dishes.filter((x) => !x.side).map((x) => x.name).join(", ");
            const sides = dishes.filter((x) => x.side).map((x) => x.name).join(", ");
            const label = mains ? `${type}: ${mains}` : `${type}: (sides only)`;
            parts.push(sides ? `${label} + sides: ${sides}` : label);
          });
          return `Day ${d + 1}: ${parts.join(" | ")}`;
        })
        .join("\n");

      // Single merged call: grocery list + (optional) prep guide in one response — halves credit use vs two parallel calls.
      const res = await invokeAI({
        prompt: `Here is a user's meal plan for ${effEnabled.people ? people : 1} person(s) over ${planForGrocery.length} day(s)${effEnabled.diet ? ` on a ${diet} diet` : ""}:
${lines}
${effEnabled.macros ? `\nThe user's target macronutrient split is protein ${macros.protein}%, carbs ${macros.carbs}%, fats ${macros.fats}%.` : ""}

For each meal, determine the realistic ingredients and quantities needed for 1 person, then generate a consolidated grocery list for ${enabled.people ? people : 1} person(s) covering these ${planForGrocery.length} day(s).
${effEnabled.macros ? "- Adjust ingredient quantities so the overall list delivers the target macro split as closely as possible (scale protein/carb/fat sources up or down accordingly)." : "- No specific macro target; use realistic balanced quantities."}
- Consolidate ingredients that repeat across days/meals into a single line with the TOTAL quantity needed for ${enabled.people ? people : 1} person(s).
- Use real 2024-2025 German supermarket branded product names from these stores: ${effEnabled.stores ? promptStoreList : "any German supermarket (Aldi, Lidl, REWE, Edeka, Penny, Netto)"}. Pick the cheapest store per item.${allowedStores.length ? `\n- STRICT: every item's "store" MUST be exactly one of: ${allowedStores.join(", ")}. Never use any other store, even if it is cheaper. Only use products actually sold at these stores.` : ""}
- Region: postal code ${postalCode || "unknown"} — use regional prices for that area when available.
${knownPricesText ? `- PRE-CHECKED PRICE CATALOG (per retail pack; prefer exact matching shelf names and pack sizes, without changing the user's dishes):\n${knownPricesText}` : ""}
- quantity MUST be written as "N × pack size" (e.g. "2 × 500g", "1 × 1L"). unit_price = price of ONE pack. price = unit_price × N needed for ${enabled.people ? people : 1} person(s) over ${planForGrocery.length} day(s).
- For each item, also provide normal_price: the typical regular/mid-range supermarket price (e.g. REWE, Edeka) for the same quantity, to demonstrate savings compared to discount prices.
- Never use generic names like "Milk" or "Oats" — always use the actual branded product name as sold in store (e.g. "Ja! Vollmilch 3,5% 1L", "Milbona Naturjoghurt 500g", "Gut & Günstig Haferflocken 500g").
- Set calories_info to the exact energy density per 100g/100ml (e.g. "370 kcal/100g") and total_kcal to the total kilocalories of all purchased packs combined.
- All item names in ${currentLanguage.label}, category names in English.
${effEnabled.diet && diet === "frozen" ? "- FROZEN MODE: only frozen ready-to-heat products." : ""}${prepEnabled ? `

PREP GUIDE: In the same response, under "prep", write a short cooking guide for each day. Return a "days" array with exactly ${plan.length} entries, one per plan day in order. For each day provide "breakfast", "lunch", "dinner" objects; each object has: "meal" (the meal name), "portion" (realistic portion size per person), and "prep" (2-4 short practical cooking steps). Leave a meal object with meal: "" if that slot is blank. All prep text in ${currentLanguage.label}.` : ""}`,
        model: GROCERY_MODEL,
        response_json_schema: prepEnabled ? {
          type: "object",
          properties: {
            total_estimated_cost: { type: "number" },
            categories: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" }, quantity: { type: "string" },
                        unit_price: { type: "number" }, price: { type: "number" },
                        normal_price: { type: "number" }, store: storeField, calories_info: { type: "string" }, total_kcal: { type: "number" },
                      },
                    },
                  },
                },
              },
            },
            prep: {
              type: "object",
              properties: {
                days: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      breakfast: { type: "object", properties: { meal: { type: "string" }, portion: { type: "string" }, prep: { type: "string" } } },
                      lunch: { type: "object", properties: { meal: { type: "string" }, portion: { type: "string" }, prep: { type: "string" } } },
                      dinner: { type: "object", properties: { meal: { type: "string" }, portion: { type: "string" }, prep: { type: "string" } } },
                    },
                  },
                },
              },
            },
          },
        } : {
          type: "object",
          properties: {
            total_estimated_cost: { type: "number" },
            categories: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" }, quantity: { type: "string" },
                        unit_price: { type: "number" }, price: { type: "number" },
                        normal_price: { type: "number" }, store: storeField, calories_info: { type: "string" }, total_kcal: { type: "number" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const filtered = dropUnselectedStores({ categories: res.categories }, { stores: allowedStores });
      const grocery = await verifyPrices({ categories: filtered.categories }, knownMap);
      // Final guarantee: no items from unselected stores + verified per-item calorie math
      const cleanGrocery = sanitizeGroceryCalories(dropUnselectedStores(grocery, { stores: allowedStores }));
      const prep = res.prep || null;
      setGrocery(cleanGrocery);
      setPrep(prep);
      saveLastPlan({ plan, grocery: cleanGrocery, prep });
      setPhase("result");
      window.scrollTo(0, 0);
      savePriceObservations(cleanGrocery, postalCode, diet);

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ key: cacheKey, date: todayStr(), grocery: cleanGrocery, prep }));
      } catch { /* ignore */ }

      base44.entities.MealPlan.create({
        name: `${plan.length}-${t("days")} · ${new Date().toLocaleDateString(currentLanguage.code)}`,
        diet,
        people,
        stores: activeStoreNames.join(", "),
        days: plan.length,
        postalCode,
        macros,
        plan,
        groceryList: cleanGrocery,
        prep,
      })
        .then((rec) => {
          savedPlanId.current = rec?.id ?? null;
          savedPlanName.current = rec?.name ?? null;
          toast.success(t("planAutoSaved"));
          if (rec?.id) {
            base44.functions.invoke("googleCalendarSync", { planId: rec.id })
              .then(() => toast.success(t("calendarSynced") || "Synced to Google Calendar"))
              .catch(() => { /* not connected / not authenticated — ignore */ });
          }
        })
        .catch((e) => { console.error("Auto-save failed:", e); toast.error(t("planAutoSaveFailed")); });
    } catch {
      toast.error("Failed to build grocery list. Please try again.");
    } finally {
      setLoadingGrocery(false);
    }
  };

  const reset = () => { setPhase("setup"); setGrocery(null); window.scrollTo(0, 0); };

  const location = useLocation();
  const navigate = useNavigate();
  const showLast = () => {
    const last = getLastPlan();
    if (!last?.grocery) return;
    setPlan(last.plan || []);
    setGrocery(last.grocery);
    setPrep(last.prep || null);
    setPhase("result");
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (location.pathname === "/plan-builder" && new URLSearchParams(location.search).get("last") === "1") {
      showLast();
      navigate("/plan-builder", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  const questStages = [
    { id: "setup", num: "01", label: steps[0], done: phase !== "setup", active: phase === "setup", bg: "bg-[#78a71b]" },
    { id: "grid", num: "02", label: steps[1], done: phase === "confirm" || phase === "result", active: phase === "grid", bg: "bg-[#FFB020]" },
    { id: "confirm", num: "03", label: steps[2], done: phase === "result", active: phase === "confirm", bg: "bg-[#FF3E7F] text-white" },
  ];

  const QuestBar = () => (
    <div className="edition-plan-phases grid grid-cols-3 gap-2">
      {questStages.map((st) => (
        <div
          key={st.id}
          aria-current={st.active ? 'step' : undefined}
          data-complete={st.done}
          className={`flex items-center gap-2 px-3 py-2 rounded-2xl border-2 border-[#111827] dark:border-[#78a71b] text-xs font-heading font-black transition-all ${
            st.active
              ? `${st.bg} text-[#111827] shadow-[3px_3px_0_#111827] -translate-y-0.5`
              : st.done
              ? "bg-[#78a71b] text-[#111827] border-[#111827] shadow-[2px_2px_0_#111827]"
              : "bg-card text-muted-foreground opacity-75"
          }`}
        >
          <span className="h-5 w-5 rounded-full bg-white text-[#111827] border-[1.5px] border-[#111827] flex items-center justify-center text-[10px] shrink-0">
            {st.done ? "✓" : st.num}
          </span>
          <span className="truncate">{st.label}</span>
        </div>
      ))}
    </div>
  );

  if (phase === "result" && grocery) {
    const resultGroceryDays = groceryDaysForUser(plan.length, isPro);
    const shareFooter = savedPlanId.current ? (
      <Button onClick={() => setShowShare(true)} variant="secondary" className="w-full h-12">
        <Share2 className="h-4 w-4" /> {t("sharePlan") || "Share plan"}
      </Button>
    ) : null;
    return (
      <div className="space-y-4">
        <QuestBar />
        <PlanGroceryResult
          grocery={grocery}
          prep={prep}
          days={resultGroceryDays}
          planDays={plan.length}
          people={people}
          diet={diet}
          stores={activeStoreNames}
          onReset={reset}
          footer={shareFooter}
          onGroceryChange={setGrocery}
        />
        <SharePlanModal
          plan={{ id: savedPlanId.current, name: savedPlanName.current || "", shareToken: "" }}
          open={showShare}
          onClose={() => setShowShare(false)}
        />
      </div>
    );
  }

  if (phase === "confirm" && !loadingGrocery) {
    return (
      <div className="space-y-4">
        <QuestBar />
        <PlanConfirm
          plan={plan}
          people={people}
          diet={diet}
          stores={activeStoreNames}
          prepEnabled={prepEnabled}
          onBack={() => setPhase("grid")}
          onConfirm={handleGenerate}
        />
      </div>
    );
  }

  if (phase === "grid" || phase === "confirm") {
    return (
      <div className="space-y-4">
        <QuestBar />
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={reset}
            className="edition-planner-action inline-flex items-center gap-1.5 text-xs font-heading font-extrabold text-[#111827] bg-white border-2 border-[#111827] shadow-[2px_2px_0_#111827] rounded-full px-3.5 py-1.5 hover:translate-x-[1px] hover:translate-y-[1px] transition-transform"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {t("back")}
          </button>
          <CreditBar variant="onLight" />
        </div>
        {loadingGrocery ? (
          <GeneratingLoader type="grocery" stores={activeStoreNames} />
        ) : (
          <PlanGrid days={days} plan={plan} setSlot={setSlot} addDish={addDish} updateDish={updateDish} removeDish={removeDish} addSideDish={addSideDish} onAutoFill={autoFillMeals} autofilling={autofilling} onGenerate={() => { setPhase("confirm"); window.scrollTo(0, 0); }} generating={loadingGrocery} prepEnabled={prepEnabled} setPrepEnabled={setPrepEnabled} onSuggest={suggestMeal} suggesting={suggesting} recentMeals={recentMeals} diet={diet} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PlanBuilderIntro open={showIntro && location.pathname==='/plan-builder'} onComplete={handleCompleteIntro} />
      <QuestBar />
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <CreditBar variant="onLight" />
        <button
          type="button"
          onClick={() => setShowIntro(true)}
          className="edition-planner-action text-[11px] font-heading font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-full border-2 border-[#111827] bg-[#FFB020] text-[#111827] shadow-[2px_2px_0_#111827] hover:translate-x-[1px] hover:translate-y-[1px] transition-transform"
        >
          ▶ How it works
        </button>
      </div>
      <EditionPreview><PlanBuilderFlowVisual /></EditionPreview>
      <LastResultButton kind="plan" className="w-full" />
      <PlanSetup diet={diet} setDiet={setDiet} days={days} setDays={setDays} people={people} setPeople={setPeople} stores={stores} toggleStore={toggleStore} macros={macros} setMacros={setMacros} macrosSet={macrosSet} enabled={enabled} toggleSetting={toggleSetting} onBuild={startPlan} loading={false} postalCode={postalCode} setPostalCode={setPostalCode} selectedStoreLocations={selectedStoreLocations} onChangeStoreLocations={setSelectedStoreLocations} cityCoords={cityCoords} onCityCoordsUsed={() => setCityCoords(null)} easyMode={easyMode} onEasyModeChange={handleEasyChange} />
    </div>
  );
}