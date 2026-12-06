import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Palette, Check, Receipt, NotebookPen, ChefHat, MapPin, Gamepad2 } from "lucide-react";
import { useDesignTheme, DESIGN_THEMES } from "@/lib/DesignThemeContext";
import { useLanguage } from "@/lib/LanguageContext";

const THEME_META = {
  bento: { icon: Gamepad2, swatch: "#78a71b", ring: "#111827" },
  basket: { icon: Receipt, swatch: "#F8F0E3", ring: "#963B2B" },
  field: { icon: NotebookPen, swatch: "#ECF0E7", ring: "#34533C" },
  prep: { icon: ChefHat, swatch: "#103F43", ring: "#103F43" },
  market: { icon: MapPin, swatch: "#E5DBFA", ring: "#432352" },
};

const LABELS = {
  en: { trigger: "Change design", title: "Pick a look", bento: "Bento Arcade", basket: "Corner Store Journal", field: "Basket Field Notes", prep: "Prep Station", market: "Fresh Market Map", desc: "Switches the whole app instantly — your inputs stay put." },
  de: { trigger: "Design ändern", title: "Look wählen", bento: "Bento Arcade", basket: "Corner Store Journal", field: "Basket Field Notes", prep: "Zubereitungsstation", market: "Frischer Markt", desc: "Wechselt die ganze App sofort — deine Eingaben bleiben erhalten." },
};

export default function DesignThemeSwitcher({ variant = "full", className = "" }) {
  const { theme, setTheme } = useDesignTheme();
  const { currentLanguage,t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const L = LABELS[currentLanguage.code] || {...LABELS.en,trigger:t('changeDesign'),title:t('changeDesign'),desc:''};

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const isCompact = variant === "icon";
  const activeMeta = THEME_META[theme] || THEME_META.bento;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={L.trigger}
        title={L.trigger}
        aria-expanded={open}
        className={`edition-design-trigger inline-flex items-center justify-center gap-1.5 rounded-full border-[2.5px] border-[#111827] dark:border-[#78a71b] bg-card text-foreground shadow-[2px_2px_0_#111827] dark:shadow-[2px_2px_0_#000] font-heading font-extrabold hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0_#111827] transition-all select-none ${
          isCompact ? "h-11 w-11 shrink-0" : "h-11 px-3.5 text-xs w-full"
        }`}
      >
        <Palette className="h-4 w-4 shrink-0" />
        {!isCompact && <span className="truncate">{L.trigger}</span>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.33, 1, 0.68, 1] }}
            className="edition-design-menu absolute z-[60] mt-2 w-[260px] rounded-2xl border-[2.5px] border-[#111827] dark:border-[#78a71b] bg-card shadow-[5px_5px_0_#111827] dark:shadow-[5px_5px_0_#000] p-2.5 space-y-1.5"
            style={isCompact ? { right: 0 } : { left: 0, right: 0, marginInline: "auto" }}
          >
            <p className="px-1.5 pb-1 text-[10px] font-heading font-black uppercase tracking-[0.14em] text-muted-foreground">{L.title}</p>
            {DESIGN_THEMES.map((t) => {
              const meta = THEME_META[t.key];
              const Icon = meta.icon;
              const active = theme === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => { setTheme(t.key); setOpen(false); }}
                  aria-pressed={active}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl border-2 transition-all ${
                    active
                      ? "border-[#111827] dark:border-[#78a71b] bg-[#78a71b]/15 shadow-[2px_2px_0_#111827] dark:shadow-[2px_2px_0_#000]"
                      : "border-transparent hover:bg-secondary/70"
                  }`}
                >
                  <span
                    className="h-8 w-8 rounded-lg border-2 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: meta.swatch, borderColor: meta.ring, color: meta.ring }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="flex-1 text-left">
                    <span className="block text-xs font-heading font-black text-foreground">{L[t.key]}</span>
                  </span>
                  {active && <Check className="h-4 w-4 text-foreground shrink-0" />}
                </button>
              );
            })}
            <p className="px-1.5 pt-1 text-[10px] text-muted-foreground leading-snug">{L.desc}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}