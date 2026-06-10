(function () {
  var menuButton = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.querySelector('[data-mobile-nav]');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      mobileNav.classList.toggle('is-open');
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
  var currentSlide = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('is-active', slideIndex === currentSlide);
    });

    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('is-active', dotIndex === currentSlide);
    });
  }

  dots.forEach(function (dot, index) {
    dot.addEventListener('click', function () {
      showSlide(index);
    });
  });

  if (slides.length > 1) {
    window.setInterval(function () {
      showSlide(currentSlide + 1);
    }, 6200);
  }

  var searchInput = document.querySelector('[data-search-input]');
  var filterFields = Array.prototype.slice.call(document.querySelectorAll('[data-filter-field]'));
  var cardList = document.querySelector('[data-card-list]');
  var emptyState = document.querySelector('[data-empty-state]');

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function filterCards() {
    if (!cardList) {
      return;
    }

    var query = normalize(searchInput ? searchInput.value : '');
    var filters = {};

    filterFields.forEach(function (field) {
      filters[field.getAttribute('data-filter-field')] = normalize(field.value);
    });

    var visibleCount = 0;
    var cards = Array.prototype.slice.call(cardList.children);

    cards.forEach(function (card) {
      var haystack = normalize([
        card.getAttribute('data-title'),
        card.getAttribute('data-region'),
        card.getAttribute('data-year'),
        card.getAttribute('data-genre'),
        card.getAttribute('data-type'),
        card.textContent
      ].join(' '));

      var matchesQuery = !query || haystack.indexOf(query) !== -1;
      var matchesFilters = true;

      Object.keys(filters).forEach(function (key) {
        if (!filters[key]) {
          return;
        }

        var value = normalize(card.getAttribute('data-' + key));
        if (value !== filters[key]) {
          matchesFilters = false;
        }
      });

      var isVisible = matchesQuery && matchesFilters;
      card.style.display = isVisible ? '' : 'none';
      if (isVisible) {
        visibleCount += 1;
      }
    });

    if (emptyState) {
      emptyState.classList.toggle('is-visible', visibleCount === 0);
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterCards);
  }

  filterFields.forEach(function (field) {
    field.addEventListener('change', filterCards);
  });

  function startPlayer(player) {
    var video = player.querySelector('video');
    var src = player.getAttribute('data-video-src');

    if (!video || !src) {
      return;
    }

    player.classList.add('is-playing');
    video.controls = true;

    if (!video.getAttribute('data-loaded')) {
      video.setAttribute('data-loaded', 'true');

      if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });

        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
          var playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {});
          }
        });
      } else {
        video.src = src;
        var directPlay = video.play();
        if (directPlay && typeof directPlay.catch === 'function') {
          directPlay.catch(function () {});
        }
      }
    } else {
      var replay = video.play();
      if (replay && typeof replay.catch === 'function') {
        replay.catch(function () {});
      }
    }
  }

  Array.prototype.slice.call(document.querySelectorAll('.js-player')).forEach(function (player) {
    var cover = player.querySelector('.player-cover');
    var video = player.querySelector('video');

    if (cover) {
      cover.addEventListener('click', function () {
        startPlayer(player);
      });
    }

    if (video) {
      video.addEventListener('click', function () {
        if (!video.getAttribute('data-loaded')) {
          startPlayer(player);
        }
      });
    }
  });
})();
