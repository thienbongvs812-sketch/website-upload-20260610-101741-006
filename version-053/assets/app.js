(function () {
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function textOf(card) {
    return ((card.getAttribute('data-title') || '') + ' ' + (card.getAttribute('data-meta') || '')).toLowerCase();
  }

  function applyFilter(area) {
    var input = qs('[data-filter-input]', area);
    var grid = qs('[data-movie-grid]') || area.parentElement.querySelector('[data-movie-grid]');
    var empty = qs('[data-no-results]') || area.parentElement.querySelector('[data-no-results]');
    if (!grid) {
      return;
    }
    var activeChip = qs('.filter-chip.is-active', area);
    var chipValue = activeChip ? activeChip.getAttribute('data-filter').toLowerCase() : '';
    var query = input ? input.value.trim().toLowerCase() : '';
    var visible = 0;
    qsa('[data-title]', grid).forEach(function (card) {
      var value = textOf(card);
      var ok = (!query || value.indexOf(query) !== -1) && (!chipValue || value.indexOf(chipValue) !== -1);
      card.style.display = ok ? '' : 'none';
      if (ok) {
        visible += 1;
      }
    });
    if (empty) {
      empty.classList.toggle('is-visible', visible === 0);
    }
  }

  function initMenu() {
    var button = qs('.menu-toggle');
    var nav = qs('#siteNav');
    if (!button || !nav) {
      return;
    }
    button.addEventListener('click', function () {
      nav.classList.toggle('is-open');
    });
  }

  function initHero() {
    var hero = qs('[data-hero]');
    if (!hero) {
      return;
    }
    var slides = qsa('[data-hero-slide]', hero);
    var dots = qsa('[data-hero-dot]', hero);
    var prev = qs('.hero-prev', hero);
    var next = qs('.hero-next', hero);
    var current = 0;
    var timer;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
      });
    }
    function start() {
      stop();
      timer = setInterval(function () {
        show(current + 1);
      }, 5200);
    }
    function stop() {
      if (timer) {
        clearInterval(timer);
      }
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        show(i);
        start();
      });
    });
    if (prev) {
      prev.addEventListener('click', function () {
        show(current - 1);
        start();
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        show(current + 1);
        start();
      });
    }
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function initFilters() {
    qsa('[data-filter-area]').forEach(function (area) {
      var input = qs('[data-filter-input]', area);
      if (input) {
        input.addEventListener('input', function () {
          applyFilter(area);
        });
      }
      qsa('.filter-chip', area).forEach(function (chip) {
        chip.addEventListener('click', function () {
          qsa('.filter-chip', area).forEach(function (item) {
            item.classList.remove('is-active');
          });
          chip.classList.add('is-active');
          applyFilter(area);
        });
      });
    });
  }

  function initSearchPage() {
    var params = new URLSearchParams(window.location.search);
    var q = params.get('q') || '';
    var searchInput = qs('[data-search-page-input]');
    var filterInput = qs('[data-filter-input]');
    var area = qs('[data-filter-area]');
    if (searchInput && q) {
      searchInput.value = q;
    }
    if (filterInput && q) {
      filterInput.value = q;
    }
    if (area) {
      applyFilter(area);
    }
  }

  function activatePlayer(box) {
    var video = qs('video', box);
    var cover = qs('.player-cover', box);
    if (!video) {
      return;
    }
    var stream = video.getAttribute('data-stream');
    if (!stream) {
      return;
    }
    function playVideo() {
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {});
      }
    }
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      if (!video.src) {
        video.src = stream;
      }
      video.controls = true;
      playVideo();
    } else if (window.Hls && window.Hls.isSupported()) {
      if (!video._hlsReady) {
        var hls = new window.Hls({ enableWorker: true });
        hls.loadSource(stream);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
          playVideo();
        });
        video._hlsReady = true;
        video._hlsObject = hls;
      } else {
        playVideo();
      }
      video.controls = true;
    } else {
      if (!video.src) {
        video.src = stream;
      }
      video.controls = true;
      playVideo();
    }
    if (cover) {
      cover.classList.add('is-hidden');
    }
  }

  function initPlayers() {
    qsa('[data-player]').forEach(function (box) {
      var cover = qs('.player-cover', box);
      var video = qs('video', box);
      if (cover) {
        cover.addEventListener('click', function () {
          activatePlayer(box);
        });
      }
      if (video) {
        video.addEventListener('click', function () {
          if (!video.src) {
            activatePlayer(box);
          }
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initHero();
    initFilters();
    initSearchPage();
    initPlayers();
  });
})();
