(function () {
  "use strict";

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  function setupMobileMenu() {
    var button = qs("[data-mobile-menu]");
    var nav = qs("[data-mobile-nav]");

    if (!button || !nav) {
      return;
    }

    button.addEventListener("click", function () {
      nav.classList.toggle("is-open");
    });
  }

  function setupHero() {
    var hero = qs("[data-hero]");

    if (!hero) {
      return;
    }

    var slides = qsa("[data-hero-slide]", hero);
    var dots = qsa("[data-hero-dot]", hero);
    var activeIndex = 0;
    var timer = null;

    function activate(index) {
      activeIndex = (index + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === activeIndex);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === activeIndex);
      });
    }

    function start() {
      if (timer || slides.length < 2) {
        return;
      }

      timer = window.setInterval(function () {
        activate(activeIndex + 1);
      }, 5200);
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        activate(Number(dot.getAttribute("data-hero-dot")) || 0);
        window.clearInterval(timer);
        timer = null;
        start();
      });
    });

    start();
  }

  function setupStaticFilters() {
    var grid = qs("[data-filter-grid]");
    var input = qs("[data-filter-input]");
    var buttons = qsa("[data-filter-value]");

    if (!grid || !input) {
      return;
    }

    var activeValue = "";
    var cards = qsa("[data-card]", grid);

    function filterCards() {
      var keyword = normalize(input.value);
      var value = normalize(activeValue);
      var visibleCount = 0;

      cards.forEach(function (card) {
        var haystack = normalize(card.getAttribute("data-title") + " " + card.getAttribute("data-meta"));
        var keywordMatched = !keyword || haystack.indexOf(keyword) !== -1;
        var valueMatched = !value || haystack.indexOf(value) !== -1;
        var visible = keywordMatched && valueMatched;

        card.classList.toggle("is-hidden", !visible);

        if (visible) {
          visibleCount += 1;
        }
      });
    }

    input.addEventListener("input", filterCards);

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        buttons.forEach(function (item) {
          item.classList.remove("is-active");
        });
        button.classList.add("is-active");
        activeValue = button.getAttribute("data-filter-value") || "";
        filterCards();
      });
    });
  }

  function createSearchCard(movie) {
    var tags = (movie.tags || []).slice(0, 4).map(function (tag) {
      return '<span class="tag-chip">' + escapeHtml(tag) + '</span>';
    }).join("");

    return '' +
      '<article class="movie-card">' +
      '  <a class="movie-cover" href="' + escapeHtml(movie.url) + '" aria-label="观看' + escapeHtml(movie.title) + '">' +
      '    <img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
      '    <span class="play-float">▶</span>' +
      '  </a>' +
      '  <div class="movie-card-body">' +
      '    <div class="movie-meta-line">' +
      '      <span>' + escapeHtml(movie.region) + '</span>' +
      '      <span>' + escapeHtml(movie.year) + '</span>' +
      '      <span>' + escapeHtml(movie.type) + '</span>' +
      '    </div>' +
      '    <h3><a href="' + escapeHtml(movie.url) + '">' + escapeHtml(movie.title) + '</a></h3>' +
      '    <p>' + escapeHtml(movie.oneLine) + '</p>' +
      '    <div class="card-tags">' + tags + '</div>' +
      '  </div>' +
      '</article>';
  }

  function setupSearchPage() {
    var results = qs("#searchResults");
    var summary = qs("#searchSummary");
    var keywordInput = qs("#searchKeyword");
    var categorySelect = qs("#searchCategory");
    var typeSelect = qs("#searchType");

    if (!results || !summary || !keywordInput || !window.MOVIE_DATA) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var presetKeyword = params.get("q");

    if (presetKeyword) {
      keywordInput.value = presetKeyword;
    }

    function render() {
      var keyword = normalize(keywordInput.value);
      var category = normalize(categorySelect.value);
      var type = normalize(typeSelect.value);
      var matched = window.MOVIE_DATA.filter(function (movie) {
        var haystack = normalize([
          movie.title,
          movie.region,
          movie.type,
          movie.year,
          movie.genre,
          movie.oneLine,
          movie.summary,
          movie.categoryName,
          (movie.tags || []).join(" ")
        ].join(" "));
        var keywordMatched = !keyword || haystack.indexOf(keyword) !== -1;
        var categoryMatched = !category || normalize(movie.categoryId) === category;
        var typeMatched = !type || normalize(movie.type).indexOf(type) !== -1;

        return keywordMatched && categoryMatched && typeMatched;
      });

      summary.textContent = "共找到 " + matched.length + " 部影片；当前显示前 " + Math.min(matched.length, 120) + " 部。";
      results.innerHTML = matched.slice(0, 120).map(createSearchCard).join("");
    }

    [keywordInput, categorySelect, typeSelect].forEach(function (element) {
      element.addEventListener("input", render);
      element.addEventListener("change", render);
    });

    render();
  }

  function setupPlayers() {
    qsa("[data-player]").forEach(function (stage) {
      var video = qs("video", stage);
      var button = qs("[data-play-button]", stage);
      var message = qs("[data-video-message]", stage);
      var source = video ? video.getAttribute("data-src") : "";
      var hlsInstance = null;

      if (!video || !button || !source) {
        return;
      }

      function setMessage(text) {
        if (message) {
          message.textContent = text || "";
        }
      }

      function attachSource() {
        if (video.getAttribute("src") || hlsInstance) {
          return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = source;
          return;
        }

        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: false
          });
          hlsInstance.loadSource(source);
          hlsInstance.attachMedia(video);
          hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
            if (data && data.fatal) {
              setMessage("播放源暂时无法加载，请稍后重试或更换浏览器。错误：" + data.type);
            }
          });
          return;
        }

        video.src = source;
      }

      button.addEventListener("click", function () {
        attachSource();
        video.controls = true;
        stage.classList.add("is-playing");
        setMessage("正在加载播放源...");

        var promise = video.play();

        if (promise && typeof promise.then === "function") {
          promise.then(function () {
            setMessage("");
          }).catch(function () {
            setMessage("浏览器阻止了自动播放，请再次点击视频播放按钮。 ");
            stage.classList.remove("is-playing");
          });
        }
      });

      video.addEventListener("playing", function () {
        stage.classList.add("is-playing");
        setMessage("");
      });

      video.addEventListener("pause", function () {
        if (!video.ended) {
          stage.classList.remove("is-playing");
        }
      });
    });
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>'"]/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;"
      }[character];
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupMobileMenu();
    setupHero();
    setupStaticFilters();
    setupSearchPage();
    setupPlayers();
  });
})();
