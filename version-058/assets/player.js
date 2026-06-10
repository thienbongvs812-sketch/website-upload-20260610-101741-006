(function () {
    var video = document.getElementById("moviePlayer");
    var cover = document.getElementById("playerCover");
    var holder = document.getElementById("streamUrl");

    if (!video || !holder) {
        return;
    }

    var streamUrl = "";
    var hls = null;

    try {
        streamUrl = JSON.parse(holder.textContent);
    } catch (error) {
        streamUrl = holder.textContent.trim();
    }

    function attachStream() {
        if (!streamUrl || video.src || hls) {
            return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = streamUrl;
            return;
        }

        if (window.Hls && window.Hls.isSupported()) {
            hls = new window.Hls();
            hls.loadSource(streamUrl);
            hls.attachMedia(video);
            return;
        }

        video.src = streamUrl;
    }

    function start() {
        attachStream();
        if (cover) {
            cover.classList.add("is-hidden");
        }
        var playTask = video.play();
        if (playTask && typeof playTask.catch === "function") {
            playTask.catch(function () {});
        }
    }

    if (cover) {
        cover.addEventListener("click", start);
    }

    video.addEventListener("click", function () {
        if (video.paused) {
            start();
        }
    });

    video.addEventListener("play", function () {
        if (cover) {
            cover.classList.add("is-hidden");
        }
    });
})();
