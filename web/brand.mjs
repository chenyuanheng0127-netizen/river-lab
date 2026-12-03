// The game's name, said in one place.
// Storage keys, the app bundle and file names keep their old identifiers on purpose, so saves and builds carry over.

export const BRAND = Object.freeze({
  zh: '查士丁尼的筹码',
  en: "JUSTINIAN'S CHIPS",
  enTitle: "Justinian's Chips",
  story: '查士丁尼大满贯',
  tagline: '一手牌，一段人生。',
});

/** Fill every `[data-brand="zh|en|enTitle|story|tagline"]` node, so static HTML never drifts from the constant. */
export function stampBrand(root = typeof document !== 'undefined' ? document : null) {
  if (!root?.querySelectorAll) return;
  root.querySelectorAll('[data-brand]').forEach(node => {
    const value = BRAND[node.dataset.brand];
    if (value && node.textContent !== value) node.textContent = value;
  });
  if (root === document && typeof document !== 'undefined') document.title = `${BRAND.zh} ${BRAND.en} · ${BRAND.story}`;
}
