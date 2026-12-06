import { localeLabel } from '@/lib/LanguageContext';
import { modeText } from '@/lib/translations_modes';
export const VISUAL_COPY = {
  en: {
    heroSticker: "How BudgetBite Works",
    heroReplay: "Next stage",
    heroAuto: "Auto-playing",
    heroStages: [
      {
        short: "Budget",
        badge: "Step 1 · Your Budget",
        title: "Drop in what you want to spend",
        caption: "Set €35/week or €150/month — you stay in total control.",
        pill: "💶 €45 Weekly Cap",
      },
      {
        short: "List",
        badge: "Step 2 · Smart List",
        title: "Money turns into a real store list",
        caption: "Real branded packs & prices from Aldi, Lidl, REWE & more.",
        pill: "🧾 14 Packs · €43.80",
      },
      {
        short: "Fridge",
        badge: "Step 3 · Full Fridge",
        title: "Pack every shelf with zero waste",
        caption: "Every carton, grain & veggie is sized to get used up.",
        pill: "🧊 100% Used Up",
      },
      {
        short: "Meals",
        badge: "Step 4 · Hot Meals",
        title: "Cook breakfast, lunch & dinner!",
        caption: "Your stocked fridge becomes a full week of tasty meals.",
        pill: "🍲 21 Meals Ready!",
      },
    ],
    budgetBadge: "How Budget Mode Works",
    budgetStages: [
      {
        short: "Set Cap",
        badge: "Step 1 · Spending Cap",
        title: "Lock in your euro cap & daily calories",
        caption: "Slide your budget (e.g. €45) and pick your local supermarkets.",
        pill: "💶 Max €45",
      },
      {
        short: "Scan Shelves",
        badge: "Step 2 · Shelf Scan",
        title: "AI picks real store packs under your cap",
        caption: "Scans Aldi, Lidl & REWE prices so your basket stays within budget.",
        pill: "🛒 €43.80 / €45 ✓",
      },
      {
        short: "Auto-Plan",
        badge: "Step 3 · Auto Meal Grid",
        title: "Those exact packs become your 7-day plan",
        caption: "Every bought item is scheduled into breakfast, lunch & dinner.",
        pill: "📅 0 Leftovers",
      },
      {
        short: "Cook & Track",
        badge: "Step 4 · Ready To Eat",
        title: "Cook all week with verified macros & PDF",
        caption: "Get daily recipes, verified nutrition rings, and a printable list.",
        pill: "🍲 Full Week Ready",
      },
    ],
    planBadge: "Plan Your Meals · Grocery List & Cooking Recipes",
    planStages: [
      {
        short: "Pick Meals",
        badge: "Step 1 · Dishes First",
        title: "Choose the dishes you want to eat",
        caption: "Drop pancakes, pasta, or curry onto your weekly board first.",
        pill: "🍽️ You Pick Dishes",
      },
      {
        short: "Merge Packs",
        badge: "Step 2 · Zero-Waste Merge",
        title: "Shared ingredients combine into full packs",
        caption: "Half-cartons across different days merge so nothing goes to waste.",
        pill: "♻️ 0% Waste",
      },
      {
        short: "Price Haul",
        badge: "Step 3 · Cheapest Store",
        title: "Every pack matched to local shelf prices",
        caption: "Assigned to Aldi, Lidl, REWE & more for one tidy store trip.",
        pill: "🏷️ Priced Per Pack",
      },
      {
        short: "Prep & Cook",
        badge: "Step 4 · Prep Guide",
        title: "Follow your prep guide & saved recipes",
        caption: "Step-by-step cooking instructions auto-save to your recipe library.",
        pill: "📖 Recipes Saved",
      },
    ],
    stepperPrefix: "You're",
    stepperWords: ["budgeting", "shopping", "stocking up", "eating well"],
    stepperBack: "Back",
    stepperNext: "Next",
    stepperComplete: "See final loot",
    stepperRestart: "Replay walkthrough",
    stepperSteps: [
      {
        label: "Set Budget",
        title: "1. Set your budget, diet & stores",
        desc: "Tell BudgetBite your spending cap, daily calories, and favorite German supermarkets (Aldi, Lidl, REWE, Edeka, Penny, Netto).",
        chips: ["💶 €45/wk cap", "🥗 8 diet modes", "🏪 Local store prices"],
      },
      {
        label: "Smart List",
        title: "2. Get a real-price grocery list",
        desc: "Instead of vague ingredients like '2 tbsp milk', you get actual branded packs with shelf prices and store badges.",
        chips: ["🥛 Milbona Quark €0.95", "🌾 Haferflocken €0.79", "🥦 Fresh Produce"],
      },
      {
        label: "Stock Fridge",
        title: "3. Stock your fridge with zero waste",
        desc: "Check items off on your phone as you shop. Every pack is calculated to be cooked across the week so nothing spoils.",
        chips: ["☑️ Interactive checklist", "🧊 Every pack used", "📄 CSV & PDF export"],
      },
      {
        label: "Cook Meals",
        title: "4. Cook 3 meals a day + track macros",
        desc: "Open your day-by-day meal timeline, view step-by-step recipes, swap any dish with AI, and sync to Google Calendar.",
        chips: ["🍳 Breakfast · Lunch · Dinner", "📊 Verified kcal & macros", "📅 Calendar sync"],
      },
    ],
    stepperDoneTitle: "Your complete end-of-process bundle!",
    stepperDoneDesc: "Every run gives you a store-sorted shopping list, a full daily meal schedule, verified calorie & macro charts, and 1-tap recipe cards — all under your budget.",
    stepperDoneChips: ["✅ Store-sorted grocery list", "✅ Full meal schedule", "✅ Macro & calorie breakdown", "✅ Saved recipes & PDF"],
    loaderStages: ["€ Budget", "🧾 Store List", "🧊 Full Fridge", "🍲 Hot Meals"],
  },
  de: {
    heroSticker: "So funktioniert BudgetBite",
    heroReplay: "Nächster Schritt",
    heroAuto: "Läuft automatisch",
    heroStages: [
      {
        short: "Budget",
        badge: "Schritt 1 · Dein Budget",
        title: "Gib ein, was du ausgeben willst",
        caption: "Ob 35 €/Woche oder 150 €/Monat — du hast volle Kontrolle.",
        pill: "💶 45 € Wochenlimit",
      },
      {
        short: "Liste",
        badge: "Schritt 2 · Clevere Liste",
        title: "Aus Geld wird deine Einkaufsliste",
        caption: "Echte Markenpackungen & Preise von Aldi, Lidl, REWE u.v.m.",
        pill: "🧾 14 Packungen · 43,80 €",
      },
      {
        short: "Kühlschrank",
        badge: "Schritt 3 · Voller Kühlschrank",
        title: "Jedes Fach gefüllt — null Verschwendung",
        caption: "Jede Packung wird komplett für deine Woche eingeplant.",
        pill: "🧊 100 % verbraucht",
      },
      {
        short: "Gerichte",
        badge: "Schritt 4 · Fertige Mahlzeiten",
        title: "Frühstück, Mittag- & Abendessen!",
        caption: "Aus deinem vollen Kühlschrank werden leckere Tagesgerichte.",
        pill: "🍲 21 Mahlzeiten bereit!",
      },
    ],
    budgetBadge: "So funktioniert der Budget-Modus",
    budgetStages: [
      {
        short: "Limit",
        badge: "Schritt 1 · Dein Limit",
        title: "Euro-Limit & Tageskalorien einstellen",
        caption: "Regler auf dein Budget (z. B. 45 €) stellen & Märkte wählen.",
        pill: "💶 Max. 45 €",
      },
      {
        short: "Regal-Scan",
        badge: "Schritt 2 · Preis-Scan",
        title: "KI wählt echte Packungen unter deinem Limit",
        caption: "Prüft Aldi-, Lidl- & REWE-Preise, damit dein Korb im Budget bleibt.",
        pill: "🛒 43,80 € / 45 € ✓",
      },
      {
        short: "Auto-Plan",
        badge: "Schritt 3 · Wochenplan",
        title: "Aus genau den Packungen wird dein Essensplan",
        caption: "Jeder gekaufte Artikel wird auf Frühstück, Mittag & Abend verteilt.",
        pill: "📅 0 Reste",
      },
      {
        short: "Kochen",
        badge: "Schritt 4 · Fertig zum Kochen",
        title: "Ganze Woche kochen + geprüfte Makros & PDF",
        caption: "Inklusive Rezepten, Nährwert-Check und druckbarer Einkaufsliste.",
        pill: "🍲 Woche startklar",
      },
    ],
    planBadge: "Mahlzeiten planen · Einkaufsliste & Kochrezepte",
    planStages: [
      {
        short: "Gerichte",
        badge: "Schritt 1 · Erst Gerichte",
        title: "Wähle zuerst deine Wunschgerichte",
        caption: "Setze Pancakes, Pasta oder Curry direkt auf deinen Wochenplan.",
        pill: "🍽️ Frei wählbar",
      },
      {
        short: "Bündeln",
        badge: "Schritt 2 · Null-Reste-Mix",
        title: "Gleiche Zutaten werden zu ganzen Packungen",
        caption: "Teilmengen über mehrere Tage verschmelzen ohne offene Reste.",
        pill: "♻️ 0 % Reste",
      },
      {
        short: "Preise",
        badge: "Schritt 3 · Markt-Check",
        title: "Jede Packung zum besten Marktpreis",
        caption: "Passend zugeordnet zu Aldi, Lidl, REWE u.v.m. für einen Einkauf.",
        pill: "🏷️ Echte Preise",
      },
      {
        short: "Kochguide",
        badge: "Schritt 4 · Prep & Rezepte",
        title: "Mit Vorbereitungshilfe & Rezepten kochen",
        caption: "Alle Kochanleitungen landen automatisch in deiner Rezeptsammlung.",
        pill: "📖 Gespeichert",
      },
    ],
    stepperPrefix: "Du bist beim",
    stepperWords: ["Budgetieren", "Einkaufen", "Einräumen", "Genießen"],
    stepperBack: "Zurück",
    stepperNext: "Weiter",
    stepperComplete: "Endergebnis zeigen",
    stepperRestart: "Neu starten",
    stepperSteps: [
      {
        label: "Budget",
        title: "1. Budget, Ernährung & Märkte wählen",
        desc: "Leg dein Ausgabenlimit, Tageskalorien und Lieblingsmärkte fest (Aldi, Lidl, REWE, Edeka, Penny, Netto).",
        chips: ["💶 45 €/Woche", "🥗 8 Ernährungsformen", "🏪 Echte Marktpreise"],
      },
      {
        label: "Einkaufsliste",
        title: "2. Einkaufsliste mit echten Packungen",
        desc: "Statt ungenauer Angaben bekommst du echte Supermarkt-Packungen mit Preisen und Marktempfehlung.",
        chips: ["🥛 Milbona Quark 0,95 €", "🌾 Haferflocken 0,79 €", "🥦 Frisches Gemüse"],
      },
      {
        label: "Kühlschrank",
        title: "3. Kühlschrank füllen ohne Lebensmittelreste",
        desc: "Hake Artikel beim Einkaufen ab. Jede gekaufte Packung geht komplett in deinen Wochenplan ein.",
        chips: ["☑️ Abhak-Liste", "🧊 Alles verwertet", "📄 CSV & PDF Export"],
      },
      {
        label: "Mahlzeiten",
        title: "4. Jeden Tag frisch kochen + Makros im Blick",
        desc: "Öffne deinen Tagesplan, sieh Kochanleitungen, tausche Gerichte per KI und synchronisiere mit Google Kalender.",
        chips: ["🍳 3 Mahlzeiten/Tag", "📊 Geprüfte Kalorien", "📅 Kalender-Sync"],
      },
    ],
    stepperDoneTitle: "Das bekommst du am Ende fix & fertig!",
    stepperDoneDesc: "Jeder Durchlauf liefert dir eine sortierte Einkaufsliste, einen kompletten Tages-Essensplan, geprüfte Makro-Diagramme und Rezepte — garantiert im Budget.",
    stepperDoneChips: ["✅ Sortierte Einkaufsliste", "✅ Kompletter Mahlzeitenplan", "✅ Kalorien- & Makro-Check", "✅ Gespeicherte Rezepte & PDF"],
    loaderStages: ["€ Budget", "🧾 Markt-Liste", "🧊 Kühlschrank", "🍲 Mahlzeiten"],
  },
};

export function getVisualCopy(langCode) {
  if (!langCode || VISUAL_COPY[langCode]) return VISUAL_COPY[langCode || 'en'];
  const t=k=>localeLabel(langCode,k), m=modeText(langCode);
  const stage=(short,title,caption,pill)=>({short,title,caption,pill,badge:title});
  const budget=stage(t('yourBudget'),m.budgetCta,m.budgetDesc,'€45');
  const list=stage(t('pbViewList'),t('yourGroceryList'),t('feature3Desc'),'€43,80 / €45');
  const pantry=stage(t('pantryNav'),t('ownedTitle'),t('pantryDesc'),t('ingredients'));
  const meals=stage(t('planBuilderNav'),m.freeCta,t('planGridSubtitle'),t('pbViewWeek'));
  const recipe=stage(t('recipe'),t('planPrepTitle'),t('planPrepSubtitle'),t('recipesTitle'));
  const heroStages=[budget,list,pantry,meals];
  return {heroSticker:t('howItWorks'),heroReplay:t('onboardingNext'),heroAuto:t('playAnimation'),heroStages,budgetBadge:m.budgetTitle,budgetStages:[budget,list,meals,recipe],planBadge:m.freeTitle,planStages:[meals,stage(t('ingredients'),t('planGroceryTitle'),t('feature3Desc'),t('ingredients')),stage(t('stores'),t('estimatedTotal'),t('feature1Desc'),'€43,80'),recipe],stepperPrefix:'BudgetBite',stepperWords:heroStages.map(s=>s.short),stepperBack:t('back'),stepperNext:t('onboardingNext'),stepperComplete:t('done'),stepperRestart:t('howItWorks'),stepperSteps:heroStages.map(s=>({label:s.short,title:s.title,desc:s.caption,chips:[s.pill]})),stepperDoneTitle:t('yourWeeklyMealPlan'),stepperDoneDesc:t('planBuilderSubtitle'),stepperDoneChips:[list.short,meals.short,recipe.short],loaderStages:heroStages.map(s=>s.short)};
}