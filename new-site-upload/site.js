(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var press = function (list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', String(b === on)); }); };
  document.documentElement.classList.add('js');

  // Homepage headline: one word at a time, on its own line.
  var word = $('.word');
  if (word) {
    var words = word.dataset.words.split('|'), at = 0;
    setInterval(function () {
      if (calm.matches || document.hidden) return;
      at = (at + 1) % words.length;
      word.textContent = words[at];
      word.classList.remove('swap'); void word.offsetWidth; word.classList.add('swap');
    }, 2600);
  }

  // Homepage numbers count up once. The final values are already in the page.
  if (!calm.matches) $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, from = performance.now(), final = el.textContent;
    (function step(now) {
      var p = Math.min(1, Math.max(0, (now - from) / 1300));
      el.textContent = p === 1 ? final : (el.dataset.before || '') + Math.round(end * (1 - Math.pow(1 - p, 3))) + (el.dataset.after || '');
      if (p < 1) requestAnimationFrame(step);
    })(from);
    setTimeout(function () { el.textContent = final; }, 1600);
  });

  // Homepage filters.
  var chips = $('.chips'), grid = $('#cards');
  if (chips) {
    chips.hidden = false;
    var buttons = $$('button', chips);
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var kind = b.dataset.filter, count = 0;
        press(buttons, b);
        $$('.card', grid).forEach(function (c) { c.hidden = kind !== 'all' && c.dataset.kind !== kind; if (!c.hidden) count++; });
        grid.className = kind === 'all' ? 'grid' : 'grid few' + (kind === 'win' ? ' pairs' : '');
        void grid.offsetWidth; grid.classList.add('fade');
        $('#shown').textContent = count + ' shown';
      });
    });
  }

  // Case studies: full story or 30-second version.
  var story = $('#story');
  if (story) {
    var reading = $('.reading'), reads = $$('button', reading);
    reading.hidden = false;
    reads.forEach(function (b) { b.addEventListener('click', function () { press(reads, b); story.dataset.show = b.dataset.read; }); });
    $('#more').addEventListener('click', function () {
      var full = $('[data-read=full]', reading);
      full.click(); full.focus({ preventScroll: true });
      reading.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  // Before and After: both pages share one spot, so flipping keeps your place.
  var compare = $('#compare');
  if (compare) {
    var flip = $('.flip', compare), sides = $$('button', flip);
    flip.hidden = false; compare.dataset.side = 'after';
    $$('img', compare).forEach(function (i) { i.loading = 'eager'; });
    sides.forEach(function (b) { b.addEventListener('click', function () { press(sides, b); compare.dataset.side = b.dataset.side; }); });
  }

  // About timeline: the line fills and the year changes as you scroll.
  var rail = $('#rail');
  if (rail) {
    var button = $('#motion'), stops = $$('ol > li', rail), fill = $('#fill'), off = false, waiting = false;
    var draw = function () {
      waiting = false;
      var vh = innerHeight, r = rail.getBoundingClientRect(), line = vh * 0.55, still = off || calm.matches, active = 0;
      fill.style.transform = 'scaleY(' + (still ? 1 : Math.max(0, Math.min(1, (line - r.top) / r.height))) + ')';
      stops.forEach(function (s, i) { if (s.getBoundingClientRect().top <= line) active = i; });
      stops.forEach(function (s, i) { s.classList.toggle('on', still || i <= active); });
      $('#year').textContent = stops[active].dataset.year; $('#place').textContent = stops[active].dataset.place;
    };
    var ask = function () { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
    button.hidden = calm.matches;
    button.addEventListener('click', function () { off = !off; button.textContent = off ? 'Turn motion on' : 'Turn motion off'; draw(); });
    calm.addEventListener('change', function () { button.hidden = calm.matches; ask(); });
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
  }
})();
