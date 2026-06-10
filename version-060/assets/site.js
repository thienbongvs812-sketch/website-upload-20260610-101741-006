document.addEventListener('DOMContentLoaded', function () {
    var menuButton = document.querySelector('.mobile-menu-button');
    var mobileNav = document.querySelector('.mobile-nav');

    if (menuButton && mobileNav) {
        menuButton.addEventListener('click', function () {
            var isOpen = mobileNav.classList.toggle('open');
            menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    var carousel = document.querySelector('[data-hero-carousel]');

    if (carousel) {
        var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-dot]'));
        var activeIndex = 0;

        var showSlide = function (index) {
            activeIndex = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('active', slideIndex === activeIndex);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('active', dotIndex === activeIndex);
            });
        };

        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                showSlide(index);
            });
        });

        if (slides.length > 1) {
            window.setInterval(function () {
                showSlide(activeIndex + 1);
            }, 5200);
        }
    }

    var list = document.querySelector('[data-filter-list]');

    if (list) {
        var cards = Array.prototype.slice.call(list.querySelectorAll('[data-card]'));
        var searchInput = document.querySelector('[data-filter-search]');
        var typeSelect = document.querySelector('[data-filter-type]');
        var yearSelect = document.querySelector('[data-filter-year]');
        var emptyState = document.querySelector('[data-empty-state]');

        var normalize = function (value) {
            return String(value || '').trim().toLowerCase();
        };

        var applyFilters = function () {
            var keyword = normalize(searchInput ? searchInput.value : '');
            var typeValue = normalize(typeSelect ? typeSelect.value : '');
            var yearValue = normalize(yearSelect ? yearSelect.value : '');
            var visible = 0;

            cards.forEach(function (card) {
                var searchText = normalize(card.getAttribute('data-search'));
                var typeText = normalize(card.getAttribute('data-type'));
                var yearText = normalize(card.getAttribute('data-year'));
                var matchedKeyword = !keyword || searchText.indexOf(keyword) !== -1;
                var matchedType = !typeValue || typeText.indexOf(typeValue) !== -1;
                var matchedYear = !yearValue || yearText.indexOf(yearValue) !== -1;
                var matched = matchedKeyword && matchedType && matchedYear;

                card.hidden = !matched;
                if (matched) {
                    visible += 1;
                }
            });

            if (emptyState) {
                emptyState.hidden = visible !== 0;
            }
        };

        [searchInput, typeSelect, yearSelect].forEach(function (control) {
            if (control) {
                control.addEventListener('input', applyFilters);
                control.addEventListener('change', applyFilters);
            }
        });
    }
});
