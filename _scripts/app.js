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
