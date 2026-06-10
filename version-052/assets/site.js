(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function normalize(value) {
    return (value || '').toString().toLowerCase().trim();
  }

  function initMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var nav = document.querySelector('[data-mobile-nav]');
    if (!toggle || !nav) {
      return;
    }
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '×' : '☰';
    });
  }

  function initHero() {
    var hero = document.querySelector('[data-hero]');
    if (!hero) {
      return;
    }
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var thumbs = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-thumb]'));
    if (!slides.length) {
      return;
    }
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === current);
      });
      thumbs.forEach(function (thumb, i) {
        thumb.classList.toggle('active', i === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        show(parseInt(thumb.getAttribute('data-hero-thumb'), 10) || 0);
        start();
      });
    });

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function uniqueValues(cards, field) {
    var set = {};
    cards.forEach(function (card) {
      var value = card.getAttribute(field);
      if (value) {
        set[value] = true;
      }
    });
    return Object.keys(set).sort(function (a, b) {
      var na = parseInt(a, 10);
      var nb = parseInt(b, 10);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) {
        return nb - na;
      }
      return a.localeCompare(b, 'zh-Hans-CN');
    });
  }

  function fillSelect(select, values) {
    if (!select) {
      return;
    }
    values.forEach(function (value) {
      var option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function initFilters() {
    document.querySelectorAll('[data-filter-root]').forEach(function (root) {
      var section = root.parentElement || document;
      var cards = Array.prototype.slice.call(section.querySelectorAll('[data-card]'));
      if (!cards.length) {
        return;
      }
      var searchInput = root.querySelector('[data-search-input]');
      var yearSelect = root.querySelector('[data-year-filter]');
      var typeSelect = root.querySelector('[data-type-filter]');
      var resetButton = root.querySelector('[data-filter-reset]');
      var empty = root.querySelector('[data-empty]');

      fillSelect(yearSelect, uniqueValues(cards, 'data-year'));
      fillSelect(typeSelect, uniqueValues(cards, 'data-type'));

      function apply() {
        var keyword = normalize(searchInput && searchInput.value);
        var year = yearSelect ? yearSelect.value : '';
        var type = typeSelect ? typeSelect.value : '';
        var visibleCount = 0;

        cards.forEach(function (card) {
          var text = normalize([
            card.getAttribute('data-title'),
            card.getAttribute('data-year'),
            card.getAttribute('data-region'),
            card.getAttribute('data-type'),
            card.getAttribute('data-genre'),
            card.getAttribute('data-tags')
          ].join(' '));
          var matchKeyword = !keyword || text.indexOf(keyword) !== -1;
          var matchYear = !year || card.getAttribute('data-year') === year;
          var matchType = !type || card.getAttribute('data-type') === type;
          var visible = matchKeyword && matchYear && matchType;
          card.hidden = !visible;
          if (visible) {
            visibleCount += 1;
          }
        });

        if (empty) {
          empty.hidden = visibleCount !== 0;
        }
      }

      if (searchInput) {
        searchInput.addEventListener('input', apply);
      }
      if (yearSelect) {
        yearSelect.addEventListener('change', apply);
      }
      if (typeSelect) {
        typeSelect.addEventListener('change', apply);
      }
      if (resetButton) {
        resetButton.addEventListener('click', function () {
          if (searchInput) {
            searchInput.value = '';
          }
          if (yearSelect) {
            yearSelect.value = '';
          }
          if (typeSelect) {
            typeSelect.value = '';
          }
          apply();
        });
      }
      apply();
    });
  }

  ready(function () {
    initMenu();
    initHero();
    initFilters();
  });
})();
