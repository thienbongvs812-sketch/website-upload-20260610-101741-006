(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  ready(function () {
    var toggle = document.querySelector("[data-mobile-toggle]");
    var nav = document.querySelector("[data-nav]");

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        nav.classList.toggle("is-open");
      });
    }

    document.querySelectorAll("[data-hero]").forEach(function (hero) {
      var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
      var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
      var index = 0;

      function show(nextIndex) {
        if (!slides.length) {
          return;
        }

        index = (nextIndex + slides.length) % slides.length;
        slides.forEach(function (slide, slideIndex) {
          slide.classList.toggle("is-active", slideIndex === index);
        });
        dots.forEach(function (dot, dotIndex) {
          dot.classList.toggle("is-active", dotIndex === index);
        });
      }

      dots.forEach(function (dot, dotIndex) {
        dot.addEventListener("click", function () {
          show(dotIndex);
        });
      });

      show(0);

      if (slides.length > 1) {
        window.setInterval(function () {
          show(index + 1);
        }, 5200);
      }
    });

    document.querySelectorAll("[data-filter-scope]").forEach(function (scope) {
      var search = scope.querySelector("[data-filter-search]");
      var type = scope.querySelector("[data-filter-type]");
      var region = scope.querySelector("[data-filter-region]");
      var year = scope.querySelector("[data-filter-year]");
      var cards = Array.prototype.slice.call(scope.querySelectorAll("[data-card]"));
      var empty = scope.querySelector("[data-empty]");

      function normalized(value) {
        return String(value || "").trim().toLowerCase();
      }

      function applyFilters() {
        var query = normalized(search && search.value);
        var selectedType = normalized(type && type.value);
        var selectedRegion = normalized(region && region.value);
        var selectedYear = normalized(year && year.value);
        var visible = 0;

        cards.forEach(function (card) {
          var haystack = normalized(card.getAttribute("data-title") + " " + card.getAttribute("data-tags") + " " + card.getAttribute("data-genre") + " " + card.getAttribute("data-region"));
          var matchesQuery = !query || haystack.indexOf(query) !== -1;
          var matchesType = !selectedType || normalized(card.getAttribute("data-type")).indexOf(selectedType) !== -1;
          var matchesRegion = !selectedRegion || normalized(card.getAttribute("data-region")).indexOf(selectedRegion) !== -1;
          var matchesYear = !selectedYear || normalized(card.getAttribute("data-year")) === selectedYear;
          var isVisible = matchesQuery && matchesType && matchesRegion && matchesYear;

          card.classList.toggle("hidden-card", !isVisible);

          if (isVisible) {
            visible += 1;
          }
        });

        if (empty) {
          empty.classList.toggle("is-visible", visible === 0);
        }
      }

      [search, type, region, year].forEach(function (control) {
        if (control) {
          control.addEventListener("input", applyFilters);
          control.addEventListener("change", applyFilters);
        }
      });
    });

    document.querySelectorAll("[data-player]").forEach(function (shell) {
      var video = shell.querySelector("video");
      var trigger = shell.querySelector("[data-play-trigger]");
      var hls = null;
      var started = false;

      function startPlayback() {
        if (!video) {
          return;
        }

        var stream = video.getAttribute("data-stream");

        if (!stream) {
          return;
        }

        if (!started) {
          if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = stream;
          } else if (window.Hls && window.Hls.isSupported()) {
            hls = new window.Hls({
              enableWorker: true,
              lowLatencyMode: true,
              backBufferLength: 90
            });
            hls.loadSource(stream);
            hls.attachMedia(video);
          } else {
            video.src = stream;
          }

          started = true;
          shell.classList.add("is-playing");
          video.setAttribute("controls", "controls");
        }

        var promise = video.play();

        if (promise && typeof promise.catch === "function") {
          promise.catch(function () {});
        }
      }

      if (trigger) {
        trigger.addEventListener("click", startPlayback);
      }

      if (video) {
        video.addEventListener("click", function () {
          if (!started) {
            startPlayback();
          }
        });
      }

      window.addEventListener("beforeunload", function () {
        if (hls) {
          hls.destroy();
        }
      });
    });
  });
})();
