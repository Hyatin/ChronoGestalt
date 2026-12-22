/* First-paint theme/scope initialization. Classic blocking same-origin head script
   (no inline script, no CSP relaxation). Keeps Mainweb localStorage compatibility. */
(function () {
  var root = document.documentElement;
  try {
    var stored = null;
    var locale = null;
    try {
      stored = localStorage.getItem('theme');
      locale = localStorage.getItem('locale');
    } catch (error) {}
    var resolved = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    root.dataset.theme = resolved;
    root.dataset.uiScope = 'hyatin-public';
    if (locale === 'en' || locale === 'zh') root.lang = locale;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.dataset.motion = 'reduced';
  } catch (error) {
    root.dataset.theme = 'dark';
    root.dataset.uiScope = 'hyatin-public';
  }
})();
