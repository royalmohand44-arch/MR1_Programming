/* =====================================================================
   درس 3-3 — أدوات تفاعلية خاصة بالدرس
   كل أداة بتشتغل بس لو عناصرها موجودة في الصفحة
   ===================================================================== */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* =========================================================
     1) أشعة إكس — الأدوار الثلاثة
     ========================================================= */
  (function () {
    var box = $('#xray');
    if (!box) return;
    var stage = $('#xrayStage'), mini = $('#mini'), note = $('#xrayNote'), btn = $('#miniBtn'), cnt = $('#miniCount');
    var st = { html: true, css: true, js: true };
    var n = 0;

    function badge(txt, cls) {
      return '<span class="badge ' + cls + '">' + txt + '</span>';
    }
    function paint() {
      stage.classList.toggle('nohtml', !st.html);
      mini.classList.toggle('bare', !st.css);
      btn.classList.toggle('dead', !st.js);
      btn.textContent = st.js ? 'سجّل الآن' : 'سجّل الآن (معطّل)';
      if (!st.html) {
        note.innerHTML = badge('بدون HTML', 't-bad') +
          '<b>مفيش هيكل — مفيش صفحة.</b> مهما كان عندك CSS أو JavaScript، مفيش عناصر يعملوا عليها. ده الدور الوحيد اللي ما ينفعش تستغنى عنه.';
      } else if (!st.css) {
        note.innerHTML = badge('بدون CSS', 't-sun') +
          '<b>المحتوى كله موجود</b> — العنوان، الفقرة، القائمة، الزر — لكن المتصفح بيرسمه بشكله الافتراضي: خط سيريف، من غير ألوان ولا مسافات ولا حواف. الصفحة <b>شغّالة</b>، بس تجربة القراءة سيئة.';
      } else if (!st.js) {
        note.innerHTML = badge('بدون JavaScript', 't-blue') +
          '<b>الشكل سليم 100%</b> لكن الزر ميّت: اضغط عليه مش هيحصل حاجة. السلوك مش موجود، فالمستخدم بيحس إن «الموقع بايظ» رغم إن كل حاجة باينة تمام.';
      } else {
        note.innerHTML = badge('الطبقات التلاتة', 't-ok') +
          '<b>الصفحة كاملة.</b> هيكل مرتّب (HTML)، مظهر واضح (CSS)، وزر بيستجيب (JavaScript). جرّب تقفل واحدة واحدة وشوف الفرق.';
      }
    }
    swsBind();
    function swsBind() {
      $$('.sw', box).forEach(function (s) {
        function tog() {
          var k = s.dataset.sw;
          st[k] = !st[k];
          s.classList.toggle('on', st[k]);
          s.setAttribute('aria-checked', st[k] ? 'true' : 'false');
          paint();
        }
        s.addEventListener('click', tog);
        s.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); }
        });
      });
    }
    if (btn) btn.addEventListener('click', function () {
      if (!st.js) {
        note.innerHTML = badge('الزر ميّت', 't-bad') +
          'ضغطت على الزر… ومحصلش حاجة. <b>ده بالظبط اللي بيحصل لما JavaScript تكون مقفولة</b>: العنصر موجود وشكله حلو، لكن مفيش كود بيسمع الضغطة.';
        return;
      }
      if (!st.html) return;
      n++;
      cnt.textContent = n;
      note.innerHTML = badge('اشتغل', 't-ok') +
        '<b>السلوك اشتغل.</b> JavaScript سمع الضغطة، غيّر قيمة العدّاد من ' + (n - 1) + ' لـ ' + n + '، وحدّث <b>جزء من الشاشة بس</b> — الصفحة ما اتعملهاش إعادة تحميل.';
    });
    var all = $('#xrayAll');
    if (all) all.addEventListener('click', function () {
      st = { html: true, css: true, js: true };
      $$('.sw', box).forEach(function (s) { s.classList.add('on'); s.setAttribute('aria-checked', 'true'); });
      n = 0; cnt.textContent = '0';
      paint();
    });
    paint();
  })();

  /* =========================================================
     2) مفتّش العناصر الدلالية
     ========================================================= */
  (function () {
    var box = $('#insp');
    if (!box) return;
    var out = $('#inspOut');
    var D = {
      header: {
        tag: '&lt;header&gt;', t: 'رأس الصفحة',
        p: 'أول جزء في الصفحة: اسم الموقع أو النادي، والشعار، ويمكن يحتوي على التنقّل. قارئ الشاشة بيعلن «رأس الصفحة» فيقدر المستخدم يعرف إنه في البداية.',
        d: 'لو كانت <code>&lt;div class="top"&gt;</code> كان قارئ الشاشة هيقول «صندوق» — ومفيش أي إشارة إن ده رأس الصفحة.'
      },
      nav: {
        tag: '&lt;nav&gt;', t: 'شريط التنقّل',
        p: 'بتحتوي روابط التنقّل الأساسية. أهميتها إنها بتعلن «دي منطقة تنقّل» — فبرامج قارئ الشاشة بتوفر للمستخدم قائمة بكل مناطق التنقّل ويقدر ينطّ بينها.',
        d: 'لو كانت <code>&lt;div class="menu"&gt;</code> الروابط هتفضل شغّالة بالماوس، لكن اللي بيستخدم الكيبورد أو قارئ الشاشة هيلف على كل رابط في الصفحة للوصول لها.'
      },
      main: {
        tag: '&lt;main&gt;', t: 'المحتوى الرئيسي',
        p: 'الجزء اللي الصفحة اتعملت عشانه — هنا قائمة الفعاليات. بيبقى واحد بس في الصفحة، وده اللي بيقول لمحرك البحث: «ده المضمون المهم، والباقي ملحق».',
        d: 'لو كانت <code>&lt;div class="content"&gt;</code> محرك البحث مش هيعرف يميّز المحتوى الرئيسي عن الإعلان الجانبي أو التذييل.'
      },
      footer: {
        tag: '&lt;footer&gt;', t: 'تذييل الصفحة',
        p: 'آخر جزء: حقوق النشر، روابط ثانوية، بيانات تواصل. المستخدم اللي بيستخدم قارئ الشاشة بيقدر ينطّ للتذييل على طول من قائمة المناطق.',
        d: 'لو كانت <code>&lt;div class="bottom"&gt;</code> هيبان زي أي صندوق تاني، والتنقّل السريع ليه مش هيكون متاح.'
      },
      div: {
        tag: '&lt;div&gt;', t: 'صندوق محايد',
        p: 'ده مثال على الاستخدام الصح للـ div: صندوق لتجميع محتوى لأغراض التصميم فقط. مفيش عنصر دلالي أنسب ليه، فمفيش مشكلة.',
        d: 'القاعدة: استخدم <code>&lt;div&gt;</code> لما مفيش عنصر دلالي بيوصف الوظيفة. المشكلة مش في الـ div نفسه — المشكلة في استخدامه لكل حاجة.'
      }
    };
    $$('.insp-z', box).forEach(function (z) {
      z.addEventListener('click', function () {
        $$('.insp-z', box).forEach(function (x) { x.classList.remove('on'); });
        z.classList.add('on');
        var d = D[z.dataset.tag];
        if (!d) return;
        out.innerHTML = '<span class="o-tag">' + d.tag + '</span>' +
          '<h5>' + d.t + '</h5><p>' + d.p + '</p>' +
          '<div class="o-div"><b style="color:#FFC72C">لو استخدمت div؟</b><br>' + d.d + '</div>';
      });
    });
  })();

  /* =========================================================
     3) قارئ الشاشة + مؤشرات الفهم
     ========================================================= */
  (function () {
    var box = $('#srbox');
    if (!box) return;
    var out = $('#srOut'), runB = $('#srRun'), seg = $('#srSeg');
    var mode = 'div', busy = false;
    var L = {
      div: [
        ['who', 'قارئ الشاشة: الصفحة فيها منطقة واحدة.'],
        ['', '‹صندوق› ‹صندوق› ‹صندوق› … 12 صندوق'],
        ['bad', 'مفيش عناوين أقسام — التنقّل بين الأقسام غير متاح.'],
        ['bad', 'المستخدم لازم يسمع كل حاجة بالترتيب من الأول للآخر.'],
        ['dim', '… الوقت للوصول للمحتوى: طويل']
      ],
      sem: [
        ['who', 'قارئ الشاشة: الصفحة فيها 4 مناطق.'],
        ['ok', '‹رأس الصفحة› نادي البرمجة'],
        ['ok', '‹تنقّل› 3 روابط: الفعاليات، الأعضاء، تواصل'],
        ['ok', '‹المحتوى الرئيسي› الفعاليات القادمة — قائمة من 3 عناصر'],
        ['ok', '‹تذييل› © 2025 نادي برمجة'],
        ['dim', '… الوقت للوصول للمحتوى: قصير — بزرار واحد']
      ]
    };
    var M = {
      div: { sr: 30, seo: 38, srCap: 'كل حاجة «صندوق» — مفيش أقسام يعلنها.', seoCap: 'المحرك مش قادر يميّز المحتوى الرئيسي من الملحق.' },
      sem: { sr: 92, seo: 78, srCap: 'أقسام واضحة وتنقّل مباشر بينها.', seoCap: 'بنية أوضح = فهم أفضل. لكنه مش ضمان لترتيب أعلى.' }
    };
    function meters() {
      var m = M[mode];
      $('#mSr').textContent = m.sr + '%';
      $('#mSeo').textContent = m.seo + '%';
      $('#mSrBar').style.width = m.sr + '%';
      $('#mSeoBar').style.width = m.seo + '%';
      $('#mSrCap').textContent = m.srCap;
      $('#mSeoCap').textContent = m.seoCap;
    }
    function setMode(v) {
      mode = v;
      $$('button', seg).forEach(function (b) { b.classList.toggle('on', b.dataset.m === v); });
      out.innerHTML = '<div class="dim">// الهيكل اتغيّر. اضغط «شغّل قارئ الشاشة»…</div>';
      meters();
    }
    $$('button', seg).forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.m); });
    });
    runB.addEventListener('click', async function () {
      if (busy) return;
      busy = true; runB.disabled = true;
      out.innerHTML = '';
      var lines = L[mode];
      for (var i = 0; i < lines.length; i++) {
        var d = document.createElement('div');
        d.className = lines[i][0];
        d.textContent = lines[i][1];
        out.appendChild(d);
        out.scrollTop = out.scrollHeight;
        await sleep(520);
      }
      busy = false; runB.disabled = false;
    });
    setMode('div');
  })();

  /* =========================================================
     4) محاكي أحجام الشاشة
     ========================================================= */
  (function () {
    var box = $('#vpbox');
    if (!box) return;
    var r = $('#vpRange'), stage = $('#vpStage'), vp = $('#vp'), wl = $('#vpW'), note = $('#vpNote');
    function setW(v) {
      v = parseInt(v, 10);
      vp.style.width = v + 'px';
      /* لو العرض المطلوب أكبر من المساحة المتاحة، نلتصق بالمتاح */
      var real = Math.round(vp.getBoundingClientRect().width);
      if (real < v - 1) { v = real; vp.style.width = v + 'px'; }
      r.value = v;
      wl.textContent = v + 'px';
      stage.classList.toggle('sm', v < 520);
      stage.classList.toggle('md', v >= 520 && v < 760);
      if (v < 520) {
        note.innerHTML = '<b>شاشة هاتف (' + v + 'px):</b> الأعمدة بقت <b>عمود واحد</b> فوق التاني، وروابط التنقّل اختفت ورا زرار ☰، والكارت بقى سطر واحد بسيط. مفيش أي حاجة اتشالت — بس اتعدّت ترتيبها.';
      } else if (v < 760) {
        note.innerHTML = '<b>شاشة تابلت (' + v + 'px):</b> التخطيط بقى <b>عمودين</b> — مساحة كفاية لاتنين، ومش كفاية لتلاتة. لاحظ إن القرار هنا <b>تلقائي</b> حسب العرض، مش يدوي.';
      } else {
        note.innerHTML = '<b>شاشة لابتوب (' + v + 'px):</b> التلات أعمدة جنب بعض، وكل روابط التنقّل ظاهرة. جرّب تصغّر لتحت 520 بكسل وشوف التخطيط بيرتّب نفسه إزاي.';
      }
    }
    r.addEventListener('input', function () { setW(r.value); });
    $$('[data-vw]', box).forEach(function (b) {
      b.addEventListener('click', function () { setW(b.dataset.vw); });
    });
    setW(1040);
  })();

  /* =========================================================
     5) اختيار إطار العمل + التقنية (نفس نمط .pick)
     ========================================================= */
  function pickBox(id, resetId) {
    var box = $(id);
    if (!box) return;
    $$('.pick-it', box).forEach(function (it) {
      $$('.pick-b', it).forEach(function (b) {
        b.addEventListener('click', function () {
          if (it.classList.contains('ok') || it.classList.contains('no')) return;
          var ok = (b.dataset.v === it.dataset.a);
          it.classList.add(ok ? 'ok' : 'no');
          b.style.background = ok ? 'var(--good)' : 'var(--bad)';
          b.style.color = '#fff';
          b.style.borderColor = ok ? 'var(--good)' : 'var(--bad)';
          if (!ok) {
            var right = $('.pick-b[data-v="' + it.dataset.a + '"]', it);
            if (right) {
              right.style.background = 'var(--good)';
              right.style.color = '#fff';
              right.style.borderColor = 'var(--good)';
            }
          }
        });
      });
    });
    var r = $(resetId);
    if (r) r.addEventListener('click', function () {
      $$('.pick-it', box).forEach(function (it) {
        it.classList.remove('ok', 'no');
        $$('.pick-b', it).forEach(function (b) {
          b.style.background = ''; b.style.color = ''; b.style.borderColor = '';
        });
      });
    });
  }
  pickBox('#fwPick', '#fwReset');
  pickBox('#techPick', '#techReset');

  /* =========================================================
     6) مختبر الطبقات — صفحة المكتبة
     ========================================================= */
  (function () {
    var box = $('#lab');
    if (!box) return;
    var tabs = $$('#labTabs button'), lays = $$('#labCode .lay');
    var lib = $('#lib'), input = $('#libSearch'), list = $('#libList'), cnt = $('#libCount'), empty = $('#libEmpty');
    var note = $('#labNote');
    var cssOn = true, jsOn = true;

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        lays.forEach(function (l) { l.classList.toggle('on', l.dataset.l === t.dataset.l); });
      });
    });

    function filter() {
      if (!jsOn) return;
      var q = (input.value || '').trim().toLowerCase();
      var shown = 0;
      $$('li', list).forEach(function (li) {
        var hit = li.dataset.k.toLowerCase().indexOf(q) > -1;
        li.classList.toggle('hide', !hit);
        if (hit) shown++;
      });
      cnt.textContent = shown;
      empty.classList.toggle('show', shown === 0);
    }
    input.addEventListener('input', filter);

    function notePaint() {
      if (!cssOn && !jsOn) {
        note.innerHTML = '<b>الطبقتين مقفولين:</b> قائمة نصّية بلا تنسيق ومفيش بحث. لاحظ إن <b>المحتوى نفسه لسه موجود</b> — HTML لوحدها كفاية تعرض الكتب، لكن مش كفاية تخليها قابلة للاستخدام.';
      } else if (!cssOn) {
        note.innerHTML = '<b>CSS مقفولة:</b> الصفحة رجعت لشكل المتصفح الافتراضي — الخط والمسافات والألوان كلها راحت. <b>البحث لسه شغّال</b> لأن JavaScript مالهاش علاقة بالمظهر.';
      } else if (!jsOn) {
        note.innerHTML = '<b>JavaScript مقفولة:</b> مربع البحث موجود وشكله تمام، لكنه <b>مش هيستجيب</b> — مفيش كود بيقرأ اللي بتكتبه. والعدّاد ثابت على 6.';
      } else {
        note.innerHTML = '<b>كل حاجة شغّالة:</b> اكتب في البحث وشوف القائمة بتتصفّى والعدّاد بيقل — <b>من غير إعادة تحميل الصفحة</b>. وبدّل التابات فوق عشان تشوف كود كل طبقة.';
      }
    }

    var bCss = $('#labCss'), bJs = $('#labJs');
    bCss.addEventListener('click', function () {
      cssOn = !cssOn;
      lib.classList.toggle('bare', !cssOn);
      bCss.textContent = cssOn ? 'اقفل CSS' : 'شغّل CSS';
      bCss.classList.toggle('btn-sun', !cssOn);
      notePaint();
    });
    bJs.addEventListener('click', function () {
      jsOn = !jsOn;
      lib.classList.toggle('dead', !jsOn);
      input.readOnly = !jsOn;
      if (!jsOn) {
        input.value = '';
        $$('li', list).forEach(function (li) { li.classList.remove('hide'); });
        cnt.textContent = '6';
        empty.classList.remove('show');
      }
      bJs.textContent = jsOn ? 'اقفل JavaScript' : 'شغّل JavaScript';
      bJs.classList.toggle('btn-sun', !jsOn);
      notePaint();
    });
    notePaint();
  })();

  /* =========================================================
     7) تصحيح «أكمل الفراغ»
     ========================================================= */
  (function () {
    var b = $('#fillCheck33');
    if (!b) return;
    var fb = $('#fillFb33');
    function norm(s) {
      return (s || '').trim().toLowerCase()
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
        .replace(/\s+/g, ' ');
    }
    b.addEventListener('click', function () {
      var inputs = $$('.fill input');
      var n = 0;
      inputs.forEach(function (inp) {
        var acc = inp.dataset.ans.split('|').map(norm);
        var ok = acc.indexOf(norm(inp.value)) > -1;
        inp.classList.toggle('ok', ok);
        inp.classList.toggle('no', !ok && inp.value.trim() !== '');
        if (ok) n++;
      });
      fb.innerHTML = '<b>نتيجتك: <span dir="ltr">' + n + ' / ' + inputs.length + '</span></b>' +
        '<div class="why ' + (n === inputs.length ? 'good' : '') + '">' +
        'الإجابات: (1) HTML · (2) CSS · (3) JavaScript · (4) التصميم المتجاوب</div>';
      fb.classList.add('show');
    });
  })();
})();
