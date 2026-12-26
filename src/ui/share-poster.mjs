export const posterRoles = Object.freeze([
  'ACTIVITY', 'CLARITY', 'FLOW', 'HARMONY', 'INSUFFICIENT',
  'MINIMAL', 'MIXED', 'MOMENTUM', 'RHYTHM', 'SIGNAL'
]);
const directories = Object.freeze({zh: 'chposters', en: 'enposters'});

export function posterFor(role, language) {
  if (!posterRoles.includes(role) || !Object.hasOwn(directories, language)) {
    throw new Error('Unknown poster role or language');
  }
  return {
    path: `report/posters/${directories[language]}/ChronoGestalt_${role}.png`,
    filename: `ChronoGestalt-${role}-${language}.png`
  };
}

export const posterAssets = Object.freeze(posterRoles.flatMap(role =>
  Object.keys(directories).map(language => posterFor(role, language).path)
));

let sharing = false;

export function mountSharePoster(host, trigger, role, language, name, initiallyOpen) {
  const {path, filename} = posterFor(role, language);
  const url = new URL('../' + path, import.meta.url).href;
  const tr = (zh, en) => language === 'zh' ? zh : en;
  const panel = document.createElement('section');
  panel.className = 'share-poster';
  panel.id = 'share-poster';
  panel.hidden = true;
  trigger.parentElement.after(panel);
  trigger.textContent = tr('查看分享海报', 'View share poster');
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.disabled = false;
  let close;

  function open() {
    const controller = new AbortController();
    const active = () => panel.isConnected && !controller.signal.aborted;
    const observer = new MutationObserver(() => { if (!panel.isConnected) close(); });
    observer.observe(host, {childList: true});

    close = () => {
      controller.abort();
      observer.disconnect();
      image.onload = null;
      image.onerror = null;
      image.removeAttribute('src');
      panel.replaceChildren();
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.textContent = tr('查看分享海报', 'View share poster');
      close = undefined;
    };
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    trigger.textContent = tr('收起分享海报', 'Hide share poster');

    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = tr('正在加载海报…', 'Loading poster…');
    panel.append(status);
    const image = document.createElement('img');
    image.width = 1080;
    image.height = 1920;
    image.alt = tr(`${name}分享海报`, `${name} share poster`);
    image.hidden = true;
    image.decoding = 'async';
    panel.append(image);
    const controls = document.createElement('div');
    controls.className = 'actions poster-actions';
    panel.append(controls);

    function button(text, action) {
      const element = document.createElement('button');
      element.type = 'button';
      element.className = 'secondary';
      element.textContent = text;
      element.onclick = action;
      controls.append(element);
      return element;
    }

    image.onerror = () => {
      if (!active()) return;
      image.remove();
      status.textContent = tr('海报加载失败，请重试。', 'Could not load the poster. Please try again.');
      button(tr('重试', 'Retry'), () => { close(); open(); });
    };
    image.onload = () => {
      if (!active()) return;
      image.hidden = false;
      status.textContent = '';
      let downloadLocked = false;
      button(tr('保存原始 PNG', 'Save original PNG'), () => {
        if (!active() || downloadLocked) return;
        downloadLocked = true;
        setTimeout(() => { downloadLocked = false; }, 750);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
      });
      const full = document.createElement('a');
      full.href = url;
      full.target = '_blank';
      full.rel = 'noopener';
      full.textContent = tr('打开完整图片', 'Open full image');
      controls.append(full);
      if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return;
      if (!navigator.canShare({files: [new File([], filename, {type: 'image/png'})]})) return;
      fetch(url, {signal: controller.signal}).then(response => {
        if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'image/png') {
          throw new Error('Poster unavailable');
        }
        return response.blob();
      }).then(blob => {
        if (!active()) return;
        const data = {files: [new File([blob], filename, {type: 'image/png'})]};
        if (!navigator.canShare(data)) return;
        const share = button(tr('分享 PNG', 'Share PNG'), async () => {
          if (!active() || sharing) return;
          sharing = true;
          share.disabled = true;
          status.textContent = '';
          try {
            await navigator.share(data);
          } catch (error) {
            if (active() && error.name !== 'AbortError') {
              status.textContent = tr('系统分享失败，你仍可保存或打开图片。', 'Sharing failed. You can still save or open the image.');
            }
          } finally {
            sharing = false;
            if (active()) share.disabled = false;
          }
        });
      }).catch(() => {
        if (active()) status.textContent = tr('无法准备文件分享，你仍可保存或打开图片。', 'Could not prepare file sharing. You can still save or open the image.');
      });
    };
    image.src = url;
  }

  trigger.onclick = () => { if (close) close(); else open(); };
  if (initiallyOpen) open();
}
