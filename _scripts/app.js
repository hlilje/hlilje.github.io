const menu = document.getElementById('responsive-menu');
const bar = document.querySelector('.title-bar');
const toggle = bar.querySelector('button');
// Match Foundation’s default medium breakpoint.
const desktop = window.matchMedia('(min-width: 40em)');

function setExpanded(expanded) {
  menu.hidden = !expanded;
  toggle.setAttribute('aria-expanded', String(expanded));
}

function syncLayout() {
  bar.hidden = desktop.matches;
  setExpanded(desktop.matches);
}

toggle.addEventListener('click', () => setExpanded(menu.hidden));
bar.closest('header').addEventListener('keydown', event => {
  if (event.key === 'Escape' && !desktop.matches && !menu.hidden) {
    setExpanded(false);
    toggle.focus();
  }
});
desktop.addEventListener('change', syncLayout);
syncLayout();

document.addEventListener('DOMContentLoaded', () => {
  const promptBar = document.getElementById('analytics');
  if (promptBar) setupAnalytics(promptBar);
});

function setupAnalytics(promptBar) {
  const id = promptBar.dataset.id;
  const settings = document.getElementById('analytics-settings');
  const key = 'analytics-choice';
  let choice;
  try {
    choice = localStorage.getItem(key);
  } catch {
    // Storage may be blocked. Keep the choice on this page only.
  }

  function enable() {
    if (!id) return;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(script);
  }

  // Reserve the actual bar height as text wraps or the visitor zooms.
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--analytics-height', promptBar.offsetHeight + 'px');
  }).observe(promptBar, { box: 'border-box' });

  settings.hidden = false;
  promptBar.hidden = choice === 'allow' || choice === 'decline';
  if (choice === 'allow') enable();

  let fromFooter = false;
  settings.addEventListener('click', () => {
    fromFooter = true;
    promptBar.hidden = false;
    promptBar.querySelector('button').focus();
  });

  promptBar.addEventListener('click', event => {
    const next = event.target.closest('button')?.value;
    if (!next) return;
    promptBar.hidden = true;
    if (fromFooter) settings.focus({ preventScroll: true });
    fromFooter = false;
    if (next === 'close' || next === choice) return;
    try {
      localStorage.setItem(key, next);
    } catch {
      // The next page will ask again.
    }
    const wasEnabled = choice === 'allow';
    choice = next;
    if (choice === 'allow') enable();
    else if (wasEnabled && id) {
      window['ga-disable-' + id] = true;
      for (const cookie of document.cookie.split('; ')) {
        const name = cookie.split('=')[0];
        if (/^_ga(_|$)/.test(name)) {
          document.cookie = name + '=; Max-Age=0; Path=/';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
        }
      }
      location.reload();
    }
  });

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) location.reload();
  });
}
