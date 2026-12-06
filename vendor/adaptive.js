/* Created by OPS' Broker */
/* Runtime feature detection + progressive enhancement for the hologram tests.
   The page ADJUSTS to whatever the device/browser supports — no settings:
     Tier A: camera marker AR (getUserMedia + WebGL + secure context)
     Tier B: non-camera 3D preview (WebGL2 preferred, WebGL1 accepted)
     Tier C: CSS-only animated fallback (no WebGL at all)
   Quality auto-scales (pixel ratio + hint) from devicePixelRatio,
   hardwareConcurrency and deviceMemory. Written in plain ES5 so older
   browsers can still run the detection and reach a fallback. */
(function () {
  var ua = navigator.userAgent || '';
  var isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|CriOS\/|Edg\/|OPR\//.test(ua);

  function webgl(kind) {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext(kind) || c.getContext('experimental-' + kind)));
    } catch (e) { return false; }
  }
  var hasWebGL2 = false;
  try { var t = document.createElement('canvas'); hasWebGL2 = !!(window.WebGL2RenderingContext && t.getContext('webgl2')); } catch (e) {}
  var hasWebGL1 = webgl('webgl');
  var hasWebGL = hasWebGL2 || hasWebGL1;

  var secure = (window.isSecureContext === true) ||
               location.protocol === 'https:' ||
               location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var hasCamera = !!((navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ||
                     navigator.getUserMedia || navigator.webkitGetUserMedia);

  var dpr = window.devicePixelRatio || 1;
  var cores = navigator.hardwareConcurrency || 2;
  var mem = navigator.deviceMemory || 2; // GB, where reported (not on Safari — defaults mid)
  var smallScreen = Math.min(screen.width || 9999, screen.height || 9999) < 500;

  var quality = 'high', pixelRatio = Math.min(dpr, 2);
  if (cores <= 2 || mem <= 1.5 || (smallScreen && dpr > 2.5)) { quality = 'low'; pixelRatio = 1; }
  else if (cores <= 4 || mem <= 3 || smallScreen) { quality = 'medium'; pixelRatio = Math.min(dpr, 1.5); }

  window.HOLO_ADAPT = {
    tierAR: !!(hasWebGL && hasCamera && secure),
    hasWebGL: hasWebGL, webglVersion: hasWebGL2 ? 2 : (hasWebGL1 ? 1 : 0),
    hasCamera: hasCamera, secureContext: secure,
    isIOS: isIOS, isSafari: isSafari,
    quality: quality, pixelRatio: pixelRatio
  };

  var root = document.documentElement;
  root.className += hasWebGL ? (hasWebGL2 ? ' webgl2' : ' webgl1') : ' no-webgl';
  root.className += ' quality-' + quality;

  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src; s.onload = function () { cb(null); };
    s.onerror = function () { cb(new Error('load failed: ' + src)); };
    document.head.appendChild(s);
  }

  // Start a page: mode 'ar' or 'preview'. Builds the <a-scene> from the
  // page's <template id="sceneTpl"> only when the right tier is available.
  window.HOLO_START = function (mode, onReady) {
    var status = document.getElementById('status');
    function say(t) { if (status) status.textContent = t; }

    if (!hasWebGL) { say('CSS hologram mode (no WebGL on this device)'); return; }

    if (mode === 'ar' && !window.HOLO_ADAPT.tierAR) {
      say('Camera AR not available here — opening the 3D preview…');
      setTimeout(function () { location.replace('preview.html?from=ar'); }, 900);
      return;
    }

    var base = '../vendor/';
    loadScript(base + 'aframe.min.js', function (err) {
      if (err) { document.documentElement.className += ' no-webgl'; say('3D library failed to load — CSS hologram mode'); return; }
      if (mode === 'ar') {
        loadScript(base + 'aframe-ar.js', function (err2) {
          if (err2) { location.replace('preview.html?from=ar'); return; }
          build();
        });
      } else { build(); }
    });

    // In-scene lettering drawn on a local canvas — no font CDN needed, so the
    // words render even fully offline. Placeholders: <a-entity class="holo-text"
    // data-text="..." data-color="..." data-w=".." data-h=".." position=...>
    function convertHoloText(scene) {
      var assets = scene.querySelector('a-assets');
      if (!assets) { assets = document.createElement('a-assets'); scene.appendChild(assets); }
      var nodes = scene.querySelectorAll('.holo-text');
      for (var i = 0; i < nodes.length; i++) {
        try {
          var el = nodes[i];
          var text = el.getAttribute('data-text') || '';
          var color = el.getAttribute('data-color') || '#ffffff';
          var w = parseFloat(el.getAttribute('data-w') || '2');
          var h = parseFloat(el.getAttribute('data-h') || '0.4');
          var cv = document.createElement('canvas');
          cv.width = 1024; cv.height = Math.max(64, Math.round(1024 * h / w));
          var ctx = cv.getContext('2d');
          var size = Math.round(cv.height * 0.62);
          ctx.font = '700 ' + size + 'px Arial, Helvetica, sans-serif';
          while (ctx.measureText(text).width > cv.width * 0.94 && size > 10) {
            size -= 6; ctx.font = '700 ' + size + 'px Arial, Helvetica, sans-serif';
          }
          ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(text, cv.width / 2, cv.height / 2);
          cv.id = 'holoTextCanvas' + i;
          assets.appendChild(cv);
          el.setAttribute('geometry', 'primitive: plane; width: ' + w + '; height: ' + h);
          el.setAttribute('material', 'src: #' + cv.id + '; transparent: true; alphaTest: 0.01; side: double');
        } catch (e) { /* HUD still carries the names if this ever fails */ }
      }
    }

    function build() {
      var tpl = document.getElementById('sceneTpl');
      var stage = document.getElementById('stage');
      if (!tpl || !stage) return;
      stage.innerHTML = tpl.innerHTML;
      var scene = stage.querySelector('a-scene');
      if (!scene) return;
      say('loading 3D…');
      scene.addEventListener('loaded', function () {
        try { if (scene.renderer) scene.renderer.setPixelRatio(window.HOLO_ADAPT.pixelRatio); } catch (e) {}
        convertHoloText(scene);
        window.__sceneReady = true;
        window.__holoTier = (mode === 'ar') ? 'A-camera-ar' : ('B-preview-webgl' + window.HOLO_ADAPT.webglVersion);
        window.__holoQuality = window.HOLO_ADAPT.quality;
        say(mode === 'ar' ? 'AR ready — show the Hiro marker' : 'preview ready (' + window.HOLO_ADAPT.quality + ' quality)');
        if (onReady) onReady();
      });
      // If the scene never initializes (very old browser), drop to CSS tier.
      setTimeout(function () {
        if (!window.__sceneReady) {
          document.documentElement.className += ' no-webgl';
          say('3D did not start — CSS hologram mode');
        }
      }, 25000);
    }
  };
})();
