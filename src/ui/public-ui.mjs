/* Public UI adapter for Hyatin Design System v1.0.0 (preview.3 only).
   Inline SVG icons are Lucide geometry (ISC license): Moon, Sun, Activity,
   Minus, ArrowUpRight; no icon library or runtime dependency is loaded.
   Applies visual scope and shares theme/locale preference keys with Mainweb
   (localStorage theme: light|dark|system, locale: en|zh). Frozen experiment
   screens never receive the public scope and are not affected by preferences
   changing while an experiment screen is active. */
const PUBLIC_SCREENS = new Set(['landing', 'consent', 'report', 'timing-health']);
const STORAGE_THEME = 'theme';
const STORAGE_LOCALE = 'locale';
let preference = 'system';
let mediaQuery = null;
let mediaListener = null;
let onThemeChange = null;
let observer = null;
let themeState = 'dark';
let reducedState = false;
let publicNow = false;

const SVG = body => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICONS = {
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  minus: '<path d="M5 12h14"/>',
  arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'
};

function readStorage(key) {
  try { return globalThis.localStorage?.getItem(key) ?? null; } catch { return null; }
}
function writeStorage(key, value) {
  try { globalThis.localStorage?.setItem(key, value); } catch { /* storage may be unavailable */ }
}
function systemTheme() {
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
function resolveTheme() {
  return preference === 'system' ? systemTheme() : preference;
}
function decorateHeader() {
  const themeButton = document.querySelector('#theme');
  const motionButton = document.querySelector('#motion');
  if (!themeButton || !motionButton) return;
  if (!publicNow) {
    if (themeButton.dataset.hyIcon === 'true') {
      themeButton.textContent = themeState === 'dark' ? '☾' : '☀';
      delete themeButton.dataset.hyIcon;
    }
    if (motionButton.dataset.hyIcon === 'true') {
      motionButton.textContent = reducedState ? '—' : '≈';
      delete motionButton.dataset.hyIcon;
    }
    return;
  }
  themeButton.innerHTML = SVG(themeState === 'dark' ? ICONS.moon : ICONS.sun);
  themeButton.dataset.hyIcon = 'true';
  motionButton.innerHTML = SVG(reducedState ? ICONS.minus : ICONS.activity);
  motionButton.dataset.hyIcon = 'true';
  for (const arrow of document.querySelectorAll('.card-arrow')) {
    if (arrow.dataset.hyIcon === 'true') continue;
    arrow.innerHTML = SVG(ICONS.arrowUpRight);
    arrow.dataset.hyIcon = 'true';
  }
}
function observeLanding() {
  if (observer || typeof MutationObserver !== 'function') return;
  const host = document.querySelector('#app');
  if (!host) return;
  observer = new MutationObserver(() => { if (publicNow) decorateHeader(); });
  observer.observe(host, { childList: true, subtree: true });
}

export function init({ language = 'zh', onResolvedTheme } = {}) {
  const storedTheme = readStorage(STORAGE_THEME);
  preference = ['light', 'dark', 'system'].includes(storedTheme) ? storedTheme : 'system';
  const storedLocale = readStorage(STORAGE_LOCALE);
  const nextLanguage = ['en', 'zh'].includes(storedLocale) ? storedLocale : language;
  onThemeChange = onResolvedTheme ?? null;
  if (!mediaQuery && typeof matchMedia === 'function') {
    mediaQuery = matchMedia('(prefers-color-scheme: light)');
    mediaListener = () => {
      if (preference !== 'system' || !publicNow) return;
      const resolved = resolveTheme();
      onThemeChange?.(resolved);
    };
    mediaQuery.addEventListener?.('change', mediaListener);
  }
  observeLanding();
  return { language: nextLanguage, theme: resolveTheme(), preference };
}
export function sync({ screen, language, theme, reducedMotion }) {
  publicNow = PUBLIC_SCREENS.has(screen);
  if (publicNow) document.documentElement.dataset.uiScope = 'hyatin-public';
  else delete document.documentElement.dataset.uiScope;
  if (publicNow && preference === 'system' && theme !== resolveTheme() && onThemeChange?.(resolveTheme())) return;
  themeState = theme;
  reducedState = reducedMotion;
  decorateHeader();
  if (publicNow) observeLanding();
}
export function saveLanguage(language) {
  if (['en', 'zh'].includes(language)) writeStorage(STORAGE_LOCALE, language);
}
export function saveTheme(theme) {
  if (!['light', 'dark', 'system'].includes(theme)) return;
  preference = theme;
  writeStorage(STORAGE_THEME, theme);
}
export function preferenceValue() {
  return preference;
}
