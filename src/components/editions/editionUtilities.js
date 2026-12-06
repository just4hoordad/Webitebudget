// Bridge legacy Tailwind palette utilities to edition tokens at compile time.
// Only literal, known brand colors in generated class rules are translated.
// Existing responsive/state/opacity modifiers and Bento fallback values remain intact.
const palette = {
  '17,24,39': 'ink', '120,167,27': 'green', '255,176,32': 'gold',
  '243,248,230': 'paper', '125,211,252': 'blue', '255,62,127': 'pink',
  '255,143,181': 'rose', '192,132,252': 'purple', '22,30,46': 'locked',
  '139,193,33': 'green', '163,230,53': 'green', '255,209,102': 'gold',
  '250,245,255': 'paper', '240,249,255': 'paper', '255,251,235': 'paper', '255,241,245': 'paper',
};
const colorRule = /\b(?:rgb|rgba)\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)\s*([/,][^)]*)?\)|#([0-9a-f]{6})(?![0-9a-f])/gi;
const properties = /^(?:color|background(?:-color|-image)?|(?:border(?:-[a-z]+)*|outline)(?:-color)?|fill|stroke|--tw-(?:ring-color|gradient-(?:from|via|to|stops)))$/;

export default function editionUtilities() {
  return {
    postcssPlugin: 'budgetbite-edition-utilities',
    OnceExit(root) {
      root.walkRules(rule => {
        if (!rule.selector.includes('\\#')) return;
        rule.walkDecls(decl => {
          if (decl.prop === '--tw-shadow' || decl.prop === '--tw-shadow-colored') {
            if (/#(?:111827|000(?:000)?)(?:\b|$)/i.test(decl.value)) decl.value = `var(--edition-hard-shadow, ${decl.value})`;
            return;
          }
          if (!properties.test(decl.prop)) return;
          decl.value = decl.value.replace(colorRule, (raw, r, g, b, opacity, hex) => {
            const channels = hex ? [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)) : [r, g, b];
            let token = palette[channels.join(',')];
            if (!token) return raw;
            const isSurface = decl.prop.startsWith('background') || decl.prop.startsWith('--tw-gradient');
            if (token === 'ink' && isSurface) token = 'deep';
            if (token === 'paper' && !isSurface) token = 'inverse';
            const alpha = opacity ? ` / ${opacity.slice(1).trim()}` : '';
            return `rgb(var(--edition-${token}, ${channels.join(' ')})${alpha})`;
          });
        });
      });
    },
  };
}