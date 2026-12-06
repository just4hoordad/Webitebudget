import { welcomeLocales } from '@/lib/welcomeLocales';
import { modeText } from '@/lib/translations_modes';
import { planBuilderTranslations } from '@/lib/translations_planbuilder';

export function introLocale(lang, t, planner) {
 const w=welcomeLocales[lang], m=modeText(lang), p=planBuilderTranslations[lang];
 const stages=planner ? [[p.planBuilderNav,p.planBuilderSubtitle],[t('yourWeeklyMealPlan'),p.planGridSubtitle],[p.planGroceryTitle,t('feature3Desc')],[p.planPrepTitle,p.planPrepSubtitle]] : [[w.welcome,w.help],[m.freeTitle,m.freeDesc],[p.planGroceryTitle,t('feature3Desc')]];
 const copy={skip:t('onboardingSkip'),scrollHint:t('onboardingNext'),finalHint:t('onboardingNext'),readyBadge:t('done'),startBtn:planner?m.freeCta:m.budgetCta,exploreBtn:t('gotIt'),savedTag:t('estimatedTotal'),recipeDish:w.recipeDish,recipeSteps:w.recipeSteps,recipeTime:new Intl.NumberFormat(lang,{style:'unit',unit:'minute',unitDisplay:'long'}).format(20),recipeSaved:t('saved')};
 stages.forEach(([title,desc],i)=>Object.assign(copy,{[`step${i+1}Title`]:title,[`step${i+1}Desc`]:desc,[`step${i+1}Badge`]:`${i+1} / ${stages.length}`}));
 return copy;
}