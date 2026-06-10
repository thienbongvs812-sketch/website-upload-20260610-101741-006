(function () {
    function ready(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback);
        } else {
            callback();
        }
    }

    ready(function () {
        initMenu();
        initHero();
        initFilters();
        initPlayers();
    });

    function initMenu() {
        var button = document.querySelector('[data-menu-toggle]');
        var nav = document.querySelector('[data-mobile-nav]');
        if (!button || !nav) {
            return;
        }

        button.addEventListener('click', function () {
            nav.classList.toggle('is-open');
        });
    }

    function initHero() {
        var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
        if (!slides.length || !dots.length) {
            return;
        }

        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, current) {
                slide.classList.toggle('is-active', current === index);
            });
            dots.forEach(function (dot, current) {
                dot.classList.toggle('is-active', current === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5600);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener('click', function () {
                show(dotIndex);
                start();
            });
        });

        var hero = document.querySelector('[data-hero]');
        if (hero) {
            hero.addEventListener('mouseenter', stop);
            hero.addEventListener('mouseleave', start);
        }

        show(0);
        start();
    }

    function initFilters() {
        var areas = Array.prototype.slice.call(document.querySelectorAll('[data-filter-area]'));
        areas.forEach(function (area) {
            var root = area.closest('[data-list-root]') || document;
            var search = area.querySelector('[data-search]');
            var year = area.querySelector('[data-filter-year]');
            var type = area.querySelector('[data-filter-type]');
            var count = area.querySelector('[data-filter-count]');
            var cards = Array.prototype.slice.call(root.querySelectorAll('[data-movie-card]'));
            var empty = root.querySelector('[data-empty-state]');

            function valueOf(element) {
                return element ? element.value.trim().toLowerCase() : '';
            }

            function update() {
                var keyword = valueOf(search);
                var yearValue = valueOf(year);
                var typeValue = valueOf(type);
                var visible = 0;

                cards.forEach(function (card) {
                    var text = [
                        card.dataset.title || '',
                        card.dataset.region || '',
                        card.dataset.type || '',
                        card.dataset.keywords || ''
                    ].join(' ').toLowerCase();
                    var matchKeyword = !keyword || text.indexOf(keyword) !== -1;
                    var matchYear = !yearValue || (card.dataset.year || '').toLowerCase() === yearValue;
                    var matchType = !typeValue || (card.dataset.type || '').toLowerCase() === typeValue;
                    var show = matchKeyword && matchYear && matchType;
                    card.style.display = show ? '' : 'none';
                    if (show) {
                        visible += 1;
                    }
                });

                if (count) {
                    count.textContent = '已显示 ' + visible + ' 部';
                }
                if (empty) {
                    empty.classList.toggle('is-visible', visible === 0);
                }
            }

            [search, year, type].forEach(function (element) {
                if (element) {
                    element.addEventListener('input', update);
                    element.addEventListener('change', update);
                }
            });

            update();
        });
    }

    function initPlayers() {
        var players = Array.prototype.slice.call(document.querySelectorAll('[data-player-card]'));
        players.forEach(function (card) {
            var video = card.querySelector('video');
            var layer = card.querySelector('[data-play-layer]');
            var stream = card.getAttribute('data-stream');
            var loaded = false;
            var hls = null;

            function bind() {
                if (!video || !stream || loaded) {
                    return;
                }

                loaded = true;
                if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = stream;
                } else if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true
                    });
                    hls.loadSource(stream);
                    hls.attachMedia(video);
                } else {
                    video.src = stream;
                }
            }

            function play() {
                bind();
                if (layer) {
                    layer.classList.add('is-hidden');
                }
                var action = video.play();
                if (action && typeof action.catch === 'function') {
                    action.catch(function () {});
                }
            }

            if (layer) {
                layer.addEventListener('click', play);
            }
            if (video) {
                video.addEventListener('click', function () {
                    if (video.paused) {
                        play();
                    }
                });
                video.addEventListener('play', function () {
                    if (layer) {
                        layer.classList.add('is-hidden');
                    }
                });
            }

            window.addEventListener('beforeunload', function () {
                if (hls && typeof hls.destroy === 'function') {
                    hls.destroy();
                }
            });
        });
    }
})();
