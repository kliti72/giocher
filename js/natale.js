(function () {
    var BASE = document.currentScript
        ? document.currentScript.src.replace(/natale\.js.*$/, '')
        : '';

    
        function musicaNatale() {
    var K_T = 'natale-musica-t';

    function leggi(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
    function scrivi(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }

    var audio = new Audio('./music/natale.mp3');
    audio.loop = true;
    audio.volume = 0.4;
    audio.preload = 'auto';

    /* Riprende dal punto in cui era nella pagina precedente */
    audio.addEventListener('loadedmetadata', function () {
        var t = parseFloat(leggi(K_T));
        if (t > 0 && t < audio.duration) audio.currentTime = t;
    });
    window.addEventListener('pagehide', function () {
        scrivi(K_T, String(audio.currentTime));
    });

    /* Autostart; se il browser blocca l'autoplay, parte alla prima interazione */
    audio.play().catch(function () {
        var eventi = ['click', 'touchstart', 'keydown', 'scroll'];
        function avvia() {
            audio.play().then(function () {
                eventi.forEach(function (e) { document.removeEventListener(e, avvia); });
            }).catch(function () { });
        }
        eventi.forEach(function (e) {
            document.addEventListener(e, avvia, { passive: true });
        });
    });
}


    function init() {

        musicaNatale()

        /* ---- Immagini natalizie ---- */
        var sostituzioni = [
            {
                selettore: 'img.logo, img.mobile-logo',
                da: /logo\.svg$/,
                a: 'logo-natale.svg'
            },
            {
                selettore: 'img[src$="WhatsApp-icon-PNG.png"]',
                da: /WhatsApp-icon-PNG\.png$/,
                a: 'WhatsApp-icon-natale.png'
            }
        ];

        sostituzioni.forEach(function (s) {
            var immagini = document.querySelectorAll(s.selettore);
            for (var i = 0; i < immagini.length; i++) {
                var src = immagini[i].getAttribute('src');
                if (src && s.da.test(src)) {
                    immagini[i].setAttribute('src', src.replace(s.da, s.a));
                }
            }
        });



        var canvas = document.createElement('canvas');
        canvas.style.cssText =
            'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
        document.body.appendChild(canvas);

        var ctx = canvas.getContext('2d');
        var w, h, fiocchi = [];

        function crea() {
            var quanti = 100;
            fiocchi = [];
            for (var i = 0; i < quanti; i++) {
                var r = 1 + Math.random() * 3;
                fiocchi.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: r,
                    v: 0.4 + r * 0.35,          /* i fiocchi grandi cadono più veloci */
                    fase: Math.random() * Math.PI * 2
                });
            }
        }

        function resize() {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
            crea();
        }

        function frame(t) {
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(255,255,255,0.95)';
            ctx.strokeStyle = 'rgba(150,185,220,0.7)';
            ctx.lineWidth = 1;
            for (var i = 0; i < fiocchi.length; i++) {
                var f = fiocchi[i];
                f.y += f.v;
                f.x += Math.sin(t / 1000 + f.fase) * 0.6;
                if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
            requestAnimationFrame(frame);
        }

        resize();
        window.addEventListener('resize', resize);
        requestAnimationFrame(frame);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();