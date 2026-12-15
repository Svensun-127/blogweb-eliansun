(function () {
  var html = document.documentElement;
  var toggle = document.getElementById('theme-toggle');

  if (!toggle) return;

  /* 用户未选定主题时，跟随系统主题变化。 */
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    var saved = localStorage.getItem('elian-theme');
    if (saved === 'dark' || saved === 'light') return;
    setTheme(e.matches ? 'dark' : 'light');
  });

  toggle.addEventListener('click', function () {
    var current = html.dataset.theme;
    var next = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('elian-theme', next);
  });

  function setTheme(theme) {
    html.classList.add('theme-switching');
    html.dataset.theme = theme;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        html.classList.remove('theme-switching');
      });
    });
  }
})();
