document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-player-shell]").forEach(function (shell) {
    var video = shell.querySelector("video");
    var overlay = shell.querySelector("[data-player-overlay]");
    if (!video || !overlay) {
      return;
    }

    var streamUrl = video.getAttribute("data-stream");
    var hlsInstance = null;

    function prepareVideo() {
      if (!streamUrl || video.getAttribute("data-ready") === "1") {
        return;
      }
      video.setAttribute("data-ready", "1");

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = streamUrl;
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hlsInstance.loadSource(streamUrl);
        hlsInstance.attachMedia(video);
        return;
      }

      video.src = streamUrl;
    }

    function startVideo() {
      prepareVideo();
      overlay.classList.add("is-hidden");
      var playAction = video.play();
      if (playAction && typeof playAction.catch === "function") {
        playAction.catch(function () {});
      }
    }

    overlay.addEventListener("click", startVideo);
    video.addEventListener("play", function () {
      overlay.classList.add("is-hidden");
    });
    video.addEventListener("click", function () {
      if (video.paused) {
        startVideo();
      }
    });
    window.addEventListener("beforeunload", function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  });
});
