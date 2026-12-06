// Per-theme wording for the signature "choose your path" moments and nav group
// headers. Only Bento Arcade keeps arcade terms ("Play Modes"). Each alternative
// design gets its own wording. Localized for the app's languages; falls back to EN.

import {modeText} from '@/lib/translations_modes';
import {localeLabel} from '@/lib/LanguageContext';
const COPY = {
  bento: {
    en: { chooserHeading: "How do you want to plan?", modesLabel: "2 Play Modes", primaryGroup: "🎮 Play Modes", secondaryGroup: "✨ Arcade Hub", quickLoad: "💾 Quick Load", howItWorks: "▶ How it works", smartBadge: "Smart Grocery Arcade" },
    de: { chooserHeading: "Wie möchtest du planen?", modesLabel: "2 Spielmodi", primaryGroup: "🎮 Spielmodi", secondaryGroup: "✨ Arcade-Hub", quickLoad: "💾 Schnellladen", howItWorks: "▶ So funktioniert's", smartBadge: "Smart Grocery Arcade" },
  },
  basket: {
    en: { chooserHeading: "What's on your list?", modesLabel: "2 ways to shop", primaryGroup: "🧾 Your list", secondaryGroup: " pantry & more", quickLoad: "↩ Last receipt", howItWorks: "▶ How it works", smartBadge: "Corner Store Journal" },
    de: { chooserHeading: "Was steht auf deiner Liste?", modesLabel: "2 Wege zum Einkauf", primaryGroup: "🧾 Deine Liste", secondaryGroup: " Vorrat & mehr", quickLoad: "↩ Letzter Bon", howItWorks: "▶ So funktioniert's", smartBadge: "Corner Store Journal" },
  },
  field: {
    en: { chooserHeading: 'Notes for your next shop', modesLabel: '2 ways to plan', primaryGroup: 'Notebook', secondaryGroup: 'Pantry & more', quickLoad: 'Last notes', howItWorks: '▶ How it works', smartBadge: 'Basket Field Notes' },
    de: { chooserHeading: 'Notizen für deinen nächsten Einkauf', modesLabel: '2 Wege zum Plan', primaryGroup: 'Notizbuch', secondaryGroup: 'Vorrat & mehr', quickLoad: 'Letzte Notizen', howItWorks: '▶ So funktioniert’s', smartBadge: 'Basket Field Notes' },
  },
  prep: {
    en: { chooserHeading: "Where do you want to start?", modesLabel: "2 workstations", primaryGroup: " Prep stations", secondaryGroup: " pantry & more", quickLoad: "↩ Last session", howItWorks: "▶ How it works", smartBadge: "Prep station" },
    de: { chooserHeading: "Wo möchtest du starten?", modesLabel: "2 Arbeitsstationen", primaryGroup: " Arbeitsstationen", secondaryGroup: " Vorrat & mehr", quickLoad: "↩ Letzte Sitzung", howItWorks: "▶ So funktioniert's", smartBadge: "Zubereitungsstation" },
  },
  market: {
    en: { chooserHeading: "Choose your starting point", modesLabel: "2 market stalls", primaryGroup: " Market stalls", secondaryGroup: " pantry & more", quickLoad: "↩ Last visit", howItWorks: "▶ How it works", smartBadge: "Fresh market map" },
    de: { chooserHeading: "Wähle deinen Startpunkt", modesLabel: "2 Marktstände", primaryGroup: " Marktstände", secondaryGroup: " Vorrat & mehr", quickLoad: "↩ Letzter Besuch", howItWorks: "▶ So funktioniert's", smartBadge: "Frischer Marktplan" },
  },
};

export function designThemeCopy(themeKey, langCode) {
  const lang = langCode || "en";
  const block = COPY[themeKey] || COPY.bento;
  if(block[lang]) return block[lang];
  const t=k=>localeLabel(lang,k);
  return {chooserHeading:modeText(lang).chooseHeading,modesLabel:t('planYourMeals'),primaryGroup:t('home'),secondaryGroup:t('footerResources'),quickLoad:t('savedPlans'),howItWorks:t('howItWorks'),smartBadge:themeKey==='bento'?'Bento Arcade':block.en.smartBadge};
}

// The two main action labels per theme. These MUST always stay clear about what
// each builder does (grocery list vs. meal plan).
const ACTIONS = {
  bento: {
    en: { action1: "Start with my budget", action2: "Plan my meals", mode1Tag: "Mode 01", mode2Tag: "Mode 02" },
    de: { action1: "Mit meinem Budget starten", action2: "Meine Mahlzeiten planen", mode1Tag: "Modus 01", mode2Tag: "Modus 02" },
  },
  basket: {
    en: { action1: "Build a grocery list", action2: "Plan meals for the week", mode1Tag: "Line 01", mode2Tag: "Line 02" },
    de: { action1: "Einkaufsliste erstellen", action2: "Mahlzeiten für die Woche planen", mode1Tag: "Zeile 01", mode2Tag: "Zeile 02" },
  },
  field: {
    en: { action1: 'Make a shopping list', action2: 'Plan the week’s meals', mode1Tag: 'List 01', mode2Tag: 'Plan 02' },
    de: { action1: 'Einkaufsliste erstellen', action2: 'Mahlzeiten für die Woche planen', mode1Tag: 'Liste 01', mode2Tag: 'Plan 02' },
  },
  prep: {
    en: { action1: "Make my shopping list", action2: "Build my meal plan", mode1Tag: "Station 01", mode2Tag: "Station 02" },
    de: { action1: "Einkaufsliste erstellen", action2: "Mahlzeitenplan aufbauen", mode1Tag: "Station 01", mode2Tag: "Station 02" },
  },
  market: {
    en: { action1: "Shop on a budget", action2: "Plan what to cook", mode1Tag: "Stall 01", mode2Tag: "Stall 02" },
    de: { action1: "Mit Budget einkaufen", action2: "Kochen planen", mode1Tag: "Stand 01", mode2Tag: "Stand 02" },
  },
};

export function designThemeActions(themeKey, langCode) {
  const lang = langCode || "en";
  const block = ACTIONS[themeKey] || ACTIONS.bento;
  const m=modeText(lang);
  return block[lang] || {action1:m.budgetCta,action2:m.freeCta,mode1Tag:'01',mode2Tag:'02'};
}