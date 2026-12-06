import { useDesignTheme } from '@/lib/DesignThemeContext';
import { useLanguage } from '@/lib/LanguageContext';
export default function EditionPreview({children}) {
  const {theme}=useDesignTheme(); const {currentLanguage}=useLanguage();
  if(theme==='prep') return <details className="task-brief"><summary>{currentLanguage?.code==='de'?'Ablauf ansehen':'View the prep brief'}</summary>{children}</details>;
  return children;
}