/* 테마 N1 면 채우기 (2026-11-20, 2026-12-02 카탈로그 작업장 수정 반영)
   N1 은 소제목 간격이 넓고 글자가 작아 본문 아래가 비기 쉽다.
   면마다 남는 높이를 재서 소제목(.h-sub) 위 간격과 핵심 포인트 위 간격에 고르게 나눠 준다.
   - 간격 하나당 최대 48px, 넘치는 면은 건드리지 않는다
   - 글꼴을 다 읽은 뒤 실행한다 (PDF 출력 전) */
(function () {
  function Z(e) { return e.currentCSSZoom || 1; } /* zoomfit 로 확대된 블록 안은 css px 가 커진다 */
  function fit() {
    document.querySelectorAll(".page.n1 .content").forEach(function (c) {
      var top = c.getBoundingClientRect().top, used = 0;
      Array.prototype.forEach.call(c.children, function (k) { var r = k.getBoundingClientRect(); if (r.height) used = Math.max(used, r.bottom - top); });
      var free = c.clientHeight - used - 6;
      if (free <= 8) return;
      /* 표 중심 면 (2026-11-24 사용자 지시): 가장 큰 표가 본문 높이의 55% 이상이면
         남는 높이를 그 표의 줄 높이에 고르게 나눠 아래 끝까지 채운다 (줄당 최대 24px) */
      var big = null, bh = 0;
      Array.prototype.forEach.call(c.querySelectorAll("table"), function (t) { var h = t.getBoundingClientRect().height; if (h > bh) { bh = h; big = t; } });
      if (big && bh >= used * 0.55 && !big.closest(".pf")) {
        var trs = big.querySelectorAll("tbody tr, tr:not(thead tr)"), n = trs.length;   /* 2026-11-29: 표 머리 줄은 늘리지 않음 */
        if (n) {
          var per = Math.min(24, free / n), half = per / 2;
          Array.prototype.forEach.call(trs, function (tr) {
            Array.prototype.forEach.call(tr.children, function (td) {
              var cs = getComputedStyle(td);
              td.style.setProperty("padding-top", (parseFloat(cs.paddingTop) + half / Z(td)) + "px", "important");
              td.style.setProperty("padding-bottom", (parseFloat(cs.paddingBottom) + half / Z(td)) + "px", "important");
            });
          });
          return;
        }
      }
      /* 2026-11-29: 2단 배치(.nk-c2) 안의 소제목은 늘리지 않음 (좌우 소제목 높이가 어긋나는 문제) */
      var hs = Array.prototype.filter.call(c.querySelectorAll(".h-sub"), function (h, i) { return i > 0 && !h.closest(".nk-c2"); });
      var pt = c.querySelector(".s-point");
      var slots = hs.length; /* 핵심 포인트 위 간격은 pin() 이 맡는다 */
      if (!slots) return;
      var add = Math.min(48, free / slots);
      hs.forEach(function (h) { var cs = getComputedStyle(h); h.style.marginTop = (parseFloat(cs.marginTop) + add) + "px"; });
    });
    pin();
    document.documentElement.setAttribute("data-n1-fit", "1");
  }
  /* 핵심 포인트 하단 고정 (2026-11-25 사용자 지시): 면마다 핵심 포인트를 본문 맨 아래에 붙인다 */
  function pin() {
    document.querySelectorAll(".page.n1 .content").forEach(function (c) {
      var pt = c.querySelector(".s-point"); if (!pt) return;
      var row = pt.closest(".row") || pt;
      if (row.parentElement !== c || row !== c.lastElementChild) return;
      var free = c.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom - 2;
      if (free <= 1) return;
      /* 표가 있으면 줄 높이에 먼저 나눈다 (줄당 최대 12px) */
      var trs = Array.prototype.filter.call(c.querySelectorAll("table tr"), function (tr) { return !tr.closest(".pf") && !tr.closest("thead") && !(row.contains(tr)); });   /* 2026-11-29: 표 머리 줄 제외 */
      if (trs.length && free > 16) {
        var per = Math.min(24, (free - 16) / trs.length) / 2;   /* 2026-11-29: 줄당 최대 16 → 24px (여백은 간격보다 표 줄 높이로) */
        trs.forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (td) { var cs = getComputedStyle(td);
          td.style.setProperty("padding-top", (parseFloat(cs.paddingTop) + per / Z(td)) + "px", "important");
          td.style.setProperty("padding-bottom", (parseFloat(cs.paddingBottom) + per / Z(td)) + "px", "important"); }); });
        free = c.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom - 2;
        if (free <= 1) return;
      }
      /* 남는 높이는 블록 사이 간격에 먼저 나눈다 (간격당 최대 28px), 나머지는 핵심 포인트 위로 */
      /* 2026-11-29 사용자 지시: 면 여백은 간격보다 내용, 아이콘으로 채운다.
         data-n1-grow 표시가 있는 블록(아이콘 카드 등)의 높이를 먼저 늘린다 (블록당 최대 120px) */
      var gs = Array.prototype.filter.call(c.querySelectorAll("[data-n1-grow]"), function (g) { return !row.contains(g); });
      if (gs.length && free > 16) {
        var gadd = Math.min(120, (free - 16) / gs.length);
        gs.forEach(function (g) { g.style.minHeight = (g.getBoundingClientRect().height / Z(g) + gadd / Z(g)) + "px"; });
        free = c.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom - 2;
        if (free <= 1) return;
      }
      /* 2026-11-29 사용자 지시: 소제목과 그 내용 사이 간격은 늘리지 않는다 (간격이 제각각 벌어지는 문제).
         남는 높이는 소제목(.h-sub) 위에만 나눈다 */
      var ks = Array.prototype.filter.call(c.children, function (k, i) { return i > 0 && k !== row && k.getBoundingClientRect().height > 0 && k.querySelector(".h-sub"); });
      if (ks.length && free > 16) {
        var add = Math.min(44, (free - 16) / ks.length);
        ks.forEach(function (k) { k.style.marginTop = (parseFloat(getComputedStyle(k).marginTop) + add / Z(k)) + "px"; });
        free = c.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom - 2;
        if (free <= 1) return;
      }
      row.style.marginTop = (parseFloat(getComputedStyle(row).marginTop) + free / Z(row)) + "px";
    });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(fit); });
})();
