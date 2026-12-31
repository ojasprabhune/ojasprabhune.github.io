// Opens and closes the words in the list.

(function () {
  function set(word, open) {
    word.setAttribute('aria-expanded', String(open));
    document.getElementById(word.getAttribute('aria-controls')).hidden = !open;
  }

  // Listens on the whole page, because pages.js swaps the list in and out.
  document.addEventListener('click', function (e) {
    var word = e.target.closest('button[aria-controls]');
    if (word) set(word, word.getAttribute('aria-expanded') !== 'true');
  });

  // A link like ojasprabhune.github.io/#cubing arrives with that word open.
  function fromLink() {
    document.querySelectorAll('button[aria-controls]').forEach(function (word) {
      if (location.hash === '#' + word.getAttribute('aria-controls')) set(word, true);
    });
  }
  fromLink();
  addEventListener('newpage', fromLink);
})();
