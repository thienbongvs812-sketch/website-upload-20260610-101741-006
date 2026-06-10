(function () {
    var menuButton = document.querySelector('.mobile-menu-button');
    var mobileNav = document.querySelector('.mobile-nav');

    if (menuButton && mobileNav) {
        menuButton.addEventListener('click', function () {
            var opened = mobileNav.classList.toggle('open');
            menuButton.setAttribute('aria-expanded', opened ? 'true' : 'false');
            menuButton.textContent = opened ? '×' : '☰';
        });
    }

    var hero = document.querySelector('.hero');
    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('.hero-dot'));
        var index = 0;
        var timer = null;

        function showSlide(nextIndex) {
            if (!slides.length) {
                return;
            }
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('active', slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('active', dotIndex === index);
            });
        }

        function startHero() {
            stopHero();
            timer = window.setInterval(function () {
                showSlide(index + 1);
            }, 5200);
        }

        function stopHero() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener('click', function () {
                showSlide(dotIndex);
                startHero();
            });
        });

        hero.addEventListener('mouseenter', stopHero);
        hero.addEventListener('mouseleave', startHero);
        showSlide(0);
        startHero();
    }

    var heroSearchForms = Array.prototype.slice.call(document.querySelectorAll('[data-hero-search]'));
    heroSearchForms.forEach(function (heroSearch) {
        heroSearch.addEventListener('submit', function (event) {
            event.preventDefault();
            var input = heroSearch.querySelector('input');
            var value = input ? input.value.trim() : '';
            var target = 'search.html';
            if (value) {
                target += '?q=' + encodeURIComponent(value);
            }
            window.location.href = target;
        });
    });

    var filterForms = Array.prototype.slice.call(document.querySelectorAll('[data-filter-panel]'));
    filterForms.forEach(function (panel) {
        var input = panel.querySelector('[data-filter-input]');
        var typeSelect = panel.querySelector('[data-filter-type]');
        var regionSelect = panel.querySelector('[data-filter-region]');
        var yearSelect = panel.querySelector('[data-filter-year]');
        var cards = Array.prototype.slice.call(document.querySelectorAll('[data-search]'));
        var emptyState = document.querySelector('[data-empty-state]');

        function normalize(value) {
            return String(value || '').toLowerCase();
        }

        function matchSelect(card, select, field) {
            if (!select || select.value === 'all') {
                return true;
            }
            return normalize(card.getAttribute(field)) === normalize(select.value);
        }

        function applyFilter() {
            var keyword = normalize(input ? input.value.trim() : '');
            var shown = 0;

            cards.forEach(function (card) {
                var haystack = normalize(card.getAttribute('data-search') || card.textContent);
                var matched = (!keyword || haystack.indexOf(keyword) !== -1) &&
                    matchSelect(card, typeSelect, 'data-type') &&
                    matchSelect(card, regionSelect, 'data-region') &&
                    matchSelect(card, yearSelect, 'data-year');

                card.style.display = matched ? '' : 'none';
                if (matched) {
                    shown += 1;
                }
            });

            if (emptyState) {
                emptyState.classList.toggle('visible', shown === 0);
            }
        }

        [input, typeSelect, regionSelect, yearSelect].forEach(function (control) {
            if (control) {
                control.addEventListener('input', applyFilter);
                control.addEventListener('change', applyFilter);
            }
        });

        var params = new URLSearchParams(window.location.search);
        var query = params.get('q');
        if (query && input) {
            input.value = query;
        }
        applyFilter();
    });
})();

function setupMoviePlayer(streamUrl) {
    var video = document.querySelector('.movie-player');
    var layer = document.querySelector('.player-layer');

    if (!video || !layer || !streamUrl) {
        return;
    }

    var started = false;

    function playMovie() {
        if (started) {
            video.play().catch(function () {});
            return;
        }

        started = true;
        video.controls = true;
        layer.classList.add('hidden');

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = streamUrl;
            video.play().catch(function () {});
            return;
        }

        if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({
                enableWorker: true,
                lowLatencyMode: true
            });
            hls.loadSource(streamUrl);
            hls.attachMedia(video);
            hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                video.play().catch(function () {});
            });
            return;
        }

        video.src = streamUrl;
        video.play().catch(function () {});
    }

    layer.addEventListener('click', playMovie);
    video.addEventListener('click', function () {
        if (!started) {
            playMovie();
        }
    });
}
