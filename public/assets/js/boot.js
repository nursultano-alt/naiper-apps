(function () {
  try {
    var saved = localStorage.getItem('naiper_apps_theme');
    var valid = saved === 'obsidian' || saved === 'sand' || saved === 'graphite';
    var theme = valid ? saved : 'obsidian';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'obsidian');
  }
})();
