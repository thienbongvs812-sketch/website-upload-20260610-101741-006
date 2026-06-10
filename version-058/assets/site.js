(function () {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".main-nav");

    if (toggle && nav) {
        toggle.addEventListener("click", function () {
            var opened = nav.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", opened ? "true" : "false");
        });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
    var activeIndex = 0;

    function showSlide(index) {
        if (!slides.length) {
            return;
        }
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach(function (slide, current) {
            slide.classList.toggle("is-active", current === activeIndex);
        });
        dots.forEach(function (dot, current) {
            dot.classList.toggle("is-active", current === activeIndex);
        });
    }

    dots.forEach(function (dot, index) {
        dot.addEventListener("click", function () {
            showSlide(index);
        });
    });

    if (slides.length > 1) {
        setInterval(function () {
            showSlide(activeIndex + 1);
        }, 5200);
    }

    function normalize(value) {
        return String(value || "").toLowerCase().trim();
    }

    function setupFilters() {
        var scope = document.querySelector(".filter-scope");
        if (!scope) {
            return;
        }
        var input = document.querySelector(".page-filter-input");
        var type = document.querySelector(".page-filter-type");
        var year = document.querySelector(".page-filter-year");
        var region = document.querySelector(".page-filter-region");
        var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card"));
        var params = new URLSearchParams(window.location.search);
        var query = params.get("q") || "";

        if (input && query) {
            input.value = query;
        }

        function apply() {
            var q = normalize(input ? input.value : "");
            var selectedType = normalize(type ? type.value : "");
            var selectedYear = normalize(year ? year.value : "");
            var selectedRegion = normalize(region ? region.value : "");

            cards.forEach(function (card) {
                var haystack = normalize([
                    card.dataset.title,
                    card.dataset.year,
                    card.dataset.type,
                    card.dataset.region,
                    card.dataset.category,
                    card.dataset.tags,
                    card.textContent
                ].join(" "));
                var matchQuery = !q || haystack.indexOf(q) !== -1;
                var matchType = !selectedType || normalize(card.dataset.type).indexOf(selectedType) !== -1;
                var matchYear = !selectedYear || normalize(card.dataset.year) === selectedYear;
                var matchRegion = !selectedRegion || normalize(card.dataset.region) === selectedRegion;
                card.classList.toggle("is-hidden-by-filter", !(matchQuery && matchType && matchYear && matchRegion));
            });
        }

        [input, type, year, region].forEach(function (item) {
            if (item) {
                item.addEventListener("input", apply);
                item.addEventListener("change", apply);
            }
        });

        apply();
    }

    setupFilters();
})();
