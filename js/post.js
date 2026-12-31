// Shows a post from the posts/ folder: post.html?src=../posts/hello.md

(function () {
  var box = document.getElementById('post');
  var src = new URLSearchParams(location.search).get('src') || '';

  function say(text) {
    var p = document.createElement('p');
    p.textContent = text;
    box.replaceChildren(p);
  }

  // Only files from our own posts/ folder. Without this check, a link could
  // make this page load and run something from another website.
  if (!/^\.\.\/posts\/[\w-]+\.md$/.test(src)) {
    say('there’s no post at this link. all the writing is on the writing page.');
    return;
  }

  fetch(src)
    .then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.text();
    })
    .then(function (text) {
      box.innerHTML = window.marked.parse(text);
      var h1 = box.querySelector('h1');
      if (h1) document.title = h1.textContent + ' – ojas prabhune';
    })
    .catch(function () {
      say('this post didn’t load. try refreshing the page.');
    });
})();
