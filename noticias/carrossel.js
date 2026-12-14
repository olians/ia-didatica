'use strict';
(function () {
  var track = document.querySelector('.carousel-track');
  if (!track) return;
  var slides = Array.prototype.slice.call(track.children);
  var dotsBox = document.querySelector('.dots');
  var prev = document.querySelector('[data-carousel-prev]');
  var next = document.querySelector('[data-carousel-next]');
  var current = 0;
  var dots = slides.map(function (_, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ir para a notícia ' + (i + 1) + ' de ' + slides.length);
    b.addEventListener('click', function () { go(i); });
    dotsBox.appendChild(b);
    return b;
  });
  function paint() {
    dots.forEach(function (d, i) {
      if (i === current) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  }
  function go(i) {
    current = Math.max(0, Math.min(slides.length - 1, i));
    slides[current].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    paint();
  }
  prev.addEventListener('click', function () { go(current - 1); });
  next.addEventListener('click', function () { go(current + 1); });
  var ticking = false;
  track.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var best = 0, bestDist = Infinity;
      slides.forEach(function (s, i) {
        var dist = Math.abs(s.offsetLeft - track.scrollLeft - track.offsetLeft);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      current = best;
      paint();
      ticking = false;
    });
  });
  paint();
})();
