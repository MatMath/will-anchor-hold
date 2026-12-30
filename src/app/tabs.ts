import { $ } from './context';

/** Calculator / Research tabs. The tab lives in the URL (#research), so it can be linked to and Back works. */

const showTab = (): void => {
  const research = location.hash === '#research';
  $('#view-research').hidden = !research;
  $('#view-calculator').hidden = research;
  $('#calc-actions').hidden = research;
  for (const a of document.querySelectorAll<HTMLAnchorElement>('.tabs a')) {
    if ((a.hash === '#research') === research) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
};

export function bindTabs(): void {
  window.addEventListener('hashchange', () => {
    showTab();
    window.scrollTo(0, 0);
  });
  showTab();
}
