(function () {
  "use strict";

  var SLIDES = window.MR1_CH3_SLIDES || [];
  if (!SLIDES.length) return;

  var STORAGE_KEY = "mr1_ch3_study_page_v1";
  var state = {
    filter: "all",
    index: 0,
    recall: false,
    fullscreen: false
  };

  var shell = document.getElementById("ch3Shell");
  var stage = document.getElementById("ch3Stage");
  var dotsEl = document.getElementById("ch3Dots");
  var prevBtn = document.getElementById("ch3PrevBtn");
  var nextBtn = document.getElementById("ch3NextBtn");
  var progFill = document.getElementById("ch3ProgFill");
  var progLabel = document.getElementById("ch3ProgLabel");
  var recallBtn = document.getElementById("ch3RecallBtn");
  var fullBtn = document.getElementById("ch3FullBtn");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".ch3-tab"));

  function getFiltered() {
    if (state.filter === "all") return SLIDES;
    return SLIDES.filter(function (s) { return s.lesson === state.filter; });
  }

  function brandBadgeHtml() {
    return (
      '<div class="slide-brand-pill" aria-label="مهند | MR1">' +
        '<span class="b-ar">مهند</span>' +
        '<span class="b-sep">|</span>' +
        '<span class="b-en">MR1</span>' +
      '</div>'
    );
  }

  function renderBlock(b) {
    if (b.type === "box") {
      return '<div class="soft-box"><span class="soft-box-title">' + b.title + '</span><div>' + b.body + '</div></div>';
    }
    if (b.type === "box_dark") {
      return '<div class="dark-sub-box"><b class="ttl">' + b.title + '</b><div>' + b.body + '</div></div>';
    }
    if (b.type === "hook") {
      return '<div class="hook-box recall-target">' + b.body + '</div>';
    }
    if (b.type === "ans") {
      return '<div class="ans-line recall-target">' + b.body + '</div>';
    }
    if (b.type === "warn") {
      return '<div class="warn-line">' + b.body + '</div>';
    }
    if (b.type === "sun") {
      return '<div class="sun-line recall-target">' + b.body + '</div>';
    }
    return "";
  }

  function renderSlideHtml(s) {
    var total = SLIDES.length;

    if (s.layout === "cover") {
      var titleHtml = s.title.replace(/\n/g, "<br>");
      var axesHtml = s.axes.map(function (a) {
        return "<li><b>" + a[0] + ":</b> " + a[1] + "</li>";
      }).join("");
      return (
        '<article class="slide-card is-cover">' +
          '<div class="slide-topbar"><i></i></div>' +
          '<div class="slide-inner">' +
            '<div class="cover-grid">' +
              '<div class="cover-photo-card"><img src="' + s.cover_img + '" alt="غلاف الفصل الثالث"></div>' +
              '<div class="cover-hero">' +
                '<div class="cover-pill">' + s.badge + '</div>' +
                '<h1>' + titleHtml + '</h1>' +
                '<p>' + s.subtitle + '</p>' +
              '</div>' +
              '<div class="cover-mainq">' +
                '<h3>' + s.main_q_title + '</h3>' +
                '<p>' + s.main_q + '</p>' +
              '</div>' +
              '<div class="cover-axes">' +
                '<h3>' + s.axes_title + '</h3>' +
                '<ul>' + axesHtml + '</ul>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<footer class="slide-footer">' +
            '<span></span>' +
            brandBadgeHtml() +
            '<span class="slide-foot-num">صفحة 1 من ' + total + '</span>' +
          '</footer>' +
        '</article>'
      );
    }

    var bodyHtml = "";

    if (s.layout === "two_cols") {
      var renderSide = function (side) {
        var cls = "panel theme-" + side.theme;
        var blocks = side.blocks.map(renderBlock).join("");
        return '<div class="' + cls + '"><h2>' + side.title + '</h2>' + blocks + '</div>';
      };
      bodyHtml = '<div class="two-cols">' + renderSide(s.left) + renderSide(s.right) + '</div>';
    } else if (s.layout === "image_right_cards") {
      var cards = s.cards.map(function (c) {
        return '<div class="soft-box"><span class="soft-box-title">' + c.title + '</span><div>' + c.body + '</div></div>';
      }).join("");
      bodyHtml = (
        '<div class="img-split">' +
          '<div class="panel theme-white">' +
            '<div class="slide-img-wrap"><img src="' + s.image + '" alt="' + s.title + '"></div>' +
            '<div class="hook-box recall-target">' + s.hook + '</div>' +
          '</div>' +
          '<div class="panel theme-white">' + cards + '</div>' +
        '</div>'
      );
    } else if (s.layout === "table_full") {
      var ths = s.table.headers.map(function (h) { return "<th>" + h + "</th>"; }).join("");
      var trs = s.table.rows.map(function (row) {
        return "<tr>" + row.map(function (cell) { return "<td>" + cell + "</td>"; }).join("") + "</tr>";
      }).join("");
      bodyHtml = (
        '<div class="panel theme-white" style="flex:1">' +
          '<div class="slide-table-wrap"><table class="slide-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table></div>' +
          '<div class="hook-box recall-target">' + s.bottom_note + '</div>' +
        '</div>'
      );
    } else if (s.layout === "code_left") {
      var rightBlocks = s.right_blocks.map(renderBlock).join("");
      bodyHtml = (
        '<div class="two-cols">' +
          '<div class="panel theme-dark">' +
            '<h2>' + s.code_title + '</h2>' +
            '<div class="slide-code-box">' + s.code + '</div>' +
            '<div class="dark-sub-box recall-target">' + s.code_note + '</div>' +
          '</div>' +
          '<div class="panel theme-white">' +
            '<h2>' + s.right_title + '</h2>' +
            rightBlocks +
          '</div>' +
        '</div>'
      );
    } else if (s.layout === "glossary") {
      var gRows = s.terms.map(function (t) {
        return (
          '<tr>' +
            '<td><b>' + t[0] + '</b></td>' +
            '<td>' + t[1] + '</td>' +
            '<td class="kw-cell recall-target">' + t[2] + '</td>' +
          '</tr>'
        );
      }).join("");
      bodyHtml = (
        '<div class="panel theme-white" style="flex:1">' +
          '<div class="slide-table-wrap"><table class="slide-table">' +
            '<thead><tr><th style="width:22%">المصطلح</th><th style="width:54%">التعريف الدقيق للحفظ</th><th style="width:24%">كلمة السر للحفظ</th></tr></thead>' +
            '<tbody>' + gRows + '</tbody>' +
          '</table></div>' +
        '</div>'
      );
    }

    return (
      '<article class="slide-card">' +
        '<div class="slide-topbar"><i></i><i></i><i></i></div>' +
        '<div class="slide-inner">' +
          '<header class="slide-header">' +
            '<span class="slide-badge accent-' + (s.accent || "INK") + '">' + s.badge + '</span>' +
            '<h2 class="slide-title">' + s.title + '</h2>' +
          '</header>' +
          bodyHtml +
        '</div>' +
        '<footer class="slide-footer">' +
          '<span class="slide-foot-lesson">' + s.footer + '</span>' +
          brandBadgeHtml() +
          '<span class="slide-foot-num">صفحة ' + s.page + ' من ' + total + '</span>' +
        '</footer>' +
      '</article>'
    );
  }

  function render() {
    var list = getFiltered();
    if (!list.length) return;
    if (state.index < 0) state.index = 0;
    if (state.index >= list.length) state.index = list.length - 1;

    var slide = list[state.index];
    stage.innerHTML = renderSlideHtml(slide);

    // Recall click-to-reveal handlers
    var targets = stage.querySelectorAll(".recall-target");
    Array.prototype.forEach.call(targets, function (el) {
      el.addEventListener("click", function () {
        if (!state.recall) return;
        el.classList.toggle("revealed");
      });
    });

    // Progress
    var pct = Math.round(((state.index + 1) / list.length) * 100);
    progFill.style.width = pct + "%";
    progLabel.textContent = "البطاقة " + (state.index + 1) + " من " + list.length + " (صفحة " + slide.page + ")";

    prevBtn.disabled = state.index === 0;
    nextBtn.disabled = state.index === list.length - 1;

    // Dots
    dotsEl.innerHTML = list.map(function (item, idx) {
      var active = idx === state.index ? " active" : "";
      return '<button type="button" class="ch3-dot' + active + '" data-idx="' + idx + '" title="' + item.title + '">' + item.page + '</button>';
    }).join("");

    Array.prototype.forEach.call(dotsEl.querySelectorAll(".ch3-dot"), function (btn) {
      btn.addEventListener("click", function () {
        state.index = parseInt(btn.getAttribute("data-idx"), 10) || 0;
        render();
      });
    });

    try {
      localStorage.setItem(STORAGE_KEY, String(slide.page));
    } catch (_) {}
  }

  function goNext() {
    var list = getFiltered();
    if (state.index < list.length - 1) {
      state.index++;
      render();
    }
  }

  function goPrev() {
    if (state.index > 0) {
      state.index--;
      render();
    }
  }

  prevBtn.addEventListener("click", goPrev);
  nextBtn.addEventListener("click", goNext);

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      state.filter = tab.getAttribute("data-filter") || "all";
      state.index = 0;
      render();
    });
  });

  if (recallBtn) {
    recallBtn.addEventListener("click", function () {
      state.recall = !state.recall;
      shell.classList.toggle("recall-mode", state.recall);
      recallBtn.classList.toggle("recall-on", state.recall);
      recallBtn.setAttribute("aria-pressed", state.recall ? "true" : "false");
      render();
    });
  }

  if (fullBtn) {
    fullBtn.addEventListener("click", function () {
      state.fullscreen = !state.fullscreen;
      shell.classList.toggle("is-fullscreen", state.fullscreen);
      fullBtn.textContent = state.fullscreen ? "إنهاء ملء الشاشة" : "وضع العرض الكامل";
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); goNext(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); goPrev(); }
    else if (e.key === "Escape" && state.fullscreen) {
      state.fullscreen = false;
      shell.classList.remove("is-fullscreen");
      if (fullBtn) fullBtn.textContent = "وضع العرض الكامل";
    }
  });

  // Touch swipe support (RTL: swipe right -> next, swipe left -> prev)
  var touchStartX = null;
  stage.addEventListener("touchstart", function (e) {
    if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
  }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) < 48) return;
    if (dx > 0) goNext();
    else goPrev();
  }, { passive: true });

  // Restore last viewed page if filter is 'all'
  try {
    var savedPage = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
    if (savedPage >= 1 && savedPage <= SLIDES.length) {
      state.index = savedPage - 1;
    }
  } catch (_) {}

  render();
})();
