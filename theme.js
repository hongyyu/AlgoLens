/* The light and dark button, on every page. A page needs this script first in its <head>, so a saved choice is there
   before anything is drawn, and <button class="theme" type="button" hidden></button> where the button goes.
   The colours themselves are light-dark() pairs in the css files. A page that draws more than css listens for "themechange". */
const theme = (() => {
  const KEEP = 'algolens-theme', SYSTEM = '(prefers-color-scheme: dark)', root = document.documentElement, system = matchMedia(SYSTEM);
  const SUN = 'M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 1 0 0-7.2zM12 2.8v1M12 20.2v1M2.8 12h1M20.2 12h1M5.5 5.5l.7.7M17.8 17.8l.7.7M5.5 18.5l.7-.7M17.8 6.2l.7-.7', MOON = 'M19.6 14.2A7.6 7.6 0 0 1 9.8 4.4a8 8 0 1 0 9.8 9.8z';
  let choice = '', shown;                              // 'light', 'dark', or '' to follow the system

  const isDark = () => choice ? choice === 'dark' : system.matches;
  const recall = () => { try { const c = localStorage.getItem(KEEP); choice = c === 'light' || c === 'dark' ? c : ''; } catch { /* storage can be off */ } };
  const remember = () => { try { choice ? localStorage.setItem(KEEP, choice) : localStorage.removeItem(KEEP); } catch { /* it still works on this page */ } };

  function apply() {
    const dark = isDark(), flips = shown !== undefined && shown !== dark, still = document.createElement('style');
    still.textContent = '*,*::before,*::after{transition:none!important}';
    if (flips) root.append(still);                     // or the few things that fade would trail behind the rest
    root.style.colorScheme = choice;
    if (flips) { root.offsetWidth; still.remove(); }
    shown = dark;
    if (flips) dispatchEvent(new Event('themechange'));
    document.querySelectorAll('.theme').forEach(b => {
      b.innerHTML ||= '<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>';
      b.querySelector('path').setAttribute('d', dark ? SUN : MOON);
      b.title = `Switch to ${dark ? 'light' : 'dark'}`;
      b.setAttribute('aria-label', b.title);
      b.hidden = false;
    });
    document.querySelectorAll('source[data-dark]').forEach(pick);
  }

  // a picture with a light and a dark version: the wrong one is hidden while the other loads
  function pick(source) {
    const img = source.parentElement.querySelector('img'), next = new Image(), want = () => choice ? isDark() ? 'all' : 'not all' : SYSTEM;
    if (source.media === want()) return;
    img.style.opacity = 0;
    next.src = isDark() ? source.srcset : img.src;
    next.decode().catch(() => {}).then(() => { source.media = want(); img.style.opacity = ''; });
  }

  document.addEventListener('click', e => {
    if (!e.target.closest('.theme')) return;
    const next = isDark() ? 'light' : 'dark';
    choice = next === (system.matches ? 'dark' : 'light') ? '' : next;      // back to what the system shows means following it again
    remember();
    apply();
  });
  system.addEventListener('change', apply);
  addEventListener('storage', e => { if (e.key === KEEP || e.key === null) { recall(); apply(); } });      // changed in another tab
  addEventListener('pageshow', e => { if (e.persisted) { recall(); apply(); } });                          // or on the page we came back from
  document.addEventListener('readystatechange', apply);                                                    // the button exists now
  recall();
  apply();
  return { get dark() { return isDark(); } };
})();
