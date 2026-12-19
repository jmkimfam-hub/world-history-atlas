/* ============================================================
   세계사 아틀라스 — 장면 애니메이션 아트 라이브러리
   각 아트는 viewBox 0 0 400 225 안의 SVG 조각(문자열)을 만든다.
   움직임은 css/style.css 의 a-* 키프레임이 담당한다.
   ============================================================ */
(function () {
  'use strict';

  var PAL = {
    day:   { sky1: '#6fd0ff', sky2: '#dcf5ff', land: '#7cc67f', land2: '#56a86b', accent: '#ff9a3c', accent2: '#ffd45c', water: '#49b0e6', water2: '#9bdcf7', ink: '#22405f', light: '#ffffff', star: false },
    sand:  { sky1: '#ffd27a', sky2: '#fff4da', land: '#e8bb6a', land2: '#c79449', accent: '#e07a2f', accent2: '#ffcb5c', water: '#55b4d8', water2: '#9adcf0', ink: '#5c3a1a', light: '#fff8ea', star: false },
    sea:   { sky1: '#84d9ff', sky2: '#e6f9ff', land: '#6fc48c', land2: '#4aa477', accent: '#1f7ac9', accent2: '#ffd166', water: '#2f9fe0', water2: '#7fd0f2', ink: '#153a5e', light: '#ffffff', star: false },
    green: { sky1: '#b9ecff', sky2: '#f0fff5', land: '#79c97d', land2: '#4ea263', accent: '#2e9e6b', accent2: '#ffcf5c', water: '#54bce4', water2: '#a3e2f5', ink: '#1d4536', light: '#ffffff', star: false },
    gold:  { sky1: '#ffe08f', sky2: '#fffaec', land: '#dcb463', land2: '#b98d42', accent: '#d98f1a', accent2: '#f6c94a', water: '#5fbcdc', water2: '#a5dcf0', ink: '#573c12', light: '#fffaf0', star: false },
    rose:  { sky1: '#ffc6db', sky2: '#fff1f7', land: '#e79bb0', land2: '#c97590', accent: '#d94f7c', accent2: '#ffc15e', water: '#6fbde6', water2: '#aee0f5', ink: '#5b2440', light: '#ffffff', star: false },
    night: { sky1: '#16244d', sky2: '#3d5494', land: '#3a5876', land2: '#283f5e', accent: '#ffd166', accent2: '#ff8f5e', water: '#22376a', water2: '#3a5a94', ink: '#f3f7ff', light: '#ffffff', star: true },
    fire:  { sky1: '#ff9f6a', sky2: '#ffe0b8', land: '#9a5340', land2: '#74392d', accent: '#e2402a', accent2: '#ffbe3d', water: '#d98e63', water2: '#f3b88a', ink: '#4a1c12', light: '#fff4e6', star: false },
    ice:   { sky1: '#bfeaff', sky2: '#f4fbff', land: '#b9dcf0', land2: '#88bbda', accent: '#3f97d4', accent2: '#ffd166', water: '#6ec0e6', water2: '#b6e2f5', ink: '#1c3d5c', light: '#ffffff', star: false },
    jade:  { sky1: '#b6f1e0', sky2: '#f0fff9', land: '#7ad0a7', land2: '#4eab88', accent: '#2a9b7c', accent2: '#ffd166', water: '#50c0d8', water2: '#a6e6f0', ink: '#123f37', light: '#ffffff', star: false },
    dusk:  { sky1: '#ffab7c', sky2: '#ffe6cc', land: '#b9806a', land2: '#95604e', accent: '#b44a6c', accent2: '#ffd166', water: '#5f95cf', water2: '#9cc3ea', ink: '#3d2438', light: '#fff7ee', star: false },
    paper: { sky1: '#fff3cf', sky2: '#fffaf0', land: '#d8b777', land2: '#b48c4e', accent: '#c0563a', accent2: '#e7a83a', water: '#6fb7d8', water2: '#a9dcef', ink: '#4b3520', light: '#fffdf6', star: false }
  };

  var DEFAULT_PAL = {
    dawn: 'day', pyramid: 'sand', city: 'sand', temple: 'day', rome: 'gold', wall: 'green',
    pagoda: 'rose', dome: 'dusk', castle: 'green', caravan: 'sand', ship: 'sea', viking: 'ice',
    crown: 'gold', scroll: 'paper', revolution: 'dusk', factory: 'gold', train: 'day', war: 'fire',
    globe: 'night', rocket: 'night', freedom: 'rose', skyline: 'day', flame: 'night', wallfall: 'dusk',
    statue: 'jade', storm: 'night', flag: 'day', mountain: 'ice', jungle: 'jade', desert: 'sand',
    island: 'sea', ice: 'ice', palace: 'gold'
  };

  // ---- 작은 도우미들 -------------------------------------------------
  function seedRand(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }
  function stars(n, seed) {
    var r = seedRand(seed || 7), out = '', i;
    for (i = 0; i < n; i++) {
      var x = (2 + r() * 396).toFixed(1), y = (3 + r() * 118).toFixed(1), rd = (0.7 + r() * 1.4).toFixed(1), d = (r() * 3.2).toFixed(2);
      out += '<circle class="a-twinkle" cx="' + x + '" cy="' + y + '" r="' + rd + '" fill="#fff" style="animation-delay:' + d + 's"/>';
    }
    return out;
  }
  function cloud(x, y, s, delay) {
    s = s || 1; delay = delay || 0;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="a-cloud" style="animation-delay:-' + delay + 's">' +
      '<ellipse cx="0" cy="2" rx="20" ry="8" fill="#fff" opacity=".92"/><ellipse cx="15" cy="-3" rx="13" ry="8" fill="#fff" opacity=".92"/>' +
      '<ellipse cx="-15" cy="-1" rx="11" ry="6" fill="#fff" opacity=".92"/></g></g>';
  }
  function sunRays(cx, cy, r1, r2, n, color, op) {
    var out = '', i;
    for (i = 0; i < n; i++) {
      var a = i * (Math.PI * 2 / n), x1 = (cx + Math.cos(a) * r1).toFixed(1), y1 = (cy + Math.sin(a) * r1).toFixed(1);
      var x2 = (cx + Math.cos(a) * r2).toFixed(1), y2 = (cy + Math.sin(a) * r2).toFixed(1);
      out += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="3" stroke-linecap="round" opacity="' + (op || .55) + '"/>';
    }
    return out;
  }
  function waves(y, color, op, cls, delay) {
    return '<g class="' + (cls || 'a-wave') + '" style="animation-delay:-' + (delay || 0) + 's"><path d="M-40,' + y + ' q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 L480,225 L-40,225 Z" fill="' + color + '" opacity="' + (op || .8) + '"/></g>';
  }
  function bird(x, y, s, color, delay, dur) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><g class="a-bird" style="animation-delay:-' + (delay || 0) + 's;animation-duration:' + (dur || 9) + 's">' +
      '<path d="M0 0 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="' + (color || '#334') + '" stroke-width="1.8" stroke-linecap="round"/></g></g>';
  }
  function flameShape(x, y, s, c1, c2, delay, cls) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><g class="' + (cls || 'a-flame') + '" style="animation-delay:-' + (delay || 0) + 's">' +
      '<path d="M0 0 C-9 -6 -8 -16 -2 -24 C-1 -18 3 -17 4 -22 C9 -14 10 -5 0 0 Z" fill="' + c1 + '"/>' +
      '<path d="M0 0 C-4 -4 -4 -9 -1 -14 C1 -10 4 -8 0 0 Z" fill="' + (c2 || '#ffe58a') + '"/></g></g>';
  }
  function gearPath(cx, cy, r, teeth) {
    var pts = [], i, n = teeth * 4;
    for (i = 0; i < n; i++) {
      var a = i * Math.PI * 2 / n - Math.PI / 2;
      var rr = (i % 4 < 2) ? r : r * 0.78;
      pts.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1));
    }
    return 'M' + pts.join(' L') + ' Z';
  }
  function camel(x, y, s, color, cls, style) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><g class="' + (cls || 'a-bob') + '" style="' + (style || '') + '">' +
      '<ellipse cx="0" cy="-14" rx="14" ry="7" fill="' + color + '"/><circle cx="-3" cy="-21" r="6.5" fill="' + color + '"/>' +
      '<path d="M10 -16 q8 -2 9 -12 q1 -6 6 -5 q4 1 3 5 q-3 0 -4 4 q-2 9 -10 12 Z" fill="' + color + '"/>' +
      '<rect x="-10" y="-8" width="3" height="10" rx="1.4" fill="' + color + '"/><rect x="-3" y="-8" width="3" height="10" rx="1.4" fill="' + color + '"/>' +
      '<rect x="4" y="-8" width="3" height="10" rx="1.4" fill="' + color + '"/><rect x="10" y="-8" width="3" height="10" rx="1.4" fill="' + color + '"/></g></g>';
  }
  function person(x, y, s, color, cls, delay) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><g class="' + (cls || 'a-cheer') + '" style="animation-delay:-' + (delay || 0) + 's">' +
      '<circle cx="0" cy="-14" r="5" fill="' + color + '"/><path d="M-6 0 L-6 -8 Q0 -12 6 -8 L6 0 Z" fill="' + color + '"/>' +
      '<path d="M-6 -7 L-12 -16 M6 -7 L12 -15" stroke="' + color + '" stroke-width="2.6" stroke-linecap="round" fill="none"/></g></g>';
  }

  // ---- 아트들 --------------------------------------------------------
  var ART = {};

  ART.dawn = function (p) {
    return '<defs><linearGradient id="gDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gDawn)"/>' +
      '<circle cx="200" cy="132" r="72" fill="' + p.accent2 + '" opacity=".25" class="a-pulse"/>' +
      '<g transform="translate(200 132)"><g class="a-spin" style="animation-duration:46s">' + sunRays(0, 0, 36, 56, 14, p.accent2, .7) + '</g></g>' +
      '<g class="a-sunrise"><circle cx="200" cy="132" r="27" fill="' + p.accent2 + '"/><circle cx="200" cy="132" r="18" fill="#fff6cf"/></g>' +
      cloud(84, 42, .9, 2) + cloud(320, 56, .8, 5) +
      bird(250, 70, 1, p.ink, 0, 11) + bird(290, 56, .8, p.ink, 3, 12) +
      '<path d="M0,158 L58,112 L104,146 L158,104 L226,156 Z" fill="' + p.land2 + '" opacity=".55"/>' +
      '<path d="M210,160 L268,118 L318,148 L366,122 L400,152 L400,170 L210,170 Z" fill="' + p.land2 + '" opacity=".45"/>' +
      '<path d="M0,166 Q90,148 200,162 T400,156 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      '<path d="M198,160 C168,182 246,192 150,225 L226,225 C262,196 214,178 206,160 Z" fill="' + p.water + '"/>' +
      '<path class="a-dash" d="M201,168 C186,184 232,196 198,220" fill="none" stroke="' + p.water2 + '" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="7 9"/>' +
      '<g transform="translate(72 168)"><g class="a-sway"><path d="M0,0 L-9,-25 L9,-25 Z M-7,-18 L-15,-30 L-2,-26 Z M7,-18 L15,-30 L2,-26 Z" fill="' + p.land2 + '"/><rect x="-2" y="0" width="4" height="10" fill="' + p.ink + '"/></g></g>' +
      '<g transform="translate(330 176)"><g class="a-sway" style="animation-delay:-1.2s"><path d="M0,0 L-11,-28 L11,-28 Z M-8,-20 L-18,-33 L-3,-28 Z M8,-20 L18,-33 L3,-28 Z" fill="' + p.land2 + '"/><rect x="-2" y="0" width="4" height="10" fill="' + p.ink + '"/></g></g>';
  };

  ART.pyramid = function (p) {
    var py = function (cx, w, h, delay) {
      var base = 168;
      return '<g class="a-grow" style="animation-delay:' + delay + 's;transform-box:fill-box;transform-origin:50% 100%">' +
        '<path d="M' + (cx - w) + ',' + base + ' L' + cx + ',' + (base - h) + ' L' + (cx + w) + ',' + base + ' Z" fill="' + p.accent2 + '"/>' +
        '<path d="M' + cx + ',' + (base - h) + ' L' + (cx + w) + ',' + base + ' L' + (cx + w * .25) + ',' + base + ' Z" fill="' + p.land2 + '" opacity=".55"/>' +
        '<path d="M' + (cx - w * .22) + ',' + base + ' L' + cx + ',' + (base - h * .72) + ' L' + (cx + w * .22) + ',' + base + ' Z" fill="' + p.ink + '" opacity=".18"/>' +
        '</g>';
    };
    return '<defs><linearGradient id="gPyr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gPyr)"/>' +
      '<circle cx="316" cy="50" r="34" fill="' + p.accent2 + '" opacity=".35" class="a-pulse"/><circle cx="316" cy="50" r="21" fill="#fff4c4"/>' +
      cloud(70, 40, .9, 1) +
      py(88, 46, 58, .2) + py(300, 56, 72, .45) + py(190, 78, 104, .05) +
      '<path d="M0,168 Q80,152 170,168 T400,164 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      '<path class="a-drift-dune" d="M0,190 Q100,178 200,192 T400,186 L400,225 L0,225 Z" fill="' + p.land2 + '" opacity=".7"/>' +
      camel(60, 196, .62, p.ink, 'a-march-slow') +
      '<g transform="translate(352 178)"><g class="a-sway"><rect x="-2.5" y="-38" width="5" height="38" rx="2" fill="' + p.ink + '" opacity=".75"/>' +
      '<path d="M0,-38 Q-16,-46 -24,-34 Q-12,-36 -2,-28 Z M0,-38 Q16,-46 24,-34 Q12,-36 2,-28 Z M0,-38 Q-12,-52 -20,-46 Q-10,-42 0,-34 Z M0,-38 Q12,-52 20,-46 Q10,-42 0,-34 Z" fill="' + p.land2 + '"/></g></g>';
  };

  ART.city = function (p) {
    var steps = '', widths = [132, 104, 76, 48], hs = [14, 14, 14, 16], y0 = 156, i;
    for (i = 0; i < 4; i++) {
      var w = widths[i], y = y0 - (i + 1) * 15;
      steps += '<g class="a-pop" style="animation-delay:' + (0.15 + i * 0.16) + 's"><rect x="' + (200 - w / 2) + '" y="' + y + '" width="' + w + '" height="' + (hs[i] + 2) + '" rx="2" fill="' + (i % 2 ? p.accent2 : p.land2) + '" stroke="' + p.ink + '" stroke-opacity=".15"/></g>';
    }
    return '<defs><linearGradient id="gCity" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gCity)"/>' +
      '<circle cx="72" cy="46" r="30" fill="' + p.accent2 + '" opacity=".3" class="a-pulse"/><circle cx="72" cy="46" r="18" fill="#fff4c4"/>' +
      cloud(300, 42, .9, 2) +
      '<path d="M0,150 L400,150 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      // 좌우 성벽
      '<g class="a-grow" style="transform-origin:50% 100%"><path d="M0,120 h92 v42 h-92 z" fill="' + p.land2 + '"/>' +
      '<path d="M0,120 h92 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 z" fill="' + p.land2 + '" transform="translate(0 -6)"/></g>' +
      '<g class="a-grow" style="transform-origin:50% 100%;animation-delay:.2s"><path d="M308,120 h92 v42 h-92 z" fill="' + p.land2 + '"/>' +
      '<path d="M316,114 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v6 h8 v-6 h8 v6 h-8 v6 h-92 z" fill="' + p.land2 + '"/></g>' +
      steps +
      '<rect x="188" y="104" width="24" height="18" rx="3" fill="' + p.ink + '" opacity=".75"/>' +
      '<circle class="a-smoke" cx="200" cy="100" r="5" fill="#fff" opacity=".7"/><circle class="a-smoke" cx="204" cy="98" r="4" fill="#fff" opacity=".6" style="animation-delay:1.1s"/>' +
      // 성문
      '<path d="M182,162 v-22 a18 18 0 0 1 36 0 v22 z" fill="' + p.ink + '" opacity=".85"/>' +
      // 앞쪽 강
      '<rect y="190" width="400" height="35" fill="' + p.water + '"/>' +
      '<path class="a-dash" d="M10,202 H390 M40,212 H360" stroke="' + p.water2 + '" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="10 12" fill="none"/>';
  };

  ART.temple = function (p) {
    var cols = '', i;
    for (i = 0; i < 5; i++) {
      cols += '<g class="a-grow" style="animation-delay:' + (0.15 + i * 0.13) + 's;transform-origin:50% 100%"><rect x="' + (158 + i * 19) + '" y="112" width="9" height="56" fill="' + p.light + '" stroke="' + p.ink + '" stroke-opacity=".25"/>' +
        '<rect x="' + (155 + i * 19) + '" y="108" width="15" height="6" rx="1.5" fill="' + p.accent2 + '"/><rect x="' + (155 + i * 19) + '" y="166" width="15" height="5" rx="1.5" fill="' + p.accent2 + '"/></g>';
    }
    return '<defs><linearGradient id="gTp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gTp)"/>' +
      cloud(76, 46, .95, 1) + cloud(322, 40, .8, 4) +
      '<path d="M0,172 Q120,150 200,168 T400,162 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      '<rect x="120" y="168" width="160" height="12" rx="3" fill="' + p.light + '"/><rect x="136" y="176" width="128" height="10" rx="3" fill="' + p.land2 + '"/>' +
      '<g class="a-grow" style="transform-origin:50% 100%">' + cols + '</g>' +
      '<g class="a-pop" style="animation-delay:.85s"><rect x="146" y="100" width="108" height="12" rx="2" fill="' + p.light + '"/>' +
      '<path d="M142,100 L200,66 L258,100 Z" fill="' + p.accent + '"/><path d="M166,98 L200,78 L234,98 Z" fill="' + p.light + '" opacity=".85"/>' +
      '<circle cx="200" cy="92" r="4" fill="' + p.accent2 + '"/></g>' +
      '<g class="a-fall" style="animation-delay:.2s"><ellipse cx="110" cy="120" rx="5" ry="2.6" fill="' + p.land2 + '" transform="rotate(-30 110 120)"/></g>' +
      '<g class="a-fall" style="animation-delay:1.4s"><ellipse cx="292" cy="110" rx="5" ry="2.6" fill="' + p.land2 + '" transform="rotate(25 292 110)"/></g>' +
      person(84, 206, .8, p.ink, 'a-cheer', .3) + person(98, 208, .7, p.ink, 'a-cheer', 1) +
      bird(320, 70, 1, p.ink, 2, 10);
  };

  ART.rome = function (p) {
    var arches = '', row, col, x0, y0;
    for (row = 0; row < 3; row++) {
      for (col = 0; col < 7; col++) {
        x0 = 148 + col * 25 + row * 3; y0 = 118 + row * 30;
        arches += '<path d="M' + x0 + ',' + (y0 + 18) + ' v-10 a6 6 0 0 1 12 0 v10 z" fill="' + p.ink + '" opacity=".55"/>';
      }
    }
    return '<defs><linearGradient id="gRome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gRome)"/>' +
      '<circle cx="70" cy="52" r="34" fill="' + p.accent2 + '" opacity=".35" class="a-pulse"/><circle cx="70" cy="52" r="20" fill="#fff6cf"/>' +
      cloud(280, 36, .9, 2) +
      // 콜로세움
      '<g class="a-rise"><path d="M126,112 Q200,78 274,112 L274,168 L126,168 Z" fill="' + p.accent2 + '"/>' + arches + '</g>' +
      // 수로교
      '<g class="a-grow" style="transform-origin:50% 100%"><path d="M0,124 H126 V168 H0 Z" fill="' + p.accent + '" opacity=".75"/>' +
      '<path d="M10,168 v-18 a12 12 0 0 1 24 0 v18 z M46,168 v-18 a12 12 0 0 1 24 0 v18 z M82,168 v-18 a12 12 0 0 1 24 0 v18 z" fill="' + p.sky2 + '" opacity=".8"/></g>' +
      // 깃발(군단기)
      '<g transform="translate(330 60)"><rect x="0" y="0" width="4" height="108" fill="' + p.ink + '"/><g class="a-waveflag"><path d="M4,6 h54 v34 h-54 z" fill="' + p.accent + '"/><path d="M4,40 h54 v6 h-54 z" fill="' + p.accent2 + '"/><circle cx="31" cy="23" r="7" fill="' + p.accent2 + '"/></g></g>' +
      '<path d="M0,168 H400 V176 H0 Z" fill="' + p.land2 + '"/>' +
      '<path d="M0,176 H400 V225 H0 Z" fill="' + p.land + '"/>' +
      '<g class="a-march-slow">' + camel(-10, 198, .5, p.ink) + '</g>';
  };

  ART.wall = function (p) {
    return '<defs><linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gWall)"/>' +
      cloud(70, 44, .9, 2) + cloud(318, 36, .8, 5) +
      '<path d="M0,150 L48,96 L92,132 L144,78 L206,136 L260,88 L318,130 L360,100 L400,140 L400,225 L0,225 Z" fill="' + p.land2 + '" opacity=".5"/>' +
      '<path class="a-draw" d="M-4,138 L46,100 L96,128 L144,86 L202,130 L258,92 L316,124 L356,102 L404,132" fill="none" stroke="' + p.light + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"/>' +
      '<path class="a-draw" d="M-4,138 L46,100 L96,128 L144,86 L202,130 L258,92 L316,124 L356,102 L404,132" fill="none" stroke="' + p.land2 + '" stroke-width="9" stroke-dasharray="4 5" pathLength="600" opacity=".5"/>' +
      '<g class="a-pop" style="animation-delay:.7s"><rect x="136" y="70" width="16" height="22" rx="2" fill="' + p.light + '"/><path d="M136,70 h16 v5 h-16 z" fill="' + p.accent + '"/></g>' +
      '<g class="a-pop" style="animation-delay:.9s"><rect x="250" y="76" width="16" height="22" rx="2" fill="' + p.light + '"/><path d="M250,76 h16 v5 h-16 z" fill="' + p.accent + '"/></g>' +
      '<g transform="translate(144 70)"><g class="a-waveflag"><path d="M0,0 h16 v10 h-16 z" fill="' + p.accent + '"/></g></g>' +
      '<path d="M0,166 Q90,146 180,162 T400,158 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      '<g transform="translate(60 178)"><g class="a-sway"><path d="M0,0 L-9,-24 L9,-24 Z M-6,-16 L-14,-28 L0,-24 Z M6,-16 L14,-28 L0,-24 Z" fill="' + p.land2 + '"/></g></g>' +
      '<g transform="translate(344 184)"><g class="a-sway" style="animation-delay:-1s"><path d="M0,0 L-8,-22 L8,-22 Z" fill="' + p.land2 + '"/></g></g>' +
      bird(220, 60, .9, p.ink, 1, 10);
  };

  ART.pagoda = function (p) {
    var tiers = '', i, cx = 200;
    for (i = 0; i < 5; i++) {
      var w = 66 - i * 9, by = 174 - i * 26;
      tiers += '<g class="a-pop" style="animation-delay:' + (0.12 + i * 0.15) + 's">' +
        '<rect x="' + (cx - w / 2 + 8) + '" y="' + (by - 14) + '" width="' + (w - 16) + '" height="14" fill="' + p.accent + '"/>' +
        '<path d="M' + (cx - w) + ',' + (by - 14) + ' Q' + cx + ',' + (by - 27) + ' ' + (cx + w) + ',' + (by - 14) + ' L' + (cx + w - 6) + ',' + (by - 9) + ' L' + (cx - w + 6) + ',' + (by - 9) + ' Z" fill="' + p.ink + '"/>' +
        '<rect x="' + (cx - 4) + '" y="' + (by - 8) + '" width="8" height="6" fill="' + p.accent2 + '"/></g>';
    }
    var petals = '', r = seedRand(11);
    for (i = 0; i < 10; i++) {
      petals += '<g class="a-fall" style="animation-delay:' + (r() * 6).toFixed(1) + 's;animation-duration:' + (5 + r() * 4).toFixed(1) + 's"><ellipse cx="' + (20 + r() * 360).toFixed(0) + '" cy="' + (40 + r() * 40).toFixed(0) + '" rx="4.5" ry="2.4" fill="#ffb7cd" transform="rotate(' + (r() * 80 - 40).toFixed(0) + ' 100 50)"/></g>';
    }
    return '<defs><linearGradient id="gPag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gPag)"/>' +
      '<circle cx="80" cy="50" r="30" fill="' + p.accent2 + '" opacity=".35" class="a-pulse"/><circle cx="80" cy="50" r="18" fill="#fff2d0"/>' +
      '<path d="M0,176 L70,120 L130,160 L220,108 L300,158 L360,128 L400,160 L400,225 L0,225 Z" fill="' + p.land2 + '" opacity=".45"/>' +
      tiers +
      '<g class="a-pop" style="animation-delay:.85s"><rect x="197" y="30" width="6" height="30" fill="' + p.accent2 + '"/><circle cx="200" cy="42" r="4" fill="' + p.accent2 + '"/><circle cx="200" cy="52" r="4" fill="' + p.accent2 + '"/><circle cx="200" cy="62" r="4" fill="' + p.accent2 + '"/></g>' +
      '<rect x="150" y="174" width="100" height="8" rx="3" fill="' + p.land2 + '"/>' +
      '<path d="M0,182 Q100,170 200,182 T400,178 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      '<circle cx="128" cy="150" r="6" fill="' + p.accent2 + '" class="a-flicker"/><circle cx="272" cy="150" r="6" fill="' + p.accent2 + '" class="a-flicker" style="animation-delay:.7s"/>' +
      petals;
  };

  ART.dome = function (p) {
    var arches = '', i;
    for (i = 0; i < 5; i++) arches += '<path d="M' + (128 + i * 31) + ',188 v-16 a10 10 0 0 1 20 0 v16 z" fill="' + p.sky2 + '" opacity=".85"/>';
    return '<defs><linearGradient id="gDome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2c5c"/><stop offset="1" stop-color="#5a5fa8"/></linearGradient>' +
      '<radialGradient id="gDomeShine" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gDome)"/>' + stars(16, 5) +
      '<g class="a-pulse"><circle cx="330" cy="46" r="24" fill="#fff3b0" opacity=".16"/></g><path d="M330,30 a17,17 0 1,0 12,29 a14,14 0 1,1 -12,-29 Z" fill="#ffe58a"/>' +
      // 미나레트
      '<g class="a-grow" style="transform-origin:50% 100%"><rect x="96" y="96" width="12" height="92" rx="3" fill="' + p.accent2 + '"/><rect x="92" y="112" width="20" height="5" rx="2" fill="' + p.accent + '"/><path d="M102,96 L96,88 L108,88 Z" fill="' + p.accent + '"/></g>' +
      '<g class="a-grow" style="transform-origin:50% 100%;animation-delay:.15s"><rect x="292" y="96" width="12" height="92" rx="3" fill="' + p.accent2 + '"/><rect x="288" y="112" width="20" height="5" rx="2" fill="' + p.accent + '"/><path d="M298,96 L292,88 L304,88 Z" fill="' + p.accent + '"/></g>' +
      // 돔
      '<g class="a-rise"><path d="M132,132 Q200,52 268,132 Z" fill="' + p.accent2 + '"/><path d="M132,132 Q200,52 268,132 Z" fill="url(#gDomeShine)"/>' +
      '<rect x="126" y="130" width="148" height="10" rx="4" fill="' + p.accent + '"/></g>' +
      '<g class="a-pop" style="animation-delay:.5s"><rect x="198" y="44" width="4" height="16" fill="' + p.accent2 + '"/><path d="M200,34 a8,8 0 1,0 6,14 a7,7 0 1,1 -6,-14 Z" fill="' + p.accent2 + '"/></g>' +
      // 본당
      '<g class="a-rise" style="animation-delay:.1s"><rect x="108" y="140" width="184" height="54" fill="' + p.light + '" opacity=".92"/>' + arches + '</g>' +
      '<g class="a-spin" style="transform-origin:200px 196px;animation-duration:24s"><path d="M200,182 l7,14 -14,0 z M200,210 l7,-14 -14,0 z M186,196 l14,-7 0,14 z M214,196 l-14,-7 0,14 z" fill="' + p.accent + '" opacity=".85"/></g>' +
      '<rect y="196" width="400" height="29" fill="' + p.sky1 + '" opacity=".55"/>' +
      '<path class="a-dash" d="M20,212 H380" stroke="' + p.accent2 + '" stroke-width="2" stroke-dasharray="6 10" fill="none"/>';
  };

  ART.castle = function (p) {
    var cren = '', i;
    for (i = 0; i < 8; i++) cren += '<rect x="' + (147 + i * 13.5) + '" y="84" width="8" height="8" fill="' + p.ink + '" opacity=".55"/>';
    return '<defs><linearGradient id="gCas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gCas)"/>' +
      cloud(74, 42, .9, 1) + cloud(316, 40, .8, 4) +
      '<path d="M0,176 Q130,150 260,170 T400,164 L400,225 L0,225 Z" fill="' + p.land2 + '"/>' +
      // 좌우 탑
      '<g class="a-grow" style="transform-origin:50% 100%"><rect x="100" y="106" width="42" height="86" fill="' + p.light + '"/><path d="M94,106 L121,74 L148,106 Z" fill="' + p.accent + '"/><rect x="116" y="120" width="10" height="14" rx="5" fill="' + p.accent2 + '" class="a-flicker"/></g>' +
      '<g class="a-grow" style="transform-origin:50% 100%;animation-delay:.2s"><rect x="258" y="106" width="42" height="86" fill="' + p.light + '"/><path d="M252,106 L279,74 L306,106 Z" fill="' + p.accent + '"/><rect x="274" y="120" width="10" height="14" rx="5" fill="' + p.accent2 + '" class="a-flicker" style="animation-delay:.6s"/></g>' +
      // 본성
      '<g class="a-rise"><rect x="142" y="92" width="116" height="100" fill="' + p.light + '"/>' + cren +
      '<rect x="142" y="120" width="120" height="4" fill="' + p.ink + '" opacity=".2"/>' +
      '<path d="M186,192 v-30 a14 14 0 0 1 28 0 v30 z" fill="' + p.ink + '" opacity=".8"/>' +
      '<rect x="160" y="132" width="12" height="18" rx="6" fill="' + p.accent2 + '" class="a-flicker"/><rect x="228" y="132" width="12" height="18" rx="6" fill="' + p.accent2 + '" class="a-flicker" style="animation-delay:.9s"/></g>' +
      // 깃발들
      '<g transform="translate(121 42)"><rect x="0" y="0" width="2.5" height="34" fill="' + p.ink + '"/><g class="a-waveflag"><path d="M2.5,2 h24 v14 h-24 z" fill="' + p.accent + '"/></g></g>' +
      '<g transform="translate(279 42)"><rect x="0" y="0" width="2.5" height="34" fill="' + p.ink + '"/><g class="a-waveflag" style="animation-delay:-.6s"><path d="M2.5,2 h24 v14 h-24 z" fill="' + p.accent2 + '"/></g></g>' +
      '<rect x="78" y="192" width="244" height="8" rx="4" fill="' + p.land + '"/>' +
      '<path d="M0,200 Q100,190 200,200 T400,196 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      bird(320, 70, .9, p.ink, 2, 10);
  };

  ART.caravan = function (p) {
    return '<defs><linearGradient id="gCar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gCar)"/>' +
      '<circle cx="312" cy="56" r="44" fill="' + p.accent2 + '" opacity=".3" class="a-pulse"/><circle cx="312" cy="56" r="26" fill="#fff3c2"/>' +
      '<path d="M0,120 L60,84 L120,116 L190,78 L260,114 L330,86 L400,118 L400,150 L0,150 Z" fill="' + p.land2 + '" opacity=".4"/>' +
      '<path d="M0,150 Q100,132 200,148 T400,142 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      '<path class="a-dash" d="M-10,176 Q100,160 200,174 T410,168" fill="none" stroke="' + p.light + '" stroke-width="2.4" stroke-dasharray="8 10" opacity=".8"/>' +
      '<g class="a-march" style="animation-duration:16s">' + camel(0, 186, .92, p.ink) + camel(78, 188, .8, p.ink, 'a-bob', 'animation-delay:-.4s') + camel(146, 186, .86, p.ink, 'a-bob', 'animation-delay:-.8s') + '</g>' +
      '<path d="M0,200 Q110,186 210,198 T400,194 L400,225 L0,225 Z" fill="' + p.land2 + '" opacity=".75"/>';
  };

  ART.ship = function (p) {
    return '<defs><linearGradient id="gShip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gShip)"/>' +
      '<circle cx="76" cy="50" r="30" fill="' + p.accent2 + '" opacity=".35" class="a-pulse"/><circle cx="76" cy="50" r="18" fill="#fff6cf"/>' +
      cloud(300, 40, .9, 2) + cloud(170, 30, .6, 5) +
      bird(320, 76, .9, p.ink, 0, 10) +
      // 배
      '<g class="a-bob"><g transform="translate(200 128)">' +
      '<rect x="-2" y="-70" width="4" height="82" fill="' + p.ink + '"/><rect x="-38" y="-44" width="3" height="56" fill="' + p.ink + '"/><rect x="36" y="-54" width="3" height="66" fill="' + p.ink + '"/>' +
      '<path d="M2,-66 Q34,-48 30,-14 L2,-14 Z" fill="' + p.light + '"/><path d="M-4,-58 Q-30,-44 -28,-14 L-4,-14 Z" fill="' + p.light + '"/>' +
      '<path d="M39,-50 Q62,-38 58,-14 L39,-14 Z" fill="' + p.accent2 + '"/>' +
      '<g class="a-waveflag"><path d="M2,-70 h16 v8 h-16 z" fill="' + p.accent + '"/></g>' +
      '<path d="M-66,12 L66,12 L46,30 Q0,36 -46,30 Z" fill="#7a4a2a"/><path d="M-66,12 L66,12 L62,18 L-62,18 Z" fill="' + p.accent + '" opacity=".8"/>' +
      '<circle cx="-34" cy="20" r="2.4" fill="' + p.accent2 + '"/><circle cx="-16" cy="21" r="2.4" fill="' + p.accent2 + '"/><circle cx="2" cy="21.5" r="2.4" fill="' + p.accent2 + '"/><circle cx="20" cy="21" r="2.4" fill="' + p.accent2 + '"/><circle cx="38" cy="20" r="2.4" fill="' + p.accent2 + '"/>' +
      '</g></g>' +
      waves(152, p.water, .9, 'a-wave', 0) + waves(172, p.water2, .65, 'a-wave', -2) + waves(196, p.water, .95, 'a-wave', -4) +
      '<g transform="translate(346 56)"><g class="a-spin" style="animation-duration:30s"><circle r="22" fill="none" stroke="' + p.light + '" stroke-width="2" opacity=".8"/><path d="M0,-20 L4,-4 L20,0 L4,4 L0,20 L-4,4 L-20,0 L-4,-4 Z" fill="' + p.accent + '"/><circle r="3" fill="' + p.light + '"/></g></g>';
  };

  ART.viking = function (p) {
    var shields = '', i, cols = ['#e2503f', '#f5c542', '#3f8fd4', '#f0f0f0'];
    for (i = 0; i < 6; i++) shields += '<circle cx="' + (-40 + i * 16) + '" cy="12" r="5.5" fill="' + cols[i % 4] + '" stroke="' + p.ink + '" stroke-width="1"/>';
    var oars = '';
    for (i = 0; i < 4; i++) oars += '<line class="a-oar" style="animation-delay:-' + (i * .2) + 's" x1="' + (-24 + i * 16) + '" y1="14" x2="' + (-36 + i * 16) + '" y2="32" stroke="' + p.ink + '" stroke-width="2.4" stroke-linecap="round"/>';
    return '<defs><linearGradient id="gVik" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gVik)"/>' +
      '<path d="M0,150 L50,92 L96,130 L150,74 L210,128 L262,88 L318,130 L362,96 L400,138 L400,160 L0,160 Z" fill="' + p.land2 + '" opacity=".55"/>' +
      '<path d="M110,104 L150,74 L170,94 L140,92 Z M230,104 L262,88 L280,102 L250,100 Z M30,116 L50,92 L70,110 L46,108 Z" fill="#fff" opacity=".9"/>' +
      '<circle cx="316" cy="52" r="24" fill="#fff8d0" opacity=".85"/>' +
      bird(84, 56, 1.1, p.ink, 1, 9) +
      '<g class="a-bob"><g transform="translate(200 132)">' +
      '<path d="M-76,-6 Q-92,-22 -106,-28 Q-96,-12 -88,-2 Z" fill="#6b4a2f"/>' +
      '<path d="M-78,0 Q-52,26 0,26 Q52,26 80,0 Q60,10 0,10 Q-56,10 -78,0 Z" fill="#6b4a2f"/>' +
      '<path d="M70,-4 Q86,-28 106,-30 Q98,-14 90,-2 Z" fill="#6b4a2f"/>' +
      '<rect x="-2" y="-74" width="4" height="86" fill="#5a3d26"/>' +
      '<g class="a-waveflag"><rect x="-36" y="-70" width="72" height="46" fill="' + p.light + '"/>' +
      '<rect x="-30" y="-70" width="9" height="46" fill="#e2503f"/><rect x="-12" y="-70" width="9" height="46" fill="#e2503f"/><rect x="6" y="-70" width="9" height="46" fill="#e2503f"/><rect x="24" y="-70" width="9" height="46" fill="#e2503f"/></g>' +
      shields + oars + '</g></g>' +
      waves(156, p.water, .9, 'a-wave', 0) + waves(176, p.water2, .65, 'a-wave', -2) + waves(198, p.water, .95, 'a-wave', -4);
  };

  ART.crown = function (p) {
    var gems = '', i, gc = ['#ff6b8b', '#4fc3f7', '#7bd389', '#c792ea', '#ffd166'];
    for (i = 0; i < 5; i++) gems += '<circle class="a-pop" style="animation-delay:' + (0.5 + i * 0.13) + 's" cx="' + (152 + i * 24) + '" cy="154" r="5.5" fill="' + gc[i] + '" stroke="#fff" stroke-width="1.5"/>';
    return '<defs><linearGradient id="gCrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient>' +
      '<radialGradient id="gCrownGlow"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gCrown)"/>' + stars(14, 9) +
      '<circle class="a-pulse" cx="200" cy="140" r="96" fill="url(#gCrownGlow)"/>' +
      // 왕관 뒤 벨벳
      '<path class="a-rise" d="M128,186 Q104,120 150,196 Z M272,186 Q296,120 250,196 Z" fill="' + p.accent + '" opacity=".85"/>' +
      '<g class="a-rise">' +
      '<path d="M132,150 L114,98 L158,126 L200,84 L242,126 L286,98 L268,150 Z" fill="' + p.accent2 + '" stroke="#c98f14" stroke-width="2"/>' +
      '<rect x="130" y="148" width="140" height="26" rx="8" fill="' + p.accent2 + '" stroke="#c98f14" stroke-width="2"/>' +
      '<circle cx="114" cy="96" r="7" fill="#fff6d0"/><circle cx="200" cy="82" r="8" fill="#fff6d0"/><circle cx="286" cy="96" r="7" fill="#fff6d0"/><circle cx="158" cy="124" r="5" fill="#fff6d0"/><circle cx="242" cy="124" r="5" fill="#fff6d0"/>' +
      '</g>' + gems +
      '<g class="a-twinkle"><path d="M96,70 l3,8 8,3 -8,3 -3,8 -3,-8 -8,-3 8,-3 z" fill="#fff"/></g>' +
      '<g class="a-twinkle" style="animation-delay:.8s"><path d="M318,84 l3,8 8,3 -8,3 -3,8 -3,-8 -8,-3 8,-3 z" fill="#fff"/></g>' +
      '<ellipse cx="200" cy="200" rx="120" ry="12" fill="' + p.ink + '" opacity=".18"/>';
  };

  ART.scroll = function (p) {
    var lines = '', i;
    for (i = 0; i < 5; i++) lines += '<line class="a-type" style="animation-delay:' + (0.5 + i * 0.25) + 's" x1="112" y1="' + (84 + i * 16) + '" x2="' + (288 - (i === 4 ? 90 : i % 2 * 20)) + '" y2="' + (84 + i * 16) + '" stroke="' + p.ink + '" stroke-width="3" stroke-linecap="round" opacity=".38" stroke-dasharray="190" stroke-dashoffset="190"/>';
    return '<defs><linearGradient id="gScr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gScr)"/>' +
      '<circle cx="330" cy="44" r="26" fill="' + p.accent2 + '" opacity=".3" class="a-pulse"/>' +
      cloud(80, 40, .8, 1) +
      '<g class="a-pop"><rect x="88" y="52" width="228" height="126" rx="6" fill="' + p.light + '" stroke="#d8c8a4" stroke-width="2"/>' +
      '<rect x="76" y="46" width="16" height="138" rx="8" fill="' + p.land + '"/><rect x="312" y="46" width="16" height="138" rx="8" fill="' + p.land + '"/>' +
      '<rect x="76" y="46" width="16" height="138" rx="8" fill="none" stroke="' + p.land2 + '" stroke-width="2"/>' +
      '<circle cx="200" cy="64" r="7" fill="' + p.accent + '"/></g>' + lines +
      // 깃펜
      '<g transform="translate(280 124)"><g class="a-sway" style="transform-origin:0 0"><path d="M0,0 Q14,-30 44,-52 Q26,-22 6,2 Z" fill="' + p.accent + '"/><line x1="0" y1="0" x2="-14" y2="18" stroke="' + p.ink + '" stroke-width="2.4" stroke-linecap="round"/></g></g>' +
      // 촛불
      '<rect x="40" y="164" width="14" height="30" rx="3" fill="' + p.light + '" stroke="#d8c8a4"/>' + flameShape(47, 162, .9, p.accent, p.accent2, 0) +
      // 떠다니는 종이
      '<g class="a-rise-fade" style="animation-delay:.4s"><rect x="342" y="120" width="26" height="18" rx="2" fill="' + p.light + '" stroke="#d8c8a4" transform="rotate(14 342 120)"/></g>' +
      '<g class="a-rise-fade" style="animation-delay:1.6s"><rect x="30" y="100" width="22" height="16" rx="2" fill="' + p.light + '" stroke="#d8c8a4" transform="rotate(-10 30 100)"/></g>';
  };

  ART.revolution = function (p) {
    var crowd = '', i, r = seedRand(21);
    for (i = 0; i < 11; i++) crowd += person(24 + i * 35 + r() * 10, 218 - r() * 8, .9 + r() * .3, p.ink, 'a-cheer', r() * 1.2);
    var sparks = '';
    for (i = 0; i < 9; i++) sparks += '<circle class="a-rise-fade" style="animation-delay:' + (r() * 3).toFixed(1) + 's" cx="' + (30 + r() * 340).toFixed(0) + '" cy="' + (90 + r() * 40).toFixed(0) + '" r="' + (2 + r() * 2).toFixed(1) + '" fill="' + p.accent2 + '"/>';
    return '<defs><linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3a7a"/><stop offset=".55" stop-color="#e2705a"/><stop offset="1" stop-color="#ffc978"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gRev)"/>' +
      '<circle class="a-pulse" cx="200" cy="168" r="66" fill="' + p.accent2 + '" opacity=".3"/><circle cx="200" cy="170" r="30" fill="' + p.accent2 + '"/>' +
      // 도시 실루엣
      '<path d="M0,170 V128 h26 v-18 h20 v20 h18 v30 h16 v-44 h24 v44 h22 v-26 h26 v26 h18 v-52 h26 v52 h24 v-30 h22 v30 h24 v-40 h28 v40 h20 v-22 h26 v22 h24 v-36 h22 v36 z" fill="#2b1f3d" opacity=".85"/>' +
      // 큰 깃발
      '<g transform="translate(286 42)"><rect x="0" y="0" width="4" height="120" fill="' + p.ink + '"/><g class="a-waveflag"><path d="M4,6 h74 v44 h-74 z" fill="' + p.accent + '"/><path d="M4,6 h74 v14 h-74 z" fill="' + p.accent2 + '"/><circle cx="41" cy="34" r="9" fill="#fff" opacity=".9"/></g></g>' +
      // 횃불
      flameShape(60, 150, 1.1, p.accent, p.accent2, .2) + flameShape(160, 146, 1, p.accent, p.accent2, .6) + flameShape(240, 152, 1.1, p.accent, p.accent2, .9) +
      '<rect y="196" width="400" height="29" fill="#2b1f3d"/>' + crowd + sparks;
  };

  ART.factory = function (p) {
    var smoke = '', i;
    for (i = 0; i < 3; i++) smoke += '<circle class="a-smoke" style="animation-delay:' + (i * 1.1) + 's;animation-duration:4.5s" cx="96" cy="' + (84 - i * 2) + '" r="7" fill="#fff" opacity=".8"/><circle class="a-smoke" style="animation-delay:' + (0.5 + i * 1.1) + 's;animation-duration:4.5s" cx="148" cy="' + (76 - i * 2) + '" r="6" fill="#fff" opacity=".8"/>';
    var win = '', j;
    for (i = 0; i < 5; i++) for (j = 0; j < 2; j++) win += '<rect x="' + (188 + i * 22) + '" y="' + (146 + j * 18) + '" width="12" height="10" rx="2" fill="' + p.accent2 + '" class="a-flicker" style="animation-delay:' + ((i + j) * .3) + 's"/>';
    return '<defs><linearGradient id="gFac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gFac)"/>' +
      cloud(300, 36, .9, 2) +
      // 굴뚝
      '<g class="a-grow" style="transform-origin:50% 100%"><rect x="86" y="76" width="20" height="82" fill="' + p.land2 + '"/><rect x="82" y="72" width="28" height="8" rx="3" fill="' + p.ink + '" opacity=".6"/></g>' +
      '<g class="a-grow" style="transform-origin:50% 100%;animation-delay:.1s"><rect x="140" y="66" width="18" height="92" fill="' + p.land2 + '"/><rect x="136" y="62" width="26" height="8" rx="3" fill="' + p.ink + '" opacity=".6"/></g>' + smoke +
      // 공장 건물(톱니지붕)
      '<g class="a-rise"><path d="M70,158 V124 L110,104 V124 L150,104 V124 L190,104 V124 L230,104 V124 L270,104 V124 L310,104 V158 Z" fill="' + p.accent + '"/>' +
      '<rect x="70" y="150" width="240" height="10" fill="' + p.ink + '" opacity=".25"/></g>' + win +
      // 톱니바퀴
      '<g class="a-spin" style="transform-origin:70px 170px;animation-duration:5s"><path d="' + gearPath(70, 170, 26, 9) + '" fill="' + p.ink + '" opacity=".8"/><circle cx="70" cy="170" r="9" fill="' + p.sky2 + '"/><circle cx="70" cy="170" r="3" fill="' + p.ink + '"/></g>' +
      '<g class="a-spin" style="transform-origin:110px 184px;animation-duration:3.6s;animation-direction:reverse"><path d="' + gearPath(110, 184, 17, 7) + '" fill="' + p.land2 + '"/><circle cx="110" cy="184" r="5" fill="' + p.sky2 + '"/></g>' +
      '<rect y="190" width="400" height="35" fill="' + p.land + '"/>' +
      '<path d="M0,190 H400" stroke="' + p.ink + '" stroke-opacity=".2" stroke-width="2"/>';
  };

  ART.train = function (p) {
    var wheels = '', i;
    for (i = 0; i < 3; i++) wheels += '<g class="a-spin" style="transform-origin:' + (28 + i * 26) + 'px 34px;animation-duration:1.1s"><circle cx="' + (28 + i * 26) + '" cy="34" r="10" fill="' + p.ink + '"/><line x1="' + (28 + i * 26) + '" y1="24" x2="' + (28 + i * 26) + '" y2="44" stroke="' + p.sky2 + '" stroke-width="2"/><line x1="' + (18 + i * 26) + '" y1="34" x2="' + (38 + i * 26) + '" y2="34" stroke="' + p.sky2 + '" stroke-width="2"/></g>';
    var smoke = '<circle class="a-smoke" cx="22" cy="-6" r="6" fill="#fff" opacity=".85"/><circle class="a-smoke" style="animation-delay:.7s" cx="20" cy="-4" r="5" fill="#fff" opacity=".8"/><circle class="a-smoke" style="animation-delay:1.4s" cx="24" cy="-6" r="5" fill="#fff" opacity=".75"/>';
    return '<defs><linearGradient id="gTrn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gTrn)"/>' +
      '<circle cx="330" cy="48" r="30" fill="' + p.accent2 + '" opacity=".35" class="a-pulse"/><circle cx="330" cy="48" r="18" fill="#fff6cf"/>' +
      cloud(90, 40, .9, 2) + cloud(230, 28, .6, 4) +
      '<path d="M0,148 L60,104 L110,136 L170,96 L240,140 L300,110 L360,138 L400,116 L400,180 L0,180 Z" fill="' + p.land2 + '" opacity=".5"/>' +
      '<rect y="178" width="400" height="47" fill="' + p.land + '"/>' +
      // 철길
      '<path d="M-20,192 H420 M-20,204 H420" stroke="' + p.ink + '" stroke-width="3" opacity=".55"/>' +
      '<g class="a-rail"><path d="M-40,198 H480" stroke="' + p.ink + '" stroke-width="9" stroke-dasharray="5 15" opacity=".45"/></g>' +
      // 기차
      '<g class="a-march" style="animation-duration:9s;animation-timing-function:linear"><g transform="translate(0 150)">' + smoke +
      '<rect x="6" y="6" width="68" height="30" rx="6" fill="' + p.accent + '"/><rect x="44" y="-4" width="30" height="40" rx="5" fill="' + p.accent + '"/><rect x="52" y="4" width="16" height="12" rx="2" fill="' + p.sky2 + '"/>' +
      '<rect x="16" y="-8" width="12" height="16" rx="3" fill="' + p.ink + '"/><rect x="12" y="-10" width="20" height="5" rx="2" fill="' + p.ink + '"/>' +
      '<path d="M74,36 L86,42 L74,44 Z" fill="' + p.ink + '"/>' + wheels +
      '<rect x="98" y="14" width="70" height="24" rx="6" fill="' + p.accent2 + '"/>' +
      '<rect x="106" y="20" width="10" height="10" rx="2" fill="' + p.sky2 + '"/><rect x="122" y="20" width="10" height="10" rx="2" fill="' + p.sky2 + '"/><rect x="138" y="20" width="10" height="10" rx="2" fill="' + p.sky2 + '"/>' +
      '<circle cx="112" cy="40" r="6" fill="' + p.ink + '"/><circle cx="154" cy="40" r="6" fill="' + p.ink + '"/>' +
      '</g></g>';
  };

  ART.war = function (p) {
    var plane = function (x, y, s, d, dur) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="a-fly" style="animation-delay:-' + d + 's;animation-duration:' + dur + 's">' +
        '<path d="M0,0 L22,-3 L30,0 L22,3 Z M10,-1 L16,-12 L20,-12 L16,-1 Z M10,1 L16,12 L20,12 L16,1 Z M2,-1 L-4,-7 L-1,-7 L6,-1 Z" fill="' + p.ink + '"/></g></g>';
    };
    return '<defs><linearGradient id="gWar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient>' +
      '<radialGradient id="gBoom"><stop offset="0" stop-color="#fff8c4"/><stop offset=".5" stop-color="' + p.accent2 + '"/><stop offset="1" stop-color="' + p.accent + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gWar)"/>' +
      '<g class="a-cloud" style="animation-delay:-2s"><ellipse cx="90" cy="52" rx="56" ry="20" fill="' + p.ink + '" opacity=".35"/><ellipse cx="150" cy="40" rx="46" ry="18" fill="' + p.ink + '" opacity=".3"/></g>' +
      '<g class="a-cloud" style="animation-delay:-7s"><ellipse cx="300" cy="48" rx="60" ry="22" fill="' + p.ink + '" opacity=".3"/></g>' +
      '<g class="a-flash"><circle cx="292" cy="150" r="46" fill="url(#gBoom)"/></g>' +
      plane(40, 78, 1, 0, 7) + plane(16, 108, .85, 1.6, 8) + plane(120, 58, .75, 3.2, 9) +
      '<path d="M0,172 Q100,158 200,172 T400,166 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      // 탱크
      '<g class="a-march-slow"><g transform="translate(0 172)"><rect x="0" y="-4" width="48" height="14" rx="4" fill="' + p.ink + '"/><rect x="10" y="-16" width="24" height="12" rx="4" fill="' + p.ink + '"/><rect x="30" y="-13" width="30" height="4" rx="2" fill="' + p.ink + '"/>' +
      '<circle cx="10" cy="10" r="6" fill="' + p.ink + '"/><circle cx="24" cy="10" r="6" fill="' + p.ink + '"/><circle cx="38" cy="10" r="6" fill="' + p.ink + '"/></g></g>' +
      '<path d="M60,180 L90,150 L120,180 Z" fill="' + p.land2 + '"/>';
  };

  ART.globe = function (p) {
    var landStrip = '';
    var r = seedRand(31), i;
    for (i = 0; i < 3; i++) {
      var ox = i * 220;
      landStrip += '<ellipse cx="' + (ox + 200) + '" cy="88" rx="34" ry="20" fill="' + p.land + '"/><ellipse cx="' + (ox + 250) + '" cy="112" rx="22" ry="30" fill="' + p.land2 + '"/>' +
        '<ellipse cx="' + (ox + 160) + '" cy="124" rx="18" ry="16" fill="' + p.land + '"/><ellipse cx="' + (ox + 300) + '" cy="92" rx="18" ry="12" fill="' + p.land + '"/>' +
        '<ellipse cx="' + (ox + 214) + '" cy="140" rx="10" ry="8" fill="' + p.land2 + '"/>';
    }
    return '<defs><linearGradient id="gGlb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16244d"/><stop offset="1" stop-color="#3d5494"/></linearGradient>' +
      '<radialGradient id="gGlbShine" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="glClip"><circle cx="200" cy="118" r="62"/></clipPath></defs>' +
      '<rect width="400" height="225" fill="url(#gGlb)"/>' + stars(18, 3) +
      '<g class="a-pulse"><circle cx="200" cy="118" r="84" fill="' + p.accent + '" opacity=".14"/></g>' +
      '<circle cx="200" cy="118" r="62" fill="' + p.water + '"/>' +
      '<g clip-path="url(#glClip)"><g class="a-globespin">' + landStrip + '</g></g>' +
      '<circle cx="200" cy="118" r="62" fill="url(#gGlbShine)"/>' +
      '<circle cx="200" cy="118" r="62" fill="none" stroke="' + p.light + '" stroke-width="2.5" opacity=".85"/>' +
      // 궤도와 비행기
      '<g transform="translate(200 118)"><g class="a-spin" style="animation-duration:14s"><ellipse rx="96" ry="32" fill="none" stroke="' + p.accent2 + '" stroke-width="2" stroke-dasharray="5 8" transform="rotate(-18)"/>' +
      '<g transform="rotate(-18)"><path d="M96,0 l-10,-5 0,10 z" fill="' + p.accent2 + '"/><circle cx="-96" cy="0" r="4" fill="' + p.accent + '"/></g></g></g>' +
      // 무역 점들
      '<circle class="a-twinkle" cx="168" cy="86" r="4" fill="' + p.accent2 + '"/><circle class="a-twinkle" style="animation-delay:.8s" cx="236" cy="140" r="4" fill="' + p.accent2 + '"/><circle class="a-twinkle" style="animation-delay:1.5s" cx="226" cy="84" r="4" fill="' + p.accent + '"/>';
  };

  ART.rocket = function (p) {
    return '<defs><linearGradient id="gRkt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1c44"/><stop offset="1" stop-color="#3f4f9a"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gRkt)"/>' + stars(24, 13) +
      '<circle cx="332" cy="52" r="24" fill="' + p.accent + '"/><ellipse cx="332" cy="52" rx="38" ry="9" fill="none" stroke="' + p.accent2 + '" stroke-width="2.5" opacity=".85" transform="rotate(-20 332 52)"/>' +
      '<circle cx="332" cy="46" r="5" fill="#fff" opacity=".5"/><circle cx="322" cy="58" r="4" fill="#fff" opacity=".4"/>' +
      '<g class="a-float" style="animation-duration:4s"><g transform="translate(200 104)">' +
      '<path d="M0,-52 Q20,-22 18,16 L-18,16 Q-20,-22 0,-52 Z" fill="#fff"/><path d="M0,-52 Q10,-36 12,-18 L-12,-18 Q-10,-36 0,-52 Z" fill="' + p.accent + '"/>' +
      '<circle cx="0" cy="-8" r="7" fill="' + p.water + '" stroke="' + p.ink + '" stroke-width="2"/>' +
      '<path d="M-18,6 L-32,28 L-18,22 Z M18,6 L32,28 L18,22 Z" fill="' + p.accent + '"/>' +
      '<rect x="-18" y="16" width="36" height="6" rx="2" fill="' + p.ink + '" opacity=".5"/>' +
      '<g class="a-flame" style="transform-origin:50% 0"><path d="M-10,22 Q-12,48 0,66 Q12,48 10,22 Z" fill="' + p.accent2 + '"/><path d="M-5,22 Q-6,40 0,52 Q6,40 5,22 Z" fill="#fff3b0"/></g>' +
      '</g></g>' +
      '<path d="M96,225 V150 h10 v-14 h6 v14 h12 v-22 h8 v22 h14 v-10 h6 v10 h20 V225 Z" fill="' + p.land2 + '" opacity=".9"/>' +
      '<circle class="a-smoke" cx="170" cy="206" r="12" fill="#fff" opacity=".55"/><circle class="a-smoke" style="animation-delay:1s" cx="200" cy="204" r="14" fill="#fff" opacity=".5"/><circle class="a-smoke" style="animation-delay:2s" cx="232" cy="206" r="12" fill="#fff" opacity=".5"/>';
  };

  ART.freedom = function (p) {
    var doves = '', i, r = seedRand(41);
    for (i = 0; i < 5; i++) {
      doves += '<g transform="translate(' + (20 + r() * 340).toFixed(0) + ' ' + (40 + r() * 60).toFixed(0) + ')"><g class="a-dove" style="animation-delay:-' + (r() * 4).toFixed(1) + 's;animation-duration:' + (6 + r() * 4).toFixed(1) + 's">' +
        '<path d="M0,0 q8,-10 16,-2 q6,-10 14,-4 q-8,2 -10,8 q-10,2 -20,-2 z" fill="#fff"/></g></g>';
    }
    var crowd = '';
    for (i = 0; i < 9; i++) crowd += person(30 + i * 42, 218, .85 + (i % 3) * .12, '#3a2a55', 'a-cheer', (i % 4) * .4);
    return '<defs><linearGradient id="gFree" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8aa7ff"/><stop offset=".55" stop-color="#ffc1d9"/><stop offset="1" stop-color="#fff1c4"/></linearGradient>' +
      '<radialGradient id="gFreeSun"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gFree)"/>' +
      '<circle cx="200" cy="170" r="110" fill="url(#gFreeSun)" class="a-pulse"/>' +
      '<g transform="translate(200 170)"><g class="a-spin" style="animation-duration:50s">' + sunRays(0, 0, 44, 84, 16, '#fff2b0', .8) + '</g></g>' +
      '<circle cx="200" cy="170" r="40" fill="#fff7c9"/>' +
      doves +
      '<g transform="translate(196 44)"><rect x="0" y="0" width="5" height="130" rx="2" fill="#4a3a6a"/><circle cx="2.5" cy="-2" r="6" fill="#ffd166"/><g class="a-waveflag"><path d="M5,8 h92 v56 h-92 z" fill="' + p.accent + '"/><path d="M5,36 h92 v10 h-92 z" fill="' + p.accent2 + '"/><circle cx="50" cy="36" r="11" fill="#fff"/></g></g>' +
      '<path d="M0,196 Q100,186 200,196 T400,192 L400,225 L0,225 Z" fill="#3a2a55"/>' + crowd +
      '<g class="a-rise-fade" style="animation-delay:.3s"><circle cx="120" cy="120" r="3" fill="' + p.accent + '"/></g><g class="a-rise-fade" style="animation-delay:1s"><circle cx="300" cy="130" r="3" fill="' + p.accent2 + '"/></g><g class="a-rise-fade" style="animation-delay:1.7s"><circle cx="260" cy="110" r="3" fill="' + p.accent + '"/></g>';
  };

  ART.skyline = function (p) {
    var bld = '', r = seedRand(51), i, x = 40;
    var hs = [60, 96, 76, 120, 88, 140, 70, 108, 84, 62];
    for (i = 0; i < hs.length; i++) {
      var w = 22 + (i % 3) * 6, h = hs[i];
      var wins = '';
      for (var wy = 0; wy < Math.floor(h / 16); wy++) {
        wins += '<rect x="' + (x + 4) + '" y="' + (196 - h + 6 + wy * 15) + '" width="' + (w - 8) + '" height="7" rx="1.5" fill="' + p.accent2 + '" opacity="' + (0.5 + (wy % 2) * 0.4) + '"/>';
      }
      bld += '<g class="a-grow" style="animation-delay:' + (0.1 + i * 0.09) + 's;transform-origin:50% 100%"><rect x="' + x + '" y="' + (196 - h) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + (i % 2 ? p.accent : p.water) + '"/>' + wins + '</g>';
      x += w + 8;
    }
    return '<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gSky)"/>' +
      '<circle cx="76" cy="48" r="30" fill="' + p.accent2 + '" opacity=".35" class="a-pulse"/><circle cx="76" cy="48" r="18" fill="#fff6cf"/>' +
      cloud(300, 38, .9, 2) + cloud(200, 30, .6, 4) +
      bld +
      // 타워크레인
      '<g class="a-rise" style="animation-delay:.6s"><rect x="356" y="70" width="4" height="126" fill="' + p.ink + '"/><rect x="316" y="72" width="76" height="4" fill="' + p.ink + '"/><path d="M392,76 v18" stroke="' + p.ink + '" stroke-width="2"/><rect x="386" y="94" width="12" height="9" fill="' + p.accent + '"/></g>' +
      '<rect y="196" width="400" height="29" fill="' + p.land + '"/>' +
      bird(150, 70, .9, p.ink, 1, 10);
  };

  ART.flame = function (p) {
    var sparks = '', i, r = seedRand(61);
    for (i = 0; i < 8; i++) sparks += '<circle class="a-rise-fade" style="animation-delay:' + (r() * 3.5).toFixed(1) + 's" cx="' + (188 + r() * 24).toFixed(0) + '" cy="' + (110 + r() * 20).toFixed(0) + '" r="' + (1.6 + r() * 2).toFixed(1) + '" fill="' + p.accent2 + '"/>';
    return '<defs><linearGradient id="gFlm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141c3d"/><stop offset="1" stop-color="#43336b"/></linearGradient>' +
      '<radialGradient id="gFlmGlow"><stop offset="0" stop-color="' + p.accent2 + '" stop-opacity=".85"/><stop offset="1" stop-color="' + p.accent2 + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gFlm)"/>' + stars(14, 17) +
      '<circle class="a-pulse" cx="200" cy="96" r="100" fill="url(#gFlmGlow)"/>' +
      // 촛대
      '<path d="M172,196 L186,140 L214,140 L228,196 Z" fill="' + p.ink + '" opacity=".55"/>' +
      '<rect x="176" y="132" width="48" height="12" rx="5" fill="' + p.accent + '"/>' +
      flameShape(200, 132, 2.4, p.accent2, '#fff3b0', 0) +
      flameShape(188, 132, 1.4, p.accent, '#ffd166', .4) + flameShape(212, 132, 1.4, p.accent, '#ffd166', .8) +
      sparks +
      '<rect y="196" width="400" height="29" fill="#101836"/>' +
      '<path d="M100,196 Q140,186 180,196 M220,196 Q260,186 300,196" fill="none" stroke="' + p.ink + '" stroke-width="2" opacity=".4"/>';
  };

  ART.wallfall = function (p) {
    var bricks = '', r = seedRand(71), row, col;
    for (row = 0; row < 9; row++) {
      for (col = 0; col < 9; col++) {
        var x = 104 + col * 22, y = 78 + row * 13;
        var d = r();
        if (d < 0.22 && col > 1 && col < 7) {
          bricks += '<g class="a-fallbrick" style="animation-delay:' + (r() * 2.4).toFixed(1) + 's"><rect x="' + x + '" y="' + y + '" width="19" height="10" rx="2" fill="' + (row % 2 ? p.land2 : p.land) + '"/></g>';
        } else {
          bricks += '<rect x="' + x + '" y="' + y + '" width="19" height="10" rx="2" fill="' + (row % 2 ? p.land2 : p.land) + '" stroke="#000" stroke-opacity=".08"/>';
        }
      }
    }
    return '<defs><linearGradient id="gWF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c4a9a"/><stop offset=".6" stop-color="#f08c6a"/><stop offset="1" stop-color="#ffd890"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gWF)"/>' +
      '<circle class="a-pulse" cx="200" cy="150" r="90" fill="' + p.accent2 + '" opacity=".35"/>' +
      '<circle cx="200" cy="152" r="40" fill="#fff2c4"/>' +
      '<g class="a-rise">' + bricks + '</g>' +
      '<rect y="190" width="400" height="35" fill="#3a2a55"/>' +
      person(186, 204, 1.05, '#3a2a55', 'a-cheer', .2) + person(206, 206, 1.1, '#3a2a55', 'a-cheer', .7) + person(226, 204, 1, '#3a2a55', 'a-cheer', 1.1) + person(150, 208, .9, '#3a2a55', 'a-cheer', .5) + person(256, 208, .9, '#3a2a55', 'a-cheer', .9) +
      '<g class="a-rise-fade" style="animation-delay:.2s"><circle cx="140" cy="110" r="3" fill="' + p.accent2 + '"/></g><g class="a-rise-fade" style="animation-delay:1.2s"><circle cx="262" cy="104" r="3" fill="' + p.accent + '"/></g>';
  };

  ART.statue = function (p) {
    var petals = '', i, r = seedRand(81);
    for (i = 0; i < 8; i++) petals += '<g class="a-fall" style="animation-delay:' + (r() * 5).toFixed(1) + 's;animation-duration:' + (5 + r() * 3).toFixed(1) + 's"><ellipse cx="' + (30 + r() * 340).toFixed(0) + '" cy="' + (30 + r() * 40).toFixed(0) + '" rx="4" ry="2" fill="' + p.land2 + '"/></g>';
    return '<defs><linearGradient id="gStt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient>' +
      '<radialGradient id="gSttHalo"><stop offset="0" stop-color="#fff6c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gStt)"/>' +
      // 스투파
      '<path d="M52,190 Q52,132 104,132 Q156,132 156,190 Z" fill="' + p.accent2 + '" opacity=".9"/><rect x="98" y="112" width="12" height="22" fill="' + p.accent + '"/><circle cx="104" cy="108" r="6" fill="' + p.accent + '"/>' +
      '<circle class="a-pulse" cx="200" cy="110" r="84" fill="url(#gSttHalo)"/>' +
      '<circle cx="200" cy="110" r="52" fill="none" stroke="' + p.accent2 + '" stroke-width="3" opacity=".7"/>' +
      // 부처상 실루엣
      '<g class="a-rise"><circle cx="200" cy="82" r="18" fill="' + p.accent2 + '"/><circle cx="200" cy="68" r="7" fill="' + p.accent2 + '"/>' +
      '<path d="M168,166 Q160,112 200,106 Q240,112 232,166 Z" fill="' + p.accent2 + '"/>' +
      '<path d="M176,166 Q200,150 224,166 Q240,176 250,188 L150,188 Q160,176 176,166 Z" fill="' + p.accent + '"/></g>' +
      // 연꽃
      '<path d="M120,196 q14,-16 28,0 q14,-16 28,0 q14,-18 28,0 q14,-16 28,0 q14,-16 28,0 L260,210 L120,210 Z" fill="' + p.accent + '" opacity=".9"/>' +
      '<rect y="206" width="400" height="19" fill="' + p.land2 + '" opacity=".7"/>' + petals;
  };

  ART.storm = function (p) {
    var rain = '', r = seedRand(91), i;
    for (i = 0; i < 34; i++) rain += '<line class="a-rain" style="animation-delay:-' + (r() * 1.2).toFixed(2) + 's" x1="' + (r() * 400).toFixed(0) + '" y1="' + (10 + r() * 60).toFixed(0) + '" x2="' + (r() * 400 - 6).toFixed(0) + '" y2="' + (30 + r() * 60).toFixed(0) + '" stroke="#cfe4ff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>';
    return '<defs><linearGradient id="gStm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141c3a"/><stop offset="1" stop-color="#3a4a78"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gStm)"/>' +
      '<ellipse cx="110" cy="46" rx="90" ry="30" fill="#222c52"/><ellipse cx="240" cy="36" rx="100" ry="34" fill="#1b2446"/><ellipse cx="350" cy="56" rx="80" ry="28" fill="#222c52"/>' +
      '<g class="a-flash"><path d="M212,54 L190,116 L210,112 L188,176 L236,98 L214,102 L236,54 Z" fill="#fff8b8"/></g>' +
      '<g class="a-flash" style="animation-delay:1.6s"><path d="M96,64 L80,108 L94,106 L78,150 L114,96 L98,98 L114,64 Z" fill="#fff8b8"/></g>' +
      rain +
      '<path d="M0,176 Q60,156 120,174 T240,170 T400,174 L400,225 L0,225 Z" fill="#1a2545"/>' +
      '<path class="a-wave" d="M-40,190 q20,-7 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 L480,225 L-40,225 Z" fill="#2b3c68"/>';
  };

  ART.flag = function (p, o) {
    var inner;
    if (o && o.flag) {
      inner = '<image href="' + o.flag + '" x="0" y="0" width="150" height="112" preserveAspectRatio="xMinYMin meet" class="a-waveflag" style="transform-origin:0 50%"/>' +
        '<rect x="0" y="0" width="150" height="112" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>';
    } else {
      inner = '<g class="a-waveflag"><rect x="0" y="0" width="150" height="112" rx="4" fill="' + p.accent + '"/><rect x="0" y="44" width="150" height="24" fill="' + p.accent2 + '"/></g>';
    }
    return '<defs><linearGradient id="gFlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient>' +
      '<radialGradient id="gFlgGlow"><stop offset="0" stop-color="#fff7cc" stop-opacity=".9"/><stop offset="1" stop-color="#fff7cc" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gFlg)"/>' +
      '<circle class="a-pulse" cx="210" cy="110" r="120" fill="url(#gFlgGlow)"/>' +
      '<g transform="translate(210 110)"><g class="a-spin" style="animation-duration:60s">' + sunRays(0, 0, 70, 110, 18, p.accent2, .7) + '</g></g>' +
      cloud(70, 40, .8, 1) + cloud(330, 178, .7, 4) +
      '<g class="a-rise"><rect x="72" y="40" width="7" height="150" rx="3" fill="' + p.ink + '"/><circle cx="75.5" cy="36" r="7" fill="' + p.accent2 + '"/>' +
      '<g transform="translate(79 46)">' + inner + '</g></g>' +
      '<ellipse cx="200" cy="196" rx="150" ry="12" fill="' + p.ink + '" opacity=".14"/>' +
      '<g class="a-twinkle"><path d="M300,52 l3,8 8,3 -8,3 -3,8 -3,-8 -8,-3 8,-3 z" fill="#fff"/></g>' +
      '<g class="a-twinkle" style="animation-delay:.9s"><path d="M330,120 l2.5,6 6,2.5 -6,2.5 -2.5,6 -2.5,-6 -6,-2.5 6,-2.5 z" fill="#fff"/></g>' +
      '<g class="a-rise-fade" style="animation-delay:.4s"><circle cx="140" cy="90" r="4" fill="' + p.accent + '"/></g><g class="a-rise-fade" style="animation-delay:1.4s"><circle cx="340" cy="80" r="4" fill="' + p.accent2 + '"/></g>';
  };

  ART.mountain = function (p) {
    return '<defs><linearGradient id="gMtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gMtn)"/>' +
      '<circle cx="80" cy="48" r="34" fill="' + p.accent2 + '" opacity=".4" class="a-pulse"/><circle cx="80" cy="48" r="20" fill="#fff6cf"/>' +
      cloud(300, 40, .9, 2) +
      '<path d="M0,168 L70,104 L120,146 L190,70 L250,136 L310,96 L400,160 L400,225 L0,225 Z" fill="' + p.land2 + '" opacity=".7"/>' +
      '<path d="M190,70 L214,98 L200,92 L188,104 L176,94 L166,100 Z M310,96 L328,116 L314,112 L304,120 L296,110 Z M70,104 L88,122 L76,118 L64,126 Z" fill="#fff"/>' +
      '<path d="M0,180 L80,150 L150,176 L230,132 L300,168 L370,144 L400,166 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      // 계단식 밭(테라스)
      '<path d="M230,190 H340 M244,176 H344 M258,162 H348 M272,148 H352" stroke="' + p.accent + '" stroke-width="2.6" opacity=".7"/>' +
      '<g class="a-drift-slow" style="animation-duration:14s"><path d="M40,126 q14,-10 30,-4 q12,-8 26,0 q-14,6 -26,2 q-14,6 -30,2 z" fill="' + p.ink + '"/></g>';
  };

  ART.jungle = function (p) {
    var leaves = '';
    var L = function (x, y, rot, s, d) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')"><g class="a-sway" style="animation-delay:-' + d + 's"><ellipse cx="0" cy="-30" rx="18" ry="42" fill="' + p.land2 + '"/><line x1="0" y1="8" x2="0" y2="-68" stroke="' + p.land + '" stroke-width="3"/></g></g>'; };
    leaves += L(26, 220, -22, 1.2, 0) + L(372, 220, 24, 1.3, .8) + L(70, 228, -8, .9, 1.4) + L(330, 230, 10, .95, .4);
    return '<defs><linearGradient id="gJgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gJgl)"/>' +
      '<circle cx="300" cy="52" r="34" fill="' + p.accent2 + '" opacity=".4" class="a-pulse"/><circle cx="300" cy="52" r="20" fill="#fff6cf"/>' +
      // 계단식 피라미드
      '<g class="a-pop"><rect x="150" y="152" width="100" height="26" fill="' + p.accent2 + '"/><rect x="162" y="128" width="76" height="26" fill="' + p.land2 + '"/><rect x="174" y="104" width="52" height="26" fill="' + p.accent2 + '"/><rect x="186" y="86" width="28" height="20" fill="' + p.land2 + '"/>' +
      '<rect x="194" y="86" width="12" height="20" fill="' + p.ink + '" opacity=".7"/><path d="M200,106 V178" stroke="' + p.ink + '" stroke-width="4" opacity=".35"/></g>' +
      '<rect y="176" width="400" height="49" fill="' + p.land + '"/>' +
      leaves +
      '<g class="a-drift" style="animation-duration:11s"><path d="M0,120 q10,-10 22,-4 q8,-14 20,-8 q-6,10 -2,16 q-12,4 -20,-2 q-10,4 -20,-2 z" fill="' + p.accent + '"/></g>';
  };

  ART.desert = function (p) {
    return '<defs><linearGradient id="gDes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient>' +
      '<radialGradient id="gDesSun"><stop offset="0" stop-color="#fff8cf"/><stop offset="1" stop-color="' + p.accent2 + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gDes)"/>' +
      '<circle cx="200" cy="96" r="78" fill="url(#gDesSun)" class="a-pulse"/><circle cx="200" cy="96" r="34" fill="#fff2be"/>' +
      '<path d="M0,150 Q80,132 170,148 T400,140 L400,225 L0,225 Z" fill="' + p.land + '"/>' +
      '<path class="a-drift-dune" d="M0,176 Q100,162 200,176 T400,170 L400,225 L0,225 Z" fill="' + p.land2 + '" opacity=".75"/>' +
      // 오아시스
      '<ellipse cx="120" cy="190" rx="54" ry="14" fill="' + p.water + '"/><ellipse cx="120" cy="187" rx="38" ry="6" fill="' + p.water2 + '" class="a-pulse"/>' +
      '<g transform="translate(96 186)"><g class="a-sway"><rect x="-2.5" y="-44" width="5" height="44" rx="2" fill="' + p.ink + '"/><path d="M0,-44 Q-18,-54 -28,-42 Q-14,-43 -2,-34 Z M0,-44 Q18,-54 28,-42 Q14,-43 2,-34 Z M0,-44 Q-10,-60 -22,-54 Q-8,-48 0,-36 Z M0,-44 Q10,-60 22,-54 Q8,-48 0,-36 Z" fill="' + p.land2 + '"/></g></g>' +
      '<g transform="translate(144 188)"><g class="a-sway" style="animation-delay:-1.1s"><rect x="-2" y="-34" width="4" height="34" rx="2" fill="' + p.ink + '"/><path d="M0,-34 Q-14,-42 -22,-32 Q-10,-33 -2,-26 Z M0,-34 Q14,-42 22,-32 Q10,-33 2,-26 Z" fill="' + p.land2 + '"/></g></g>' +
      camel(280, 200, .7, p.ink, 'a-bob');
  };

  ART.island = function (p) {
    return '<defs><linearGradient id="gIsl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gIsl)"/>' +
      '<circle cx="86" cy="48" r="30" fill="' + p.accent2 + '" opacity=".35" class="a-pulse"/><circle cx="86" cy="48" r="18" fill="#fff6cf"/>' +
      cloud(300, 40, .9, 2) + cloud(190, 28, .6, 5) +
      '<ellipse cx="220" cy="158" rx="86" ry="26" fill="' + p.land2 + '"/><ellipse cx="212" cy="150" rx="58" ry="18" fill="' + p.land + '"/>' +
      '<path d="M212,150 Q226,110 246,104 Q236,126 244,150 Z" fill="' + p.land2 + '"/><circle cx="250" cy="100" r="5" fill="' + p.accent + '" class="a-pulse"/>' +
      '<g transform="translate(180 148)"><g class="a-sway"><rect x="-2.5" y="-36" width="5" height="36" rx="2" fill="' + p.ink + '"/><path d="M0,-36 Q-16,-46 -26,-36 Q-12,-37 -2,-28 Z M0,-36 Q16,-46 26,-36 Q12,-37 2,-28 Z M0,-36 Q-8,-52 -18,-48 Q-8,-42 0,-30 Z M0,-36 Q8,-52 18,-48 Q8,-42 0,-30 Z" fill="' + p.land2 + '"/></g></g>' +
      '<path d="M150,150 L168,132 L184,150 Z" fill="' + p.accent + '"/><rect x="158" y="146" width="16" height="10" fill="' + p.light + '"/>' +
      waves(164, p.water, .85, 'a-wave', 0) + waves(186, p.water2, .6, 'a-wave', -2) + waves(204, p.water, .95, 'a-wave', -4) +
      // 돛단배(아웃리거 카누)
      '<g class="a-bob"><g transform="translate(316 186)"><path d="M-30,0 Q-26,10 0,10 Q26,10 30,0 Z" fill="' + p.ink + '"/><rect x="-2" y="-30" width="3" height="32" fill="' + p.ink + '"/><path d="M1,-28 Q18,-18 14,-2 L1,-2 Z" fill="' + p.light + '"/><line x1="-30" y1="4" x2="-52" y2="4" stroke="' + p.ink + '" stroke-width="2.5"/><ellipse cx="-48" cy="6" rx="10" ry="3.5" fill="' + p.ink + '"/></g></g>';
  };

  ART.ice = function (p) {
    return '<defs><linearGradient id="gIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14204f"/><stop offset=".6" stop-color="#3f61a8"/><stop offset="1" stop-color="#9fd3f0"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gIce)"/>' + stars(14, 23) +
      '<g class="a-aurora"><path d="M-20,70 Q60,20 140,62 T300,58 T440,70" fill="none" stroke="#7dffcf" stroke-width="22" stroke-linecap="round" opacity=".55"/></g>' +
      '<g class="a-aurora" style="animation-delay:-1.6s"><path d="M-20,92 Q80,48 170,86 T330,80 T440,96" fill="none" stroke="#c69bff" stroke-width="16" stroke-linecap="round" opacity=".45"/></g>' +
      '<path d="M0,160 L56,104 L100,140 L150,84 L206,138 L262,100 L320,142 L366,112 L400,150 L400,170 L0,170 Z" fill="#cfe8f7"/>' +
      '<path d="M150,84 L172,110 L158,104 L148,114 L138,104 L128,110 Z M262,100 L280,120 L266,116 L258,124 L250,114 Z" fill="#fff"/>' +
      '<path d="M0,168 Q100,156 200,168 T400,162 L400,225 L0,225 Z" fill="' + p.water + '"/>' +
      '<path class="a-wave" d="M-40,186 q20,-7 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 L480,225 L-40,225 Z" fill="' + p.water2 + '" opacity=".8"/>' +
      '<ellipse cx="70" cy="192" rx="26" ry="8" fill="#fff" opacity=".85"/><ellipse cx="330" cy="196" rx="34" ry="9" fill="#fff" opacity=".85"/><ellipse cx="210" cy="204" rx="18" ry="6" fill="#fff" opacity=".8"/>';
  };

  ART.palace = function (p) {
    return '<defs><linearGradient id="gPal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky1 + '"/><stop offset="1" stop-color="' + p.sky2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="225" fill="url(#gPal)"/>' +
      '<circle cx="72" cy="48" r="30" fill="' + p.accent2 + '" opacity=".4" class="a-pulse"/><circle cx="72" cy="48" r="18" fill="#fff6cf"/>' +
      cloud(310, 36, .9, 2) +
      // 궁궐
      '<g class="a-rise"><rect x="104" y="168" width="192" height="16" fill="' + p.land2 + '"/><rect x="120" y="154" width="160" height="14" fill="' + p.light + '" opacity=".85"/>' +
      // 기둥
      '<rect x="124" y="112" width="10" height="44" fill="' + p.accent + '"/><rect x="156" y="112" width="10" height="44" fill="' + p.accent + '"/><rect x="195" y="112" width="10" height="44" fill="' + p.accent + '"/><rect x="234" y="112" width="10" height="44" fill="' + p.accent + '"/><rect x="266" y="112" width="10" height="44" fill="' + p.accent + '"/>' +
      // 1층 지붕
      '<path d="M96,112 Q200,86 304,112 L290,124 L110,124 Z" fill="' + p.ink + '"/><path d="M110,120 H290" stroke="' + p.accent2 + '" stroke-width="3"/>' +
      // 2층 누각
      '<rect x="146" y="82" width="108" height="18" fill="' + p.accent + '"/><rect x="156" y="86" width="12" height="10" fill="' + p.accent2 + '"/><rect x="184" y="86" width="12" height="10" fill="' + p.accent2 + '"/><rect x="212" y="86" width="12" height="10" fill="' + p.accent2 + '"/><rect x="240" y="86" width="12" height="10" fill="' + p.accent2 + '"/>' +
      // 2층 지붕
      '<path d="M126,82 Q200,50 274,82 L262,92 L138,92 Z" fill="' + p.ink + '"/><circle cx="200" cy="56" r="6" fill="' + p.accent2 + '"/></g>' +
      // 등롱
      '<g transform="translate(120 124)"><g class="a-sway" style="transform-origin:50% 0%"><line x1="0" y1="0" x2="0" y2="16" stroke="' + p.ink + '" stroke-width="1.5"/><circle cx="0" cy="24" r="8" fill="' + p.accent2 + '" class="a-flicker"/><circle cx="0" cy="24" r="8" fill="none" stroke="' + p.accent + '" stroke-width="2"/></g></g>' +
      '<g transform="translate(280 124)"><g class="a-sway" style="transform-origin:50% 0%;animation-delay:-1s"><line x1="0" y1="0" x2="0" y2="16" stroke="' + p.ink + '" stroke-width="1.5"/><circle cx="0" cy="24" r="8" fill="' + p.accent2 + '" class="a-flicker"/><circle cx="0" cy="24" r="8" fill="none" stroke="' + p.accent + '" stroke-width="2"/></g></g>' +
      '<rect y="184" width="400" height="41" fill="' + p.land + '"/>' +
      '<g class="a-fall" style="animation-delay:.4s"><ellipse cx="60" cy="90" rx="4.5" ry="2.4" fill="#ffb7cd"/></g><g class="a-fall" style="animation-delay:2s"><ellipse cx="340" cy="70" rx="4.5" ry="2.4" fill="#ffb7cd"/></g>';
  };

  function render(artKey, palKey, opts) {
    var fn = ART[artKey] || ART.dawn;
    var pk = palKey && PAL[palKey] ? palKey : DEFAULT_PAL[artKey] || 'day';
    try { return fn(PAL[pk], opts || {}); }
    catch (e) { return '<rect width="400" height="225" fill="#bfe7ff"/>'; }
  }

  window.ATLAS_ART = { render: render, PAL: PAL, DEFAULT_PAL: DEFAULT_PAL, ART: ART };
})();
