/* ==========================================================================
   세계사 아틀라스 — app.js
   지도(팬·줌·라벨·핀), 통합 검색, 세계사 타임라인, 국가·이슈 상세, 장면 재생기
   ========================================================================== */
(function () {
  'use strict';

  var COUNTRIES = window.ATLAS_COUNTRIES || [];
  var ISSUES = window.ATLAS_ISSUES || [];

  var ERA_LABEL = { anc: '고대', med: '중세', mod: '근대', con: '현대' };
  var ERA_EMOJI = { anc: '🏺', med: '🏰', mod: '⛵', con: '🚀' };
  var CONT_CLASS = {
    '아시아': 'cont-asia', '유럽': 'cont-europe', '아프리카': 'cont-africa',
    '북아메리카': 'cont-namerica', '남아메리카': 'cont-samerica', '오세아니아': 'cont-oceania'
  };
  var CONT_COLOR = {
    '아시아': '#ffbd59', '유럽': '#a993f7', '아프리카': '#ff905e',
    '북아메리카': '#52d1a6', '남아메리카': '#f97fa6', '오세아니아': '#4cc9e8'
  };
  var CONT_ORDER = ['아시아', '유럽', '아프리카', '북아메리카', '남아메리카', '오세아니아'];
  var REG_ORDER = ['전 세계', '유럽', '동아시아', '서아시아', '남아시아', '아메리카', '아프리카', '오세아니아'];
  var MAJOR = new Set(['US', 'CN', 'IN', 'RU', 'JP', 'DE', 'GB', 'FR', 'IT', 'ES', 'CA', 'AU', 'BR', 'MX', 'KR', 'ID', 'TR', 'SA', 'IR', 'EG', 'ZA', 'NG', 'AR', 'PK', 'BD', 'VN', 'TH', 'PH', 'PL', 'UA', 'SE', 'NO', 'FI', 'NL', 'BE', 'CH', 'AT', 'GR', 'PT', 'KZ', 'MN', 'CU', 'CO', 'PE', 'CL', 'NZ', 'MY', 'SG', 'IL', 'IQ', 'AE', 'DZ', 'MA', 'ET', 'KE', 'AF', 'MM', 'UZ', 'VE', 'SD', 'CD']);
  var EXTRA_ALIAS = {
    US: ['미합중국', 'USA', 'America'], GB: ['Britain', 'UK', 'England', '잉글랜드'], KR: ['대한민국', '남한'],
    KP: ['조선', 'DPRK'], CN: ['중화인민공화국'], RU: ['Russian Federation'], TR: ['터키', 'Turkey'],
    CZ: ['Czech Republic'], NL: ['Holland'], VA: ['Holy See', '교황청'], PS: ['Palestine'], TH: ['타이', 'Siam'],
    MM: ['버마', 'Burma'], SZ: ['스와질란드', 'Swaziland'], TL: ['East Timor'], CD: ['DR Congo', '민주콩고', '자이르'],
    CG: ['Congo Republic'], CI: ['Ivory Coast'], CV: ['Cape Verde'], FM: ['Micronesia'], ZA: ['남아공'],
    DE: ['Germany', '독일연방'], FR: ['France', '프랑스공화국'], JP: ['Japan', '일본국'], IN: ['India', 'Bharat'],
    BR: ['Brazil'], CA: ['Canada'], AU: ['Australia', '오스트레일리아'], NZ: ['New Zealand'], MX: ['Mexico'],
    EG: ['Egypt'], GR: ['Greece', 'Hellas'], IT: ['Italy'], ES: ['Spain'], PT: ['Portugal'], SE: ['Sweden'],
    NO: ['Norway'], FI: ['Finland'], DK: ['Denmark'], PL: ['Poland'], UA: ['Ukraine'], AR: ['Argentina'],
    CL: ['Chile'], PE: ['Peru'], CO: ['Colombia'], CU: ['Cuba'], IL: ['Israel'], IQ: ['Iraq'], SY: ['Syria'],
    IR: ['Iran', 'Persia'], SA: ['Saudi Arabia', '사우디'], AE: ['UAE'], AF: ['Afghanistan'], PK: ['Pakistan'],
    BD: ['Bangladesh'], PH: ['Philippines'], MY: ['Malaysia'], SG: ['Singapore'], ID: ['Indonesia'], VN: ['Vietnam'],
    MN: ['Mongolia'], KZ: ['Kazakhstan'], NG: ['Nigeria'], KE: ['Kenya'], ET: ['Ethiopia'], MA: ['Morocco'],
    DZ: ['Algeria'], TN: ['Tunisia'], LY: ['Libya'], SD: ['Sudan'], BE: ['Belgium'], AT: ['Austria'],
    HU: ['Hungary'], RO: ['Romania'], BG: ['Bulgaria'], RS: ['Serbia'], HR: ['Croatia'], IE: ['Ireland'],
    IS: ['Iceland'], QA: ['Qatar'], KW: ['Kuwait'], JO: ['Jordan'], LB: ['Lebanon'], OM: ['Oman'],
    YE: ['Yemen'], GE: ['Georgia'], AM: ['Armenia'], AZ: ['Azerbaijan'], UZ: ['Uzbekistan'], KH: ['Cambodia'],
    LA: ['Laos'], NP: ['Nepal'], LK: ['Sri Lanka'], BT: ['Bhutan'], MV: ['Maldives']
  };

  // ---------- 유틸 ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }
  function pad3(v) { return v == null || v === '' ? '' : String(v).padStart(3, '0'); }
  function fmtPop(n) {
    if (n == null || isNaN(n)) return '—';
    n = Number(n);
    if (n >= 1e8) return (n / 1e8).toFixed(1).replace(/\.0$/, '') + '억 명';
    if (n >= 1e4) return Math.round(n / 1e4).toLocaleString('ko-KR') + '만 명';
    return Math.round(n).toLocaleString('ko-KR') + '명';
  }
  function fmtArea(n) {
    if (n == null || isNaN(n)) return '—';
    n = Number(n);
    var d = n < 10 ? 2 : 0;
    return n.toLocaleString('ko-KR', { maximumFractionDigits: d }) + ' km²';
  }

  var byId = new Map();
  var byN3 = new Map();
  var byIssueId = new Map();

  COUNTRIES.forEach(function (c) {
    c.hist = c.hist || [];
    c._id = c.id;
    c._major = MAJOR.has(c.c2);
    var aliases = (c.alias || []).concat(EXTRA_ALIAS[c.c2] || []);
    c._hay = norm([c.ko, c.en, c.enOff, c.capKo, c.capEn, c.c3, c.c2].concat(aliases).join(' '));
    byId.set(c.id, c);
    byN3.set(c.n3, c);
  });
  ISSUES.forEach(function (it) {
    it.hist = it.hist || [];
    it._hay = norm([it.title, it.year, it.summary, it.people, (it.kw || []).join(' '), it.reg, (it.places || '')].join(' '));
    byIssueId.set(it.id, it);
  });

  // ======================================================================
  //  지도
  // ======================================================================
  var map = (function () {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.getElementById('map');
    var wrap = document.getElementById('mapWrap');
    var mapRoot = document.getElementById('mapRoot');
    var countriesG = document.getElementById('countries');
    var graticuleEl = document.getElementById('graticule');
    var pinLayer = document.getElementById('pinLayer');
    var labelLayer = document.getElementById('labelLayer');
    var hint = document.getElementById('mapHint');
    var legendEl = document.getElementById('legend');
    var zoomIn = document.getElementById('zoomIn');
    var zoomOut = document.getElementById('zoomOut');
    var zoomReset = document.getElementById('zoomReset');
    var oceanSphere = document.getElementById('oceanSphere');
    var oceanShade = document.getElementById('oceanShade');
    var oceanGlint = document.getElementById('oceanGlint');
    var sphereClipPath = document.getElementById('sphereClipPath');
    var landShadow = document.getElementById('landShadow');
    var landSilhouette = document.getElementById('landSilhouette');
    var tropicLayer = document.getElementById('tropicLayer');
    var mapNoteLayer = document.getElementById('mapNoteLayer');

    var w = 0, h = 0, projection = null, pathGen = null;
    var worldBox = { x0: 0, y0: 0, x1: 0, y1: 0 };
    var wcx = 0, wcy = 0;
    var state = { cx: 0, cy: 0, k: 1 };
    var anim = null;
    var selectedId = null;
    var pins = [];
    var labels = [];
    var countryEls = {};
    var hintGone = false;
    var legendActive = null;
    var K_MAX = 14;
    var mapNotes = [];
    var zoomedCls = false;
    var builtOnce = false;

    function hideHint() {
      if (hintGone) return;
      hintGone = true;
      hint.classList.add('gone');
    }

    function polygonsOf(f) {
      var g = f.geometry || f;
      if (!g || !g.coordinates) return [];
      return g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    }
    function polyArea(poly) { return d3.geoArea({ type: 'Polygon', coordinates: poly }); }
    function largestPoly(polys) {
      var best = null, ba = -1;
      polys.forEach(function (p) { var a = polyArea(p); if (a > ba) { ba = a; best = p; } });
      return best;
    }

    // ---------- Polylabel (pole of inaccessibility) ----------
    // 영토 폴리곤 '안쪽'에 있으면서 경계에서 가장 멀리 떨어진 시각적 중심을 찾는다.
    // (Mapbox polylabel 알고리즘을 외부 라이브러리 없이 순수 JS로 축약 구현)
    function segDistSq(px, py, a, b) {
      var ax = a[0], ay = a[1], bx = b[0], by = b[1];
      var dx = bx - ax, dy = by - ay;
      var len = dx * dx + dy * dy;
      var t = len ? ((px - ax) * dx + (py - ay) * dy) / len : 0;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      var ex = ax + t * dx - px, ey = ay + t * dy - py;
      return ex * ex + ey * ey;
    }
    // rings: [외곽링, 구멍링...]
    function polyDist(x, y, rings) {
      var inside = false, min = Infinity;
      for (var k = 0; k < rings.length; k++) {
        var ring = rings[k];
        for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          var a = ring[i], b = ring[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
          var d = segDistSq(x, y, a, b);
          if (d < min) min = d;
        }
      }
      return (inside ? 1 : -1) * Math.sqrt(min);
    }
    function ringCentroid(ring) {
      var area = 0, cx = 0, cy = 0;
      for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        var a = ring[i], b = ring[j];
        var f = a[0] * b[1] - b[0] * a[1];
        area += f; cx += (a[0] + b[0]) * f; cy += (a[1] + b[1]) * f;
      }
      if (!area) return [ring[0][0], ring[0][1]];
      return [cx / (3 * area), cy / (3 * area)];
    }
    function polylabel(rings, precision) {
      var outer = rings[0];
      if (!outer || outer.length < 4) return null;
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (var i = 0; i < outer.length; i++) {
        var p = outer[i];
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      var pw = maxX - minX, ph = maxY - minY;
      if (!(pw > 0) || !(ph > 0)) return null;
      precision = precision || 0.5;
      var cellSize = Math.min(pw, ph);
      var half = cellSize / 2;
      // 이진 최대 힙 (cell.max 기준)
      var queue = [];
      function push(c) {
        queue.push(c);
        var i = queue.length - 1;
        while (i > 0) {
          var par = (i - 1) >> 1;
          if (queue[par].max >= queue[i].max) break;
          var t = queue[par]; queue[par] = queue[i]; queue[i] = t; i = par;
        }
      }
      function pop() {
        var top = queue[0], last = queue.pop();
        if (queue.length) {
          queue[0] = last;
          var i = 0;
          for (;;) {
            var l = i * 2 + 1, r = l + 1, m = i;
            if (l < queue.length && queue[l].max > queue[m].max) m = l;
            if (r < queue.length && queue[r].max > queue[m].max) m = r;
            if (m === i) break;
            var t = queue[m]; queue[m] = queue[i]; queue[i] = t; i = m;
          }
        }
        return top;
      }
      function cell(x, y, hh) {
        var d = polyDist(x, y, rings);
        return { x: x, y: y, h: hh, d: d, max: d + hh * Math.SQRT2 };
      }
      for (var gx = minX; gx < maxX; gx += cellSize) {
        for (var gy = minY; gy < maxY; gy += cellSize) push(cell(gx + half, gy + half, half));
      }
      var c0 = ringCentroid(outer);
      var best = cell(c0[0], c0[1], 0);
      var bboxCell = cell(minX + pw / 2, minY + ph / 2, 0);
      if (bboxCell.d > best.d) best = bboxCell;
      var guard = 0;
      while (queue.length && guard++ < 6000) {
        var c = pop();
        if (c.d > best.d) best = c;
        if (c.max - best.d <= precision) continue;
        var h2 = c.h / 2;
        push(cell(c.x - h2, c.y - h2, h2));
        push(cell(c.x + h2, c.y - h2, h2));
        push(cell(c.x - h2, c.y + h2, h2));
        push(cell(c.x + h2, c.y + h2, h2));
      }
      return [best.x, best.y];
    }
    // 경위도 링을 투영한 2D 링으로 (날짜변경선을 넘는 러시아 등은 이어 붙임)
    function projectRing(ring, worldW, baseX) {
      var out = [], offset = 0, prev = null, sumX = 0;
      for (var i = 0; i < ring.length; i++) {
        var pt = projection([ring[i][0], ring[i][1]]) || [w / 2, h / 2];
        var x = pt[0] + offset;
        if (prev !== null) {
          var dx = x - prev;
          if (dx > worldW / 2) { offset -= worldW; x -= worldW; }
          else if (dx < -worldW / 2) { offset += worldW; x += worldW; }
        }
        out.push([x, pt[1]]);
        sumX += x; prev = x;
      }
      if (baseX !== undefined && out.length) {
        var shift = Math.round((baseX - sumX / out.length) / worldW) * worldW;
        if (shift) for (var j = 0; j < out.length; j++) out[j][0] += shift;
      }
      return out;
    }

    function clusterBounds(f, worldW) {
      var polys = polygonsOf(f);
      if (!polys.length) return null;
      var main = largestPoly(polys);
      var mc = d3.geoCentroid({ type: 'Polygon', coordinates: main });
      var mp = projection(mc) || [w / 2, h / 2];
      var maxDx = w * 0.33;
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      polys.forEach(function (poly) {
        var ctr = d3.geoCentroid({ type: 'Polygon', coordinates: poly });
        if (!isFinite(ctr[0]) || !isFinite(ctr[1])) return;
        if (d3.geoDistance(ctr, mc) > 0.5) return; // 너무 먼 섬(해외 영토 등)은 빼고
        var cp = projection(ctr);
        if (!cp || Math.abs(cp[0] - mp[0]) > maxDx) return; // 날짜변경선 너머로 투영된 섬도 빼고
        var b = pathGen.bounds({ type: 'Polygon', coordinates: poly });
        if (!isFinite(b[0][0]) || !isFinite(b[0][1])) return;
        x0 = Math.min(x0, b[0][0]); y0 = Math.min(y0, b[0][1]);
        x1 = Math.max(x1, b[1][0]); y1 = Math.max(y1, b[1][1]);
      });
      if (!isFinite(x0)) {
        var mb = pathGen.bounds({ type: 'Polygon', coordinates: main });
        x0 = mb[0][0]; y0 = mb[0][1]; x1 = mb[1][0]; y1 = mb[1][1];
      }
      // 라벨 앵커: 가장 큰 폴리곤 '내부'의 시각적 중심 (실패하면 기하학적 중심으로 대체)
      var cx = mp[0], cy = mp[1];
      try {
        var outer = projectRing(main[0], worldW);
        var bx = 0;
        for (var q = 0; q < outer.length; q++) bx += outer[q][0];
        bx = outer.length ? bx / outer.length : 0;
        var rings = [outer];
        for (var hI = 1; hI < main.length; hI++) rings.push(projectRing(main[hI], worldW, bx));
        var pl = polylabel(rings, 0.5);
        if (pl && isFinite(pl[0]) && isFinite(pl[1]) && polyDist(pl[0], pl[1], rings) > 0) { cx = pl[0]; cy = pl[1]; }
      } catch (_) { }
      return { x0: x0, y0: y0, x1: x1, y1: y1, cx: cx, cy: cy, w: Math.max(x1 - x0, 8), h: Math.max(y1 - y0, 8) };
    }

    function build() {
      var rw = wrap.clientWidth, rh = wrap.clientHeight;
      if (rw < 30 || rh < 30) return;
      // 창 크기가 바뀌어 다시 그릴 때는 보고 있던 위치·확대 상태를 그대로 보존한다.
      // (첫 ResizeObserver 알림이 딥링크/검색 포커스를 덮어써 초기 화면으로 돌아가던 것도 막음)
      var keep = builtOnce ? { cx: state.cx, cy: state.cy, k: state.k } : null;
      w = Math.round(rw); h = Math.round(rh);
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);

      projection = d3.geoNaturalEarth1().fitExtent([[10, 10], [w - 10, h - 10]], { type: 'Sphere' });
      pathGen = d3.geoPath(projection);

      // 지구본 타원(바다) — Natural Earth 도법의 외곽 형태
      var sphereD = pathGen({ type: 'Sphere' }) || '';
      if (oceanSphere) oceanSphere.setAttribute('d', sphereD);
      if (oceanShade) oceanShade.setAttribute('d', sphereD);
      if (oceanGlint) oceanGlint.setAttribute('d', sphereD);
      if (sphereClipPath) sphereClipPath.setAttribute('d', sphereD);

      graticuleEl.setAttribute('d', pathGen(d3.geoGraticule10()) || '');

      // 적도·북회귀선·남회귀선 (학습용 점선)
      if (tropicLayer) {
        var parallelD = function (lat) {
          var pts = [];
          for (var lon = -180; lon <= 180; lon += 2) pts.push([lon, lat]);
          return pathGen({ type: 'LineString', coordinates: pts }) || '';
        };
        tropicLayer.innerHTML =
          '<path class="tropic equator" d="' + parallelD(0) + '"/>' +
          '<path class="tropic" d="' + parallelD(23.436) + '"/>' +
          '<path class="tropic" d="' + parallelD(-23.436) + '"/>';
      }

      var topo = window.WORLD_TOPO;
      var fc = topojson.feature(topo, topo.objects.countries);

      // 110m 해안선 실루엣 — 연안 얕은 바다(셸프)·육지 그림자용(가바운 레이어)
      if (landSilhouette && window.WORLD_LAND110) {
        try {
          var lf = topojson.feature(window.WORLD_LAND110, window.WORLD_LAND110.objects.countries);
          landSilhouette.setAttribute('d', pathGen(lf) || '');
        } catch (_) { }
      }

      var wb = pathGen.bounds({ type: 'Sphere' });
      worldBox = { x0: wb[0][0], y0: wb[0][1], x1: wb[1][0], y1: wb[1][1] };
      wcx = (worldBox.x0 + worldBox.x1) / 2; wcy = (worldBox.y0 + worldBox.y1) / 2;
      var worldW = worldBox.x1 - worldBox.x0;

      // 같은 국가 코드를 쓰는 부속 도서(예: 호주 + Ashmore and Cartier Is.)는 하나로 합는다
      var groups = {}, order = [], antFeat = null;
      fc.features.forEach(function (f) {
        var n3 = pad3(f.id);
        if (n3 === '010') { antFeat = f; return; }
        var c = byN3.get(n3);
        if (!c) { order.push({ other: f }); return; }
        if (!groups[c.id]) { groups[c.id] = []; order.push({ cid: c.id }); }
        groups[c.id].push(f);
      });
      function mergedFeature(list) {
        if (list.length === 1) return list[0];
        var polys = [];
        list.forEach(function (f) { polygonsOf(f).forEach(function (p) { polys.push(p); }); });
        return { type: 'Feature', id: list[0].id, properties: list[0].properties || {}, geometry: { type: 'MultiPolygon', coordinates: polys } };
      }

      // 국가별 명도 변주 — 이웃한 나라끼리 되도록 다른 단계(0~3)가 되게 배정
      var shadeOf = {};
      (function () {
        var geoms = (topo.objects && topo.objects.countries && topo.objects.countries.geometries) || [];
        var nbrs = null;
        try { if (topojson.neighbors && geoms.length) nbrs = topojson.neighbors(geoms); } catch (_) { nbrs = null; }
        var idByGeo = geoms.map(function (g) { var c = byN3.get(pad3(g.id)); return c ? c.id : null; });
        var adj = {};
        if (nbrs) {
          geoms.forEach(function (g, i) {
            var id = idByGeo[i]; if (!id) return;
            (nbrs[i] || []).forEach(function (j) {
              var oid = idByGeo[j];
              if (oid && oid !== id) (adj[id] = adj[id] || []).push(oid);
            });
          });
        }
        var hsh = function (s) { var hv = 0; for (var i = 0; i < s.length; i++) hv = (hv * 31 + s.charCodeAt(i)) >>> 0; return hv; };
        var sorted = COUNTRIES.slice().sort(function (a, b) {
          var da = (adj[a.id] || []).length, db = (adj[b.id] || []).length;
          return db - da || hsh(a.c2) - hsh(b.c2);
        });
        sorted.forEach(function (c) {
          var cnt = [0, 0, 0, 0];
          (adj[c.id] || []).forEach(function (nid) { if (shadeOf[nid] != null) cnt[shadeOf[nid]]++; });
          var start = hsh(c.c2) % 4, best = start, bestCnt = Infinity;
          for (var s = 0; s < 4; s++) {
            var sh = (start + s) % 4;
            if (cnt[sh] < bestCnt) { bestCnt = cnt[sh]; best = sh; }
          }
          shadeOf[c.id] = best;
        });
      })();

      var featById = {};
      var html = '';
      order.forEach(function (item) {
        if (item.other) {
          var od = pathGen(item.other) || '';
          if (od) html += '<path class="cont-other" d="' + od + '"/>';
          return;
        }
        var c = byId.get(item.cid);
        if (!c) return;
        var f = mergedFeature(groups[c.id]);
        var d = pathGen(f);
        if (!d) return;
        featById[c.id] = f;
        html += '<path class="country ' + (CONT_CLASS[c.cont] || 'cont-other') + ' shade-' + (shadeOf[c.id] || 0) + '" data-cid="' + c.id + '" d="' + d + '"/>';
      });
      if (antFeat) {
        var antD = pathGen(antFeat) || '';
        if (antD) html += '<path class="cont-antarctica" d="' + antD + '"/>';
      }
      countriesG.innerHTML = html;
      countryEls = {};
      Array.prototype.forEach.call(countriesG.querySelectorAll('.country'), function (el) {
        countryEls[el.getAttribute('data-cid')] = el;
      });

      var pinList = [], labelList = [];
      var NS_ = NS;
      COUNTRIES.forEach(function (c) {
        var f = featById[c.id];
        c._feat = f || null;
        if (f) {
          c._areaPx = pathGen.area(f);
          var cb = clusterBounds(f, worldW);
          c._b = cb;
          c._ax = cb.cx; c._ay = cb.cy;
        } else {
          var ll = c.latlng || [0, 0];
          var pt = projection([ll[1], ll[0]]) || [w / 2, h / 2];
          c._b = { x0: pt[0] - 4, y0: pt[1] - 4, x1: pt[0] + 4, y1: pt[1] + 4, cx: pt[0], cy: pt[1], w: 8, h: 8 };
          c._ax = pt[0]; c._ay = pt[1]; c._areaPx = 0;
        }
        c._pin = !f || (c.area || 0) < 22000;
        // 폴리곤이 없는 나라(예: 투발루)만 대표 좌표를 핀 위치로 쓴다.
        // 폴리곤이 있으면 작은 나라도 폴리라벨(영토 내부의 시각적 중심)을 그대로 쓴다.
        if (c._pin && !f) {
          var llp = c.latlng || [0, 0];
          var ppt = projection([llp[1], llp[0]]);
          if (ppt) {
            c._ax = ppt[0]; c._ay = ppt[1];
            c._b.cx = ppt[0]; c._b.cy = ppt[1];
          }
        }
      });

      // 핀(작은 나라) — 인구 많은 순으로 겹치면 뒤의 것이 숨는다
      pinLayer.innerHTML = '';
      COUNTRIES.filter(function (c) { return c._pin; }).forEach(function (c) {
        var g = document.createElementNS(NS_, 'g');
        g.setAttribute('class', 'pin');
        g.setAttribute('data-cid', c.id);
        var hit = document.createElementNS(NS_, 'circle');
        hit.setAttribute('class', 'pin-hit');
        hit.setAttribute('r', '16');
        var halo = document.createElementNS(NS_, 'circle');
        halo.setAttribute('class', 'pin-halo');
        halo.setAttribute('r', '5');
        halo.setAttribute('stroke', CONT_COLOR[c.cont] || '#9fb7c9');
        var dot = document.createElementNS(NS_, 'circle');
        dot.setAttribute('class', 'pin-dot');
        dot.setAttribute('r', '4.3');
        dot.setAttribute('fill', CONT_COLOR[c.cont] || '#9fb7c9');
        g.appendChild(hit); g.appendChild(halo); g.appendChild(dot);
        g.style.display = 'none';
        pinLayer.appendChild(g);
        pinList.push({ id: c.id, x: c._ax, y: c._ay, node: g, pop: c.pop || 0 });
      });
      pins = pinList.sort(function (a, b) { return b.pop - a.pop; });

      // 라벨
      labelLayer.innerHTML = '';
      labels = COUNTRIES.map(function (c) {
        var t = document.createElementNS(NS_, 'text');
        t.setAttribute('class', 'mlabel' + (c._major ? ' major' : ''));
        t.textContent = c.ko;
        t.style.display = 'none';
        labelLayer.appendChild(t);
        return {
          id: c.id, x: c._ax, y: c._ay, node: t, text: c.ko, major: c._major ? 1 : 0, pin: c._pin ? 1 : 0,
          pri: c._major ? (1e12 + (c.pop || 0)) : (c.pop || 0) + (c.area || 0)
        };
      }).sort(function (a, b) { return b.pri - a.pri; });

      // 대양 이름·회귀선 이름 (지도와 함께 움직이는 지도 주석)
      if (mapNoteLayer) {
        var noteScale = w < 620 ? 0.78 : 1;
        var notes = [
          ['ocean-label', '태평양', -130, -30, 13.5, 1.1],
          ['ocean-label', '대서양', -34, 26, 13.5, 1.1],
          ['ocean-label', '인도양', 80, -26, 13.5, 1.1],
          ['ocean-label', '북극해', 25, 83, 12.5, 1],
          ['ocean-label', '남극해', 135, -64, 12.5, 1],
          ['tropic-label', '적도', -152, 2.9, 10, 0.7],
          ['tropic-label', '북회귀선', -152, 26.3, 10, 0.7],
          ['tropic-label', '남회귀선', -152, -20.5, 10, 0.7]
        ];
        mapNoteLayer.innerHTML = '';
        mapNotes = [];
        notes.forEach(function (n) {
          var pt = projection([n[2], n[3]]) || [w / 2, h / 2];
          var t = document.createElementNS(NS_, 'text');
          t.setAttribute('class', n[0]);
          t.setAttribute('x', pt[0].toFixed(1));
          t.setAttribute('y', pt[1].toFixed(1));
          t.setAttribute('text-anchor', 'middle');
          t.setAttribute('dominant-baseline', 'central');
          t.textContent = n[1];
          mapNoteLayer.appendChild(t);
          mapNotes.push({ node: t, fs: n[4] * noteScale, grow: n[5] });
        });
      }

      state = keep || { cx: wcx, cy: wcy, k: 1 };
      applyView();
      syncSelection();
      builtOnce = true;
    }

    function applyView() {
      if (!w) return;
      state.k = Math.max(1, Math.min(K_MAX, state.k));
      if (state.k <= 1.0001) { state.k = 1; state.cx = wcx; state.cy = wcy; }
      state.cx = Math.max(worldBox.x0, Math.min(worldBox.x1, state.cx));
      state.cy = Math.max(worldBox.y0, Math.min(worldBox.y1, state.cy));
      var k = state.k;
      var tx = w / 2 - k * state.cx;
      var ty = h / 2 - k * state.cy;
      mapRoot.setAttribute('transform', 'translate(' + tx.toFixed(2) + ' ' + ty.toFixed(2) + ') scale(' + k.toFixed(4) + ')');
      // 육지 그림자는 화면 픽셀 기준으로 살짝 아래오른쪽으로
      if (landShadow) landShadow.setAttribute('transform', 'translate(' + (tx + 1.6).toFixed(2) + ' ' + (ty + 2.4).toFixed(2) + ') scale(' + k.toFixed(4) + ')');
      var zoomed = k > 1.08;
      if (zoomed !== zoomedCls) { zoomedCls = zoomed; svg.classList.toggle('is-zoomed', zoomed); }
      layoutMapNotes(k);
      layoutPins(tx, ty, k);
      layoutLabels(tx, ty, k);
    }

    function layoutMapNotes(k) {
      for (var i = 0; i < mapNotes.length; i++) {
        var o = mapNotes[i];
        var fs = o.fs + (k - 1) * o.grow;
        if (fs > o.fs * 1.55) fs = o.fs * 1.55;
        o.node.setAttribute('font-size', (fs / k).toFixed(2));
      }
    }

    function layoutPins(tx, ty, k) {
      var shown = [];
      for (var i = 0; i < pins.length; i++) {
        var p = pins[i];
        var sx = tx + k * p.x, sy = ty + k * p.y;
        if (sx < 2 || sx > w - 2 || sy < 2 || sy > h - 2) { p.node.style.display = 'none'; continue; }
        if (p.id !== selectedId) {
          var hit = false;
          for (var j = 0; j < shown.length; j++) {
            var q = shown[j];
            if (Math.abs(q.x - sx) < 13 && Math.abs(q.y - sy) < 13) { hit = true; break; }
          }
          if (hit) { p.node.style.display = 'none'; continue; }
        }
        shown.push({ x: sx, y: sy });
        p.node.style.display = '';
        p.node.setAttribute('transform', 'translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')');
      }
    }

    function layoutLabels(tx, ty, k) {
      var cap = k < 1.2 ? 30 : k < 1.8 ? 60 : k < 2.8 ? 100 : k < 5 ? 150 : 999;
      var fs = k >= 4 ? 13 : 12;
      var boxes = [], count = 0;
      for (var i = 0; i < labels.length; i++) {
        var L = labels[i];
        var sx = tx + k * L.x, sy = ty + k * L.y;
        if (sx < -30 || sx > w + 30 || sy < (L.pin ? 14 : 0) || sy > h || count >= cap) { L.node.style.display = 'none'; continue; }
        var fsize = L.major ? fs + 1 : fs;
        var tw = L.text.length * fsize * 1.0 + 6;
        var ly = L.pin ? sy - 9 : sy; // 소국 핀은 핀 바로 위, 일반 국가는 영토 중심에 정중앙
        var bx0 = sx - tw / 2, bx1 = sx + tw / 2;
        var by0 = L.pin ? ly - fsize : ly - fsize * 0.62;
        var by1 = L.pin ? ly + 3 : ly + fsize * 0.62;
        var hit = false;
        for (var b = 0; b < boxes.length; b++) {
          var bb = boxes[b];
          if (bx0 < bb[2] + 2 && bx1 > bb[0] - 2 && by0 < bb[3] + 1 && by1 > bb[1] - 1) { hit = true; break; }
        }
        if (hit) { L.node.style.display = 'none'; continue; }
        boxes.push([bx0, by0, bx1, by1]);
        L.node.setAttribute('x', sx.toFixed(1));
        L.node.setAttribute('y', ly.toFixed(1));
        L.node.setAttribute('font-size', fsize);
        L.node.setAttribute('text-anchor', 'middle');
        L.node.setAttribute('dominant-baseline', L.pin ? 'auto' : 'central');
        L.node.style.display = '';
        count++;
      }
    }

    function select(id) {
      selectedId = id;
      syncSelection();
    }
    function syncSelection() {
      Object.keys(countryEls).forEach(function (cid) {
        countryEls[cid].classList.toggle('sel', cid === selectedId);
      });
      pins.forEach(function (p) { p.node.classList.toggle('sel', p.id === selectedId); });
      if (selectedId) applyView();
    }

    function animateTo(target, ms) {
      if (anim) cancelAnimationFrame(anim);
      var from = { cx: state.cx, cy: state.cy, k: state.k };
      var k1 = Math.max(1, Math.min(K_MAX, target.k));
      var t0 = performance.now(); var dur = ms || 750;
      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        state.k = from.k * Math.pow(k1 / from.k, e);
        state.cx = from.cx + (target.cx - from.cx) * e;
        state.cy = from.cy + (target.cy - from.cy) * e;
        applyView();
        if (p < 1) anim = requestAnimationFrame(step);
        else { anim = null; state.k = k1; state.cx = target.cx; state.cy = target.cy; applyView(); }
      }
      anim = requestAnimationFrame(step);
    }
    function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }

    function zoomAt(px, py, factor, animated) {
      stopAnim();
      var k0 = state.k;
      var k1 = Math.max(1, Math.min(K_MAX, k0 * factor));
      if (Math.abs(k1 - k0) < 1e-4) return;
      var bx = state.cx + (px - w / 2) / k0, by = state.cy + (py - h / 2) / k0;
      var target = { cx: bx - (px - w / 2) / k1, cy: by - (py - h / 2) / k1, k: k1 };
      if (animated) animateTo(target, 220);
      else { state.k = k1; state.cx = target.cx; state.cy = target.cy; applyView(); }
    }

    function resetView(animated) {
      stopAnim();
      legendActive = null; syncLegend();
      if (animated) animateTo({ cx: wcx, cy: wcy, k: 1 }, 550);
      else { state = { cx: wcx, cy: wcy, k: 1 }; applyView(); }
    }

    function focusCountry(id, animated) {
      var c = byId.get(id);
      if (!c || !c._b) return;
      stopAnim();
      var b = c._b;
      var padX = Math.min(110, w * 0.14), padY = Math.min(110, h * 0.14);
      var k = Math.min((w - padX * 2) / Math.max(b.w, 16), (h - padY * 2) / Math.max(b.h, 16));
      k = Math.max(1.35, Math.min(12, k));
      var target = { cx: b.cx, cy: b.cy, k: k };
      if (animated === false) { state = target; applyView(); }
      else animateTo(target, 760);
    }

    function focusContinent(cont) {
      if (legendActive === cont) { resetView(true); return; }
      legendActive = cont; syncLegend();
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      COUNTRIES.forEach(function (c) {
        if (c.cont !== cont || !c._b) return;
        x0 = Math.min(x0, c._b.x0); x1 = Math.max(x1, c._b.x1);
        y0 = Math.min(y0, c._b.y0); y1 = Math.max(y1, c._b.y1);
      });
      if (!isFinite(x0)) return;
      var bw = x1 - x0, bh = y1 - y0;
      var k = Math.min((w - 30) / bw, (h - 30) / bh);
      k = Math.max(1, Math.min(6, k));
      animateTo({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, k: k }, 700);
    }

    function syncLegend() {
      Array.prototype.forEach.call(legendEl.children, function (b) {
        b.classList.toggle('on', b.getAttribute('data-cont') === legendActive);
      });
    }

    // ---- 포인터 조작(드래그·핀치) ----
    var pointers = new Map();
    var drag = null, pinch = null;

    function midSvg(pts, rect) {
      return { x: (pts[0].x + pts[1].x) / 2 - rect.left, y: (pts[0].y + pts[1].y) / 2 - rect.top };
    }

    svg.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { svg.setPointerCapture(e.pointerId); } catch (_) { }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      stopAnim();
      if (pointers.size === 1) {
        drag = {
          px: e.clientX, py: e.clientY, cx: state.cx, cy: state.cy, moved: false, t0: performance.now(),
          target: (e.target && e.target.closest) ? e.target.closest('[data-cid]') : null
        };
        svg.classList.add('dragging');
      } else if (pointers.size === 2) {
        drag = null;
        var pts = Array.from(pointers.values());
        pinch = { d0: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1, k0: state.k, cx: state.cx, cy: state.cy, pts: [pts[0], pts[1]] };
      }
    });
    svg.addEventListener('pointermove', function (e) {
      var p = pointers.get(e.pointerId);
      if (!p) return;
      p.x = e.clientX; p.y = e.clientY;
      if (pointers.size === 2 && pinch) {
        var pts = Array.from(pointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        var rect = svg.getBoundingClientRect();
        var k1 = Math.max(1, Math.min(K_MAX, pinch.k0 * d / pinch.d0));
        var m0 = midSvg(pinch.pts, rect), m1 = midSvg(pts, rect);
        var bx = pinch.cx + (m0.x - w / 2) / pinch.k0, by = pinch.cy + (m0.y - h / 2) / pinch.k0;
        state.k = k1;
        state.cx = bx - (m1.x - w / 2) / k1;
        state.cy = by - (m1.y - h / 2) / k1;
        hideHint();
        applyView();
      } else if (pointers.size === 1 && drag) {
        var dx = e.clientX - drag.px, dy = e.clientY - drag.py;
        if (!drag.moved && Math.hypot(dx, dy) > 16) { drag.moved = true; hideHint(); }
        if (drag.moved) {
          state.cx = drag.cx - dx / state.k;
          state.cy = drag.cy - dy / state.k;
          applyView();
        }
      }
    });
    function endPointer(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      try { svg.releasePointerCapture(e.pointerId); } catch (_) { }
      if (pointers.size === 1) {
        var ent = Array.from(pointers.values())[0];
        pinch = null;
        drag = { px: ent.x, py: ent.y, cx: state.cx, cy: state.cy, moved: true, t0: performance.now(), target: null };
        return;
      }
      if (pointers.size === 0) {
        svg.classList.remove('dragging');
        if (drag && !drag.moved && e.type !== 'pointercancel' && typeof e.clientX === 'number') {
          var ux = e.clientX - drag.px, uy = e.clientY - drag.py;
          if (Math.hypot(ux, uy) > 16) drag.moved = true;
        }
        if (drag && !drag.moved && e.type !== 'pointercancel' && drag.target && (performance.now() - drag.t0) < 900) {
          var cid = drag.target.getAttribute('data-cid');
          var c = byId.get(cid);
          if (c) {
            hideHint();
            // 터치 뒤 브라우저가 보내는 합성 click(고스트 클릭)을 막아 상세 창이 바로 닫히지 않게 한다
            try { e.preventDefault(); } catch (_) { }
            suppressClickUntil = performance.now() + 450;
            openDetail('c', c);
          }
        }
        drag = null; pinch = null;
      }
    }
    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);

    // ---- 터치 기본 동작 흡수 (피클 앱 왼쪽 메뉴 스와이프 차단) ----
    // 안드로이드 WebView 안에서 지도를 왼쪽으로 드래그하면 앱 자체의 좌우 스와이프/왼쪽 메뉴로
    // 터치가 넘어갈 수 있다. 지도 위 터치의 기본 동작(스크롤·줌·합성 클릭)을 취소해 브라우저가
    // 이 터치를 '처리된 것'으로 보고 부모 뷰에 넘기지 않게 한다.
    // 지도 조작은 모두 위 pointer 이벤트로만 하므로 터치 기본 동작을 막아도 탭·드래그·핀치가 유지된다.
    // 이 리스너는 #map(svg)에만 붙으므로 그 위에 떠 있는 줌 버튼(.map-zoom)과 범례(.legend)는 영향받지 않는다.
    function absorbMapTouch(e) {
      if (e.cancelable !== false) { try { e.preventDefault(); } catch (_) { } }
      if (e.stopPropagation) e.stopPropagation();
    }
    svg.addEventListener('touchstart', absorbMapTouch, { passive: false });
    svg.addEventListener('touchmove', absorbMapTouch, { passive: false });

    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var rect = svg.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * 0.0018), false);
      hideHint();
    }, { passive: false });

    svg.addEventListener('dblclick', function (e) {
      var rect = svg.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, 1.9, true);
      hideHint();
    });

    zoomIn.addEventListener('click', function () { zoomAt(w / 2, h / 2, 1.55, true); hideHint(); });
    zoomOut.addEventListener('click', function () { zoomAt(w / 2, h / 2, 1 / 1.55, true); hideHint(); });
    zoomReset.addEventListener('click', function () { resetView(true); });

    // 범례
    legendEl.innerHTML = CONT_ORDER.map(function (c) {
      return '<button type="button" class="lg-chip" data-cont="' + c + '"><i style="background:' + CONT_COLOR[c] + '"></i>' + c + '</button>';
    }).join('');
    legendEl.addEventListener('click', function (e) {
      var b = e.target.closest('.lg-chip');
      if (b) { hideHint(); focusContinent(b.getAttribute('data-cont')); }
    });

    var rtime = 0;
    function scheduleRebuild() {
      clearTimeout(rtime);
      rtime = setTimeout(function () { build(); if (selectedId) applyView(); }, 140);
    }
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(scheduleRebuild);
      ro.observe(wrap);
    } else {
      window.addEventListener('resize', scheduleRebuild);
    }

    build();

    return {
      build: build,
      applyView: applyView,
      select: select,
      focusCountry: focusCountry,
      resetView: resetView,
      onShown: function () { if (w) applyView(); }
    };
  })();

  // ======================================================================
  //  장면 플레이어 — 앞·뒤 버튼으로 장면을 넘기고, 설명은 한 번에 다 보여 준다
  // ======================================================================
  function mountPlayer(root, scenes, opts) {
    opts = opts || {};
    var total = scenes.length;
    root.innerHTML =
      '<div class="stage-wrap">' +
      '<svg class="stage-art" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>' +
      '<div class="stage-top"><span class="chip chip-era"></span><span class="chip chip-year"></span></div>' +
      '</div>' +
      '<div class="caption"><div class="cap-title"></div><p class="cap-text"></p></div>' +
      '<div class="controls">' +
      '<button type="button" class="ctrl c-prev">◀ 이전 장면</button>' +
      '<span class="ctrl-count" aria-live="polite"></span>' +
      '<button type="button" class="ctrl c-next">다음 장면 ▶</button>' +
      '</div>' +
      '<div class="era-strip"></div>';

    var q = function (s) { return root.querySelector(s); };
    var stageArt = q('.stage-art'), eraChip = q('.chip-era'), yearChip = q('.chip-year');
    var capTitle = q('.cap-title'), capText = q('.cap-text');
    var stripEl = q('.era-strip'), prevBtn = q('.c-prev'), nextBtn = q('.c-next'), countEl = q('.ctrl-count');

    stripEl.innerHTML = scenes.map(function (sc, i) {
      return '<button type="button" class="era-chip era-' + sc.e + '" data-i="' + i + '">' +
        '<span class="ec-era">' + (ERA_LABEL[sc.e] || '') + '</span>' +
        '<span class="ec-year">' + esc(sc.y) + '</span>' +
        '<span class="ec-title">' + esc(sc.t) + '</span></button>';
    }).join('');
    var stripChips = Array.prototype.slice.call(stripEl.querySelectorAll('.era-chip'));

    var idx = 0;

    function show(i) {
      idx = Math.max(0, Math.min(total - 1, i));
      var sc = scenes[idx];
      stageArt.innerHTML = window.ATLAS_ART.render(sc.a || 'dawn', sc.p, { flag: opts.flag || null });
      eraChip.className = 'chip chip-era era-' + sc.e;
      eraChip.textContent = ERA_LABEL[sc.e] || '';
      yearChip.textContent = sc.y;
      countEl.textContent = (idx + 1) + ' / ' + total;
      capTitle.textContent = sc.t;
      capText.textContent = sc.s || '';
      prevBtn.disabled = idx <= 0;
      nextBtn.disabled = idx >= total - 1;
      stripChips.forEach(function (c, j) { c.classList.toggle('on', j === idx); });
      var chip = stripChips[idx];
      if (chip && chip.scrollIntoView) {
        try { chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (_) { }
      }
      if (opts.onChange) opts.onChange(idx);
    }

    function jump(i) { show(i); }

    prevBtn.addEventListener('click', function () { if (idx > 0) show(idx - 1); });
    nextBtn.addEventListener('click', function () { if (idx < total - 1) show(idx + 1); });
    stripEl.addEventListener('click', function (e) {
      var b = e.target.closest('.era-chip');
      if (b) jump(+b.getAttribute('data-i'));
    });

    show(opts.startScene || 0);

    return { jump: jump, stop: function () { } };
  }

  // ======================================================================
  //  상세 시트
  // ======================================================================
  var detailEl = document.getElementById('detail');
  var backdrop = document.getElementById('detailBackdrop');
  var playerCtl = null;
  var detailOpen = false;
  var detailOpenedAt = 0;
  var backdropDownOnSelf = false;
  var suppressClickUntil = 0;
  // 지도 탭으로 상세를 연 직후 브라우저가 보내는 합성 click을 문서 단계에서 흡수해,
  // 방금 올라온 상세 화면 안의 버튼이 엉뚱하게 눌리거나 창이 닫히지 않게 한다.
  document.addEventListener('click', function (e) {
    if (performance.now() < suppressClickUntil) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  function openDetail(kind, item, opts) {
    opts = opts || {};
    if (playerCtl) { playerCtl.stop(); playerCtl = null; }
    var isCountry = kind === 'c';
    var headHtml, bodyTop;
    if (isCountry) {
      headHtml =
        '<div class="d-flag"><img src="' + item.flag + '" alt="' + esc(item.ko) + ' 국기"></div>' +
        '<div class="d-headtxt">' +
        '<div class="d-eyebrow">국가 · ' + esc(item.contLabel) + ' · ' + item.hist.length + '개 장면</div>' +
        '<h2 class="d-title">' + esc(item.ko) + '</h2>' +
        '<div class="d-sub">' + esc(item.en) + ' · ' + esc(item.enOff) + '</div>' +
        '</div>';
      bodyTop =
        '<div class="facts">' +
        '<div class="fact"><b>인구</b><span title="' + (item.pop != null ? Number(item.pop).toLocaleString('ko-KR') + '명' : '') + '">' + fmtPop(item.pop) + '</span><em>' + (item.popYear || '') + '년 기준</em></div>' +
        '<div class="fact"><b>면적</b><span>' + Number(item.area).toLocaleString('ko-KR', { maximumFractionDigits: item.area < 10 ? 2 : 0 }) + '</span><em>km²</em></div>' +
        '<div class="fact"><b>수도</b><span>' + esc(item.capKo) + '</span><em>' + esc(item.capEn) + '</em></div>' +
        '<div class="fact"><b>대륙</b><span>' + esc(item.contLabel) + '</span><em>' + item.hist.length + '개 장면</em></div>' +
        '</div>';
    } else {
      headHtml =
        '<div class="d-flag" style="display:grid;place-items:center;font-size:26px;background:#fff3dc">' + (ERA_EMOJI[item.e] || '📜') + '</div>' +
        '<div class="d-headtxt">' +
        '<div class="d-eyebrow">세계사 · ' + (ERA_LABEL[item.e] || '') + ' · ' + esc(item.reg || '') + '</div>' +
        '<h2 class="d-title">' + esc(item.title) + '</h2>' +
        '<div class="d-sub">' + esc(item.year) + '</div>' +
        '</div>';
      bodyTop =
        '<div class="isum era-' + item.e + '">' +
        '<div class="is-top"><span class="tag era">' + (ERA_LABEL[item.e] || '') + '</span><span class="tag">' + esc(item.year) + '</span><span class="tag">' + esc(item.reg || '') + '</span></div>' +
        '<p>' + esc(item.summary) + '</p>' +
        (item.people ? '<div class="is-people"><b>주요 인물·지역</b>' + esc(item.people) + '</div>' : '') +
        '</div>';
    }
    var scenes = item.hist;
    if (!scenes || !scenes.length) {
      scenes = [{ e: 'anc', y: '준비 중', t: '이야기를 준비하고 있어요', s: '이 나라의 역사 이야기는 곧 추가될 예정이에요.', a: 'dawn', p: 'day' }];
    }
    detailEl.classList.remove('open');
    detailEl.innerHTML =
      '<header class="d-head">' +
      '<button type="button" class="d-close" aria-label="닫기">←</button>' + headHtml +
      '</header>' +
      '<div class="d-scroll">' + bodyTop +
      '<div class="player"></div>' +
      '<div class="story"><h3>한눈에 보는 이야기 순서</h3><ol class="story-list">' +
      scenes.map(function (sc, i) {
        return '<li class="story-li"><button type="button" class="story-item era-' + sc.e + '" data-i="' + i + '">' +
          '<span class="si-era">' + (ERA_LABEL[sc.e] || '') + '</span>' +
          '<span class="si-body"><small>' + esc(sc.y) + '</small><b>' + esc(sc.t) + '</b><p>' + esc(sc.s) + '</p></span></button></li>';
      }).join('') +
      '</ol></div></div>';

    var storyItems = Array.prototype.slice.call(detailEl.querySelectorAll('.story-item'));
    playerCtl = mountPlayer(detailEl.querySelector('.player'), scenes, {
      flag: isCountry ? item.flag : null,
      startScene: opts.scene || 0,
      onChange: function (i) {
        storyItems.forEach(function (el, j) { el.classList.toggle('on', j === i); });
      }
    });
    storyItems.forEach(function (el) {
      el.addEventListener('click', function () { playerCtl.jump(+el.getAttribute('data-i')); });
    });
    detailEl.querySelector('.d-close').addEventListener('click', function () { closeDetail(); });
    detailEl.querySelector('.d-scroll').scrollTop = 0;

    detailOpenedAt = performance.now();
    backdropDownOnSelf = false;
    backdrop.hidden = false; detailEl.hidden = false;
    detailOpen = true;
    if (isCountry) map.select(item.id); else map.select(null);
    requestAnimationFrame(function () {
      backdrop.classList.add('open');
      detailEl.classList.add('open');
    });
  }

  function closeDetail() {
    if (!detailOpen) return;
    detailOpen = false;
    detailEl.classList.remove('open');
    backdrop.classList.remove('open');
    if (playerCtl) { playerCtl.stop(); }
    setTimeout(function () {
      if (!detailOpen) {
        detailEl.hidden = true; backdrop.hidden = true;
        detailEl.innerHTML = '';
        playerCtl = null;
      }
    }, 330);
  }
  // 배경(backdrop) 자체를 누를 때만 닫는다. 터치 직후 뒤따르는 합성 click(고스트 클릭)이
  // 방금 연 창을 바로 닫아 버리지 않도록, pointerdown·click 둘 다 backdrop에서 시작했고
  // 창을 연 지 450ms가 지난 뒤에만 닫는다.
  backdrop.addEventListener('pointerdown', function (e) {
    backdropDownOnSelf = (e.target === backdrop);
  });
  backdrop.addEventListener('pointerup', function (e) {
    if (e.target !== backdrop) backdropDownOnSelf = false;
  });
  backdrop.addEventListener('pointercancel', function () { backdropDownOnSelf = false; });
  backdrop.addEventListener('click', function (e) {
    if (e.target !== backdrop) return;
    if (!backdropDownOnSelf) return;
    backdropDownOnSelf = false;
    if (performance.now() - detailOpenedAt < 450) return;
    closeDetail();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (detailOpen) closeDetail();
      else hideSearch();
    }
  });

  // ======================================================================
  //  세계사 탭
  // ======================================================================
  var histState = { era: 'all', reg: 'all' };
  var eraFilterEl = document.getElementById('eraFilter');
  var regFilterEl = document.getElementById('regFilter');
  var issueListEl = document.getElementById('issueList');
  var histCountEl = document.getElementById('histCount');
  var histSubEl = document.getElementById('histSub');

  var ERAS = [['all', '전체'], ['anc', '고대'], ['med', '중세'], ['mod', '근대'], ['con', '현대']];

  function renderFilters() {
    eraFilterEl.innerHTML = ERAS.map(function (e) {
      return '<button type="button" class="fchip' + (histState.era === e[0] ? ' on' : '') + '" data-era="' + e[0] + '">' + e[1] + '</button>';
    }).join('');
    var regsPresent = REG_ORDER.filter(function (r) { return ISSUES.some(function (it) { return it.reg === r; }); });
    regFilterEl.innerHTML = [['all', '전체 지역']].concat(regsPresent.map(function (r) { return [r, r]; })).map(function (r) {
      return '<button type="button" class="fchip' + (histState.reg === r[0] ? ' on' : '') + '" data-reg="' + r[0] + '">' + r[1] + '</button>';
    }).join('');
  }
  function renderIssueList() {
    var list = ISSUES.filter(function (it) {
      return (histState.era === 'all' || it.e === histState.era) && (histState.reg === 'all' || it.reg === histState.reg);
    });
    histCountEl.textContent = '세계사 큰 사건 ' + ISSUES.length + '개 중 ' + list.length + '개 · 시대순';
    if (!list.length) {
      issueListEl.innerHTML = '<div class="timeline-empty">이 조건에 맞는 이슈가 없어요.<br>다른 시대나 지역을 골라 보세요!</div>';
      return;
    }
    issueListEl.innerHTML = list.map(function (it) {
      return '<button type="button" class="issue-card era-' + it.e + '" data-id="' + it.id + '">' +
        '<div class="ic-top"><span class="ic-year">' + esc(it.year) + '</span></div>' +
        '<div class="ic-title">' + esc(it.title) + '</div>' +
        '<div class="ic-sum">' + esc(it.summary) + '</div>' +
        '<div class="ic-top" style="margin-top:6px"><span class="tag era">' + (ERA_LABEL[it.e] || '') + '</span><span class="tag">' + esc(it.reg || '') + '</span><span class="tag">' + it.hist.length + '개 장면</span></div>' +
        '</button>';
    }).join('');
  }
  eraFilterEl.addEventListener('click', function (e) {
    var b = e.target.closest('.fchip'); if (!b) return;
    histState.era = b.getAttribute('data-era'); renderFilters(); renderIssueList();
  });
  regFilterEl.addEventListener('click', function (e) {
    var b = e.target.closest('.fchip'); if (!b) return;
    histState.reg = b.getAttribute('data-reg'); renderFilters(); renderIssueList();
  });
  issueListEl.addEventListener('click', function (e) {
    var b = e.target.closest('.issue-card'); if (!b) return;
    var it = byIssueId.get(b.getAttribute('data-id'));
    if (it) openDetail('i', it);
  });
  histSubEl.textContent = '고대 4대 문명부터 오늘까지 · 큰 사건 ' + ISSUES.length + '개를 시간 순서로';
  renderFilters();
  renderIssueList();

  // ======================================================================
  //  통합 검색
  // ======================================================================
  var searchInput = document.getElementById('searchInput');
  var searchResults = document.getElementById('searchResults');
  var searchClear = document.getElementById('searchClear');
  var searchWrap = document.getElementById('searchWrap');
  var searchCursor = -1;
  var searchFlat = [];

  function runSearch(q) {
    var nq = norm(q);
    if (!nq) return null;
    var countryHits = [], issueHits = [], sceneHits = [];
    COUNTRIES.forEach(function (c) {
      var ko = norm(c.ko), en = norm(c.en);
      var score = 0;
      if (ko === nq || en === nq) score = 100;
      else if (ko.indexOf(nq) === 0 || en.indexOf(nq) === 0) score = 90;
      else if (c._hay.indexOf(nq) >= 0) score = 72;
      if (score) countryHits.push({ kind: 'c', id: c.id, score: score });
    });
    ISSUES.forEach(function (it) {
      var t = norm(it.title), score = 0;
      if (t === nq) score = 99;
      else if (t.indexOf(nq) === 0) score = 88;
      else if (t.indexOf(nq) >= 0) score = 80;
      else if (it._hay.indexOf(nq) >= 0) score = 64;
      if (score) issueHits.push({ kind: 'i', id: it.id, score: score });
    });
    if (nq.length >= 2) {
      var directC = {};
      countryHits.forEach(function (h) { if (h.score >= 80) directC[h.id] = 1; });
      var directI = {};
      issueHits.forEach(function (h) { if (h.score >= 80) directI[h.id] = 1; });
      COUNTRIES.forEach(function (c) {
        if (directC[c.id]) return;
        c.hist.forEach(function (sc, i) {
          var hay = norm(sc.t + ' ' + sc.s + ' ' + sc.y);
          if (hay.indexOf(nq) >= 0) sceneHits.push({ kind: 'c', id: c.id, scene: i, score: 40 + (norm(sc.t).indexOf(nq) >= 0 ? 20 : 0) });
        });
      });
      ISSUES.forEach(function (it) {
        if (directI[it.id]) return;
        it.hist.forEach(function (sc, i) {
          var hay = norm(sc.t + ' ' + sc.s + ' ' + sc.y);
          if (hay.indexOf(nq) >= 0) sceneHits.push({ kind: 'i', id: it.id, scene: i, score: 40 + (norm(sc.t).indexOf(nq) >= 0 ? 20 : 0) });
        });
      });
    }
    countryHits.sort(function (a, b) { return b.score - a.score || (byId.get(b.id).pop || 0) - (byId.get(a.id).pop || 0); });
    issueHits.sort(function (a, b) { return b.score - a.score; });
    sceneHits.sort(function (a, b) { return b.score - a.score; });
    return { c: countryHits.slice(0, 6), i: issueHits.slice(0, 6), s: sceneHits.slice(0, 5) };
  }

  function renderSearch(q) {
    var r = runSearch(q);
    searchFlat = [];
    if (!r || (!r.c.length && !r.i.length && !r.s.length)) {
      searchResults.innerHTML = '<div class="sr-empty">‘' + esc(q) + '’에 대한 결과가 없어요.<br>다른 낱말로 찾아 보세요. (예: 이집트, 세계대전, 나폴레옹)</div>';
      searchResults.hidden = false;
      return;
    }
    var html = '';
    if (r.c.length) {
      html += '<div class="sr-group">나라</div>';
      r.c.forEach(function (h) {
        var c = byId.get(h.id);
        searchFlat.push({ kind: 'c', id: c.id });
        html += '<button type="button" class="sr-item" data-kind="c" data-id="' + c.id + '">' +
          '<img class="sr-flag" src="' + c.flag + '" alt="">' +
          '<span class="sr-body"><span class="sr-t">' + esc(c.ko) + '</span>' +
          '<span class="sr-s">' + esc(c.en) + ' · 수도 ' + esc(c.capKo) + ' · ' + esc(c.contLabel) + ' · ' + c.hist.length + '개 장면</span></span></button>';
      });
    }
    if (r.i.length) {
      html += '<div class="sr-group">세계사</div>';
      r.i.forEach(function (h) {
        var it = byIssueId.get(h.id);
        searchFlat.push({ kind: 'i', id: it.id });
        html += '<button type="button" class="sr-item" data-kind="i" data-id="' + it.id + '">' +
          '<span class="sr-dot">' + (ERA_EMOJI[it.e] || '📜') + '</span>' +
          '<span class="sr-body"><span class="sr-t">' + esc(it.title) + ' <span class="sr-kind">세계사</span></span>' +
          '<span class="sr-s">' + esc(it.year) + ' · ' + esc(it.reg || '') + ' — ' + esc(it.summary) + '</span></span></button>';
      });
    }
    if (r.s.length) {
      html += '<div class="sr-group">역사 속 장면</div>';
      r.s.forEach(function (h) {
        var obj = h.kind === 'c' ? byId.get(h.id) : byIssueId.get(h.id);
        var sc = obj.hist[h.scene];
        searchFlat.push({ kind: h.kind, id: h.id, scene: h.scene });
        var flagHtml = h.kind === 'c' ? '<img class="sr-flag" src="' + obj.flag + '" alt="">' : '<span class="sr-dot">' + (ERA_EMOJI[obj.e] || '📜') + '</span>';
        var titleTxt = (h.kind === 'c' ? obj.ko : obj.title) + ' · ' + sc.t;
        html += '<button type="button" class="sr-item" data-kind="' + h.kind + '" data-id="' + obj.id + '" data-scene="' + h.scene + '">' + flagHtml +
          '<span class="sr-body"><span class="sr-t">' + esc(titleTxt) + ' <span class="sr-kind">장면</span></span>' +
          '<span class="sr-s">' + esc(sc.y) + ' — ' + esc(sc.s) + '</span></span></button>';
      });
    }
    searchResults.innerHTML = html;
    searchResults.hidden = false;
    searchCursor = -1;
  }
  function hideSearch() { searchResults.hidden = true; searchCursor = -1; }
  function pickSearchItem(el) {
    if (!el) return;
    var kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id');
    var scene = el.getAttribute('data-scene');
    hideSearch();
    searchInput.blur();
    if (kind === 'c') {
      var c = byId.get(id); if (!c) return;
      setTab('map');
      map.focusCountry(c.id, true);
      openDetail('c', c, scene != null ? { scene: +scene } : {});
    } else if (kind === 'i') {
      var it = byIssueId.get(id); if (!it) return;
      setTab('history');
      openDetail('i', it, scene != null ? { scene: +scene } : {});
    }
  }
  searchInput.addEventListener('input', function () {
    var q = searchInput.value.trim();
    searchClear.hidden = !q;
    if (!q) { hideSearch(); return; }
    renderSearch(q);
  });
  searchInput.addEventListener('focus', function () {
    if (searchInput.value.trim()) renderSearch(searchInput.value.trim());
  });
  searchInput.addEventListener('keydown', function (e) {
    if (!searchResults.hidden && searchFlat.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        searchCursor = (searchCursor + (e.key === 'ArrowDown' ? 1 : -1) + searchFlat.length) % searchFlat.length;
        var els = searchResults.querySelectorAll('.sr-item');
        els.forEach(function (el, i) { el.style.background = i === searchCursor ? '#e6f4ff' : ''; });
        if (els[searchCursor] && els[searchCursor].scrollIntoView) els[searchCursor].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var item = searchCursor >= 0 ? searchFlat[searchCursor] : searchFlat[0];
        var sel = searchResults.querySelectorAll('.sr-item')[searchCursor >= 0 ? searchCursor : 0];
        if (sel) pickSearchItem(sel); else if (item) { }
      } else if (e.key === 'Escape') { hideSearch(); searchInput.blur(); }
    } else if (e.key === 'Escape') { searchInput.blur(); }
  });
  searchResults.addEventListener('click', function (e) {
    var el = e.target.closest('.sr-item');
    if (el) pickSearchItem(el);
  });
  document.addEventListener('pointerdown', function (e) {
    if (!searchWrap.contains(e.target)) hideSearch();
  });
  searchClear.addEventListener('click', function () {
    searchInput.value = ''; searchClear.hidden = true; hideSearch(); searchInput.focus();
  });

  // ======================================================================
  //  탭·브랜드
  // ======================================================================
  function setTab(t) {
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === t);
      b.setAttribute('aria-selected', b.getAttribute('data-tab') === t ? 'true' : 'false');
    });
    document.getElementById('viewMap').classList.toggle('active', t === 'map');
    document.getElementById('viewHistory').classList.toggle('active', t === 'history');
    if (t === 'map') map.onShown();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
  });
  document.getElementById('brandHome').addEventListener('click', function () {
    setTab('map');
    map.resetView(true);
  });

  function fixPlaceholder() {
    if (window.innerWidth < 560) searchInput.setAttribute('placeholder', '나라·수도·인물 검색');
    else searchInput.setAttribute('placeholder', '나라·수도·인물 검색 (예: 이집트, 나폴레옹)');
  }
  fixPlaceholder();
  window.addEventListener('resize', fixPlaceholder);

  // 첫 인사(살짝)
  setTimeout(function () { map.applyView(); }, 60);

  // 해시 딥링크: #c=kr 또는 #i=i32, 두 번째 장면은 ,s=1
  try {
    var dm = (location.hash || '').match(/^#(c|i)=([a-z0-9_]+)(?:,s=(\d+))?/i);
    if (dm) {
      setTimeout(function () {
        var kind = dm[1].toLowerCase(), id = dm[2].toLowerCase(), sc = dm[3] ? +dm[3] : 0;
        if (kind === 'c') {
          var c = byId.get(id);
          if (c) { map.focusCountry(id, false); openDetail('c', c, { scene: sc }); }
        } else {
          var it = byIssueId.get(id);
          if (it) { setTab('history'); openDetail('i', it, { scene: sc }); }
        }
      }, 90);
    }
  } catch (_) { }
})();
