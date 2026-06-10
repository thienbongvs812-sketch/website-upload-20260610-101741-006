document.addEventListener('DOMContentLoaded', function () {
    var players = Array.prototype.slice.call(document.querySelectorAll('.js-player'));

    players.forEach(function (player) {
        var video = player.querySelector('video');
        var startButton = player.querySelector('.player-start');

        if (!video || !startButton) {
            return;
        }

        var streamUrl = video.getAttribute('data-stream');
        var Hls = window.Hls;
        var prepared = false;
        var hlsInstance = null;

        var prepareVideo = function () {
            if (prepared || !streamUrl) {
                return;
            }

            prepared = true;

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = streamUrl;
                return;
            }

            if (Hls && Hls.isSupported()) {
                hlsInstance = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(streamUrl);
                hlsInstance.attachMedia(video);
                return;
            }

            video.src = streamUrl;
        };

        var startPlayback = function () {
            prepareVideo();
            player.classList.add('is-playing');
            video.controls = true;
            var playResult = video.play();

            if (playResult && typeof playResult.catch === 'function') {
                playResult.catch(function () {
                    player.classList.remove('is-playing');
                    video.controls = true;
                });
            }
        };

        startButton.addEventListener('click', startPlayback);

        video.addEventListener('click', function () {
            if (video.paused) {
                startPlayback();
            }
        });

        window.addEventListener('pagehide', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
                hlsInstance = null;
            }
        });
    });
});
