// Opens and closes the words in the list.

(function () {
  var words = document.querySelectorAll('button[aria-controls]');

  function set(word, open) {
    word.setAttribute('aria-expanded', String(open));
    document.getElementById(word.getAttribute('aria-controls')).hidden = !open;
  }

  words.forEach(function (word) {
    word.addEventListener('click', function () {
      set(word, word.getAttribute('aria-expanded') !== 'true');
    });
    // A link like ojasprabhune.github.io/#cubing arrives with that word open.
    if (location.hash === '#' + word.getAttribute('aria-controls')) set(word, true);
  });
})();
