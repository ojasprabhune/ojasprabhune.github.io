// Moves between the front page and the pages with the drifting name without a
// real page load, so the name and the sound carry straight on. Only the words
// are swapped. Every page still works on its own if this file isn't here.

(function () {
  var PAGES = /^\/(index\.html|pages\/(crochet|photography|writing)\.html)?$/;
  var loaded = {}, here = location.pathname, asked = 0;

  function get(url) {
    var path = url.pathname;
    if (!loaded[path]) {
      loaded[path] = fetch(path).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.text();
      });
      loaded[path].catch(function () { delete loaded[path]; });
    }
    return loaded[path];
  }

  // The link under the pointer, if it goes somewhere this file can swap to.
  function target(e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return null;
    var url = new URL(link.href);
    return url.origin === location.origin && PAGES.test(url.pathname) ? url : null;
  }

  // What stays on screen the whole time.
  function stays(el) { return el.matches('.name, .bumps, .sound, script'); }

  function go(url, push) {
    var mine = ++asked;
    get(url).then(function (html) {
      if (mine !== asked) return; // Something else was clicked meanwhile.
      var next = new DOMParser().parseFromString(html, 'text/html');
      var name = document.querySelector('.name'), nextName = next.querySelector('.name');
      if (!nextName) throw new Error('not one of ours');
      // First, so the new page's links and photos are looked up from its address.
      if (push) history.pushState(null, '', url.href);
      here = url.pathname;

      Array.from(document.body.children).forEach(function (el) { if (!stays(el)) el.remove(); });
      Array.from(next.body.children).forEach(function (el) {
        if (!stays(el)) document.body.insertBefore(document.adoptNode(el), document.querySelector('.bumps'));
      });
      document.body.className = next.body.className;
      document.title = next.title;
      if (nextName.hasAttribute('aria-hidden')) name.setAttribute('aria-hidden', 'true');
      else name.removeAttribute('aria-hidden');
      scrollTo(0, 0);
      // So the keyboard and screen readers start from the new page too.
      var main = document.querySelector('main');
      main.tabIndex = -1;
      main.style.outline = 'none';
      main.focus({ preventScroll: true });
      dispatchEvent(new Event('newpage'));
    }).catch(function () { if (mine === asked) location.href = url.href; });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var url = target(e);
    if (!url || (url.pathname === location.pathname && url.hash)) return;
    e.preventDefault();
    go(url, url.pathname !== location.pathname);
  });

  // Fetched as soon as the pointer is over the link, so the click is instant.
  document.addEventListener('pointerover', function (e) {
    var url = target(e);
    if (url) get(url).catch(function () {});
  });

  // The browser's own back and forward buttons.
  addEventListener('popstate', function () {
    if (location.pathname === here) return;
    if (PAGES.test(location.pathname)) go(new URL(location.href), false);
    else location.reload();
  });
})();
