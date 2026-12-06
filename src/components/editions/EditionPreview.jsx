import { useDesignTheme } from '@/lib/DesignThemeContext';
import { useLanguage } from '@/lib/LanguageContext';
export default function EditionPreview({children}) {
  const {theme}=useDesignTheme(); const {t}=useLanguage();
  if(theme==='prep') return <details className="task-brief"><summary>{t('howItWorks')}</summary>{children}</details>;
  return children;
}