// Phones: wrapping must be uniform. If the lines of a verse would wrap unevenly (some break, some do not,
// or they break into different numbers of rows), shrink the verse slightly until they all match (floor 17px).
(function () {
  var mq = window.matchMedia('(max-width: 600px)');
  function rows(l) { return Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight)); }
  function fit() {
    var verses = Array.prototype.slice.call(document.querySelectorAll('.verse'));
    verses.forEach(function (v) { v.style.fontSize = ''; });
    if (!mq.matches) return;
    var lines = [];
    verses.forEach(function (v) { lines = lines.concat(Array.prototype.slice.call(v.querySelectorAll('.line:not(.line-label)'))); });
    var uniform = function () { var r = lines.map(rows); return r.every(function (x) { return x === r[0]; }); };
    if (!lines.length || uniform()) return;
    var start = parseFloat(getComputedStyle(verses[0]).fontSize), size = start;
    while (!uniform() && size > 17) {
      size -= 0.5;
      verses.forEach(function (v) { v.style.fontSize = size + 'px'; });
    }
    // Could not make it uniform: leave the verse exactly as designed.
    if (!uniform()) verses.forEach(function (v) { v.style.fontSize = ''; });
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
})();
