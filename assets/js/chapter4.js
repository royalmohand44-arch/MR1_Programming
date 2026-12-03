/* =====================================================================
   الفصل الرابع (4-1 إلى 4-4) — المختبرات التفاعلية والتمارين الذكية
   ===================================================================== */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function normAr(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/\s+/g, ' ');
  }

  /* =========================================================
     أدوات التمارين الموحدة لكل صفحات الفصل الرابع
     ========================================================= */
  (function initQuizzes() {
    $$('.q .opt').forEach(function (b) {
      b.addEventListener('click', function () {
        var q = b.closest('.q');
        if (!q || q.dataset.done) return;
        q.dataset.done = '1';
        var ok = b.dataset.ok === '1';
        var why = b.dataset.why || '';
        b.classList.add(ok ? 'ok' : 'no');
        if (!ok) {
          var right = $('.opt[data-ok="1"]', q);
          if (right) right.classList.add('ok');
        }
        var fb = $('.fb', q);
        if (fb) {
          fb.innerHTML = '<div class="why ' + (ok ? 'good' : 'bad') + '"><b>' +
            (ok ? '✓ أحسنت! ' : '✗ راجع النقطة: ') + '</b>' + why + '</div>';
          fb.classList.add('show');
        }
      });
    });

    $$('.pick-it .pick-b').forEach(function (b) {
      b.addEventListener('click', function () {
        var it = b.closest('.pick-it');
        if (!it || it.dataset.done) return;
        it.dataset.done = '1';
        var ok = b.dataset.v === it.dataset.a;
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

    $$('.fill-check-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var box = btn.closest('.quiz');
        if (!box) return;
        var inputs = $$('.fill input', box);
        var score = 0;
        inputs.forEach(function (inp) {
          var val = normAr(inp.value);
          var ansList = (inp.dataset.ans || '').split('|').map(normAr);
          var ok = val.length > 0 && ansList.some(function (a) { return val === a || (a.length > 4 && val.indexOf(a) !== -1); });
          inp.classList.remove('ok', 'no');
          inp.classList.add(ok ? 'ok' : 'no');
          if (ok) score++;
        });
        var fb = $('.fill-fb', box);
        if (fb) {
          var total = inputs.length;
          fb.innerHTML = '<div class="why ' + (score === total ? 'good' : 'bad') + '"><b>النتيجة: ' +
            score + ' / ' + total + '</b> — ' +
            (score === total ? 'ممتاز! جميع الفراغات صحيحة.' : 'راجع الكلمات التي أصبحت باللون الأحمر أو أعد قراءة الملخص.') + '</div>';
          fb.classList.add('show');
        }
      });
    });

    $$('.rubric-check').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var box = btn.closest('.ch4-lab, .quiz');
        if (!box) return;
        var checks = $$('input[type="checkbox"]', box);
        var got = checks.filter(function (c) { return c.checked; }).length;
        var out = $('.rubric-out', box);
        if (out) {
          out.innerHTML = '<b>تقييمك الذاتي: ' + (got * 2) + ' / ' + (checks.length * 2) + ' درجات</b> — ' +
            (got === checks.length ? 'إجابة نموذجية متكاملة!' : 'تأكد من استيفاء جميع العناصر المذكورة في التقييم للحصول على الدرجة الكاملة.');
          out.style.display = 'block';
        }
      });
    });

    var resetAll = $('#resetQuiz4');
    if (resetAll) {
      resetAll.addEventListener('click', function () {
        $$('.q').forEach(function (q) {
          delete q.dataset.done;
          $$('.opt', q).forEach(function (o) { o.classList.remove('ok', 'no'); });
          var fb = $('.fb', q);
          if (fb) { fb.innerHTML = ''; fb.classList.remove('show'); }
        });
        $$('.pick-it').forEach(function (it) {
          delete it.dataset.done;
          it.classList.remove('ok', 'no');
          $$('.pick-b', it).forEach(function (b) { b.style.cssText = ''; });
        });
        $$('.fill input').forEach(function (inp) {
          inp.value = '';
          inp.classList.remove('ok', 'no');
        });
        $$('.fill-fb').forEach(function (fb) { fb.innerHTML = ''; fb.classList.remove('show'); });
      });
    }
  })();

  /* =========================================================
     4-1 (1): مستكشف ومقارن الوسائط الخمس
     ========================================================= */
  (function () {
    var box = $('#mediaCompareLab');
    if (!box) return;
    var out = $('#mediaPanel');
    var MEDIA = {
      tv: {
        name: 'التلفزيون', icon: '📺', dir: 'اتجاه واحد (غالباً)',
        info: 'فيديو + صوت', reach: 'جمهور كبير في آن واحد', offline: 'لا يحتاج إنترنت (بث تقليدي)',
        summary: 'يجمع الصورة والصوت، ويصل إلى جمهور كبير في وقت واحد، وعادةً يكون الاتصال فيه من المرسل إلى المتلقي فقط (اتجاه واحد).'
      },
      radio: {
        name: 'الراديو', icon: '📻', dir: 'اتجاه واحد (غالباً)',
        info: 'صوت فقط', reach: 'أثناء التنقل وأداء مهام أخرى', offline: 'يعمل عبر البث الإذاعي حسب التغطية',
        summary: 'يعتمد على الصوت فقط، ويمكن الاستماع إليه أثناء القيادة أو العمل حسب التغطية ووسيلة الاستقبال، وعادةً يكون الاتصال فيه باتجاه واحد.'
      },
      paper: {
        name: 'الصحيفة المطبوعة', icon: '📰', dir: 'اتجاه واحد',
        info: 'نص + صور', reach: 'قراءة مادية ملموسة', offline: 'متاحة دون إنترنت بالكامل',
        summary: 'تبقى موجودة ماديًا كوسيلة مطبوعة، ويمكن قراءتها دون اتصال بالإنترنت، لكنها أحادية الاتجاه ولا تدعم الفيديو أو التحديث اللحظي.'
      },
      web: {
        name: 'الموقع الإلكتروني', icon: '🌐', dir: 'اتجاه واحد أساسًا + تفاعل ثنائي ممكن',
        info: 'نص + صور + فيديو + صوت', reach: 'الوصول من أي مكان تتوفر فيه الشبكة', offline: 'يحتاج اتصالاً (مع إمكان تصميم وظائف محدودة دون اتصال)',
        summary: 'يجمع كل أنواع الوسائط، ويمكن تحديثه في أي وقت. هو اتجاه واحد أساسًا لكن التفاعل ثنائي الاتجاه ممكن عبر النماذج والتعليقات.'
      },
      social: {
        name: 'وسائل التواصل الاجتماعي', icon: '💬', dir: 'اتجاهين (تفاعل ومشاركة)',
        info: 'نص + صور + فيديو + صوت', reach: 'انتشار سريع وتناقل شفهي/مشاركة', offline: 'يحتاج إنترنت',
        summary: 'تتيح نشر المعلومات بسرعة وتسمح للمستخدمين بالرد والنشر والمشاركة والتفاعل المباشر، مما يجعلها مثالية للانتشار الطوعي.'
      }
    };
    var FILTER_MATCH = {
      all: ['tv', 'radio', 'paper', 'web', 'social'],
      multi: ['web', 'social'],
      twoway: ['web', 'social'],
      offline: ['tv', 'radio', 'paper']
    };
    var activeKey = 'web';

    function renderMedia(k) {
      activeKey = k;
      var m = MEDIA[k];
      $$('.media-btn', box).forEach(function (b) { b.classList.toggle('on', b.dataset.m === k); });
      out.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' +
        '<b style="font-size:16px">' + m.icon + ' ' + m.name + '</b>' +
        '<span class="tag t-blue">' + m.dir + '</span></div>' +
        '<p class="p" style="margin:8px 0;font-size:14px">' + m.summary + '</p>' +
        '<div class="media-stats">' +
          '<div class="mstat"><small>المعلومات المنقولة</small><b>' + m.info + '</b></div>' +
          '<div class="mstat"><small>نقطة التميّز</small><b>' + m.reach + '</b></div>' +
          '<div class="mstat"><small>الاعتماد على الإنترنت</small><b>' + m.offline + '</b></div>' +
        '</div>';
    }

    $$('.media-btn', box).forEach(function (b) {
      b.addEventListener('click', function () { renderMedia(b.dataset.m); });
    });
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () {
        $$('.ch4-tab', box).forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        var list = FILTER_MATCH[t.dataset.f] || FILTER_MATCH.all;
        $$('.media-btn', box).forEach(function (b) {
          var show = list.indexOf(b.dataset.m) !== -1;
          b.style.opacity = show ? '1' : '0.35';
        });
        if (list.indexOf(activeKey) === -1) renderMedia(list[0]);
      });
    });
    renderMedia('web');
  })();

  /* =========================================================
     4-1 (2): مختبر نقاط القوة والقيود للمواقع الإلكترونية
     ========================================================= */
  (function () {
    var box = $('#webStrengthLab');
    if (!box) return;
    var state = { net: true, pwa: false, push: false, forms: true };
    var out = $('#wsOut');

    function update() {
      $$('.tog-pill', box).forEach(function (p) {
        p.classList.toggle('on', !!state[p.dataset.k]);
      });
      var strengths = [
        'الجمع بين النص والصور والفيديو والصوت معًا',
        'إمكانية تحديث المحتوى في أي وقت'
      ];
      var limits = [];
      if (state.net) {
        strengths.push('الوصول من أي مكان تتوفر فيه شبكة مناسبة (وتختلف سرعة التحميل حسب الجهاز والشبكة).');
      } else {
        limits.push(state.pwa
          ? 'بدون اتصال: يعمل جزء محدود فقط تم تصميمه كتطبيق ويب يدعم العمل دون إنترنت.'
          : 'انقطاع الشبكة يعطّل معظم وظائف الموقع لأن الموقع يحتاج اتصالاً في الوضع الافتراضي.');
      }
      if (state.forms) {
        strengths.push('تفاعل ثنائي الاتجاه عبر النماذج والتعليقات.');
      } else {
        limits.push('بدون نماذج أو تعليقات يظل الموقع وسيلة أحادية الاتجاه.');
      }
      if (state.push) {
        strengths.push('استخدام الإشعارات أو البريد ينبّه المستخدم للعودة بدل انتظار أن يفتح الموقع بنفسه.');
      } else {
        limits.push('غالبًا يحتاج المستخدم لفتح الموقع بنفسه للوصول للمحتوى (قيد السحب Pull).');
      }
      if (state.pwa) {
        strengths.push('تطبيق الويب يسمح بالتثبيت على الجهاز وتشغيله من الشاشة الرئيسية.');
      }
      out.innerHTML =
        '<div class="grid g2" style="margin-top:0">' +
        '<div class="card tight" style="border-color:#10B981;background:#ECFDF5"><b style="color:#065F46">✓ نقاط القوة المفعّلة (' + strengths.length + ')</b><ul class="ul" style="margin:6px 0 0;font-size:13.5px">' +
        strengths.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>' +
        '<div class="card tight" style="border-color:#F59E0B;background:#FFFBEB"><b style="color:#92400E">⚠ القيود الظاهرة (' + limits.length + ')</b>' +
        (limits.length ? '<ul class="ul" style="margin:6px 0 0;font-size:13.5px">' + limits.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' : '<p class="p" style="font-size:13.5px;margin:6px 0 0">لا توجد قيود حرجة في هذا السيناريو، لكن تبقى سرعة العرض معتمدة على جهاز المستخدم وبيئة الشبكة.</p>') +
        '</div></div>';
    }
    $$('.tog-pill', box).forEach(function (p) {
      p.addEventListener('click', function () {
        state[p.dataset.k] = !state[p.dataset.k];
        update();
      });
    });
    update();
  })();

  /* =========================================================
     4-1 (3): مستشار اختيار مزيج الوسائط
     ========================================================= */
  (function () {
    var box = $('#purposeMixerLab');
    if (!box) return;
    var out = $('#pmOut');
    var GOALS = {
      reach: {
        title: 'إعلام عدد كبير من الناس في آن واحد',
        best: 'التلفزيون أو إعلانات وسائل التواصل الاجتماعي',
        why: 'لأنها تحقق انتشارًا واسعًا وفوريًا لجمهور ضخم في لحظة واحدة.',
        combo: 'توجيه المشاهد من الإعلان التلفزيوني إلى الموقع الإلكتروني لقراءة التفاصيل الكاملة.'
      },
      detail: {
        title: 'تقديم معلومات تفصيلية ومنظمة',
        best: 'الموقع الإلكتروني',
        why: 'لأن الموقع يستوعب كمية كبيرة من المعلومات المنظمة في صفحات وأقسام قابلة للتحديث في أي وقت.',
        combo: 'استخدام وسائل التواصل أو البريد لجذب الزوار إلى صفحة التفاصيل في الموقع.'
      },
      direct: {
        title: 'إيصال المعلومات مباشرة لأشخاص محددين',
        best: 'البريد الإلكتروني والرسائل المباشرة',
        why: 'لأنها تضمن توصيل الرسالة بشكل فردي وشخصي دون انتظار بحث المستخدم عنها.',
        combo: 'إرسال رسالة بريد مباشر للعملاء الحاليين مع رابط لصفحة العرض على الموقع.'
      },
      wom: {
        title: 'الانتشار عن طريق التناقل الشفهي والمشاركة',
        best: 'وسائل التواصل الاجتماعي',
        why: 'لأنها تسمح للمستخدمين بمشاركة المعلومات وإعادة نشرها طوعًا بين معارفهم.',
        combo: 'صفحة جذابة على الموقع + أزرار ورسائل تشجع على المشاركة عبر منصات التواصل.'
      }
    };
    function show(g) {
      var d = GOALS[g];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.g === g); });
      out.innerHTML =
        '<b style="font-size:15.5px">' + d.title + '</b>' +
        '<p class="p" style="margin:6px 0;font-size:14px"><b>الوسيلة الأنسب:</b> <span class="tag t-ok">' + d.best + '</span></p>' +
        '<p class="p" style="margin:4px 0;font-size:13.5px"><b>السبب:</b> ' + d.why + '</p>' +
        '<p class="p" style="margin:4px 0 0;font-size:13.5px"><b>الجمع الذكي بين الوسائط:</b> ' + d.combo + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.g); });
    });
    show('reach');
  })();

  /* =========================================================
     4-1 (4): مختبر مهندس الإعلام (المكتبة العامة والمستشفى)
     ========================================================= */
  (function () {
    var box = $('#engLibraryLab');
    if (!box) return;
    var out = $('#engLibOut');
    var PERSONAS = {
      nonet: {
        name: 'عائلة بلا إنترنت منزلي',
        pro: 'وجود موقع إلكتروني منظم يعطي تفاصيل برنامج القراءة كاملة لأمين المكتبة أو عبر هواتف الجوار.',
        con: 'العائلة لا تستطيع تصفح الموقع من المنزل، لذا الاعتماد على الموقع وحده يُقصيها تمامًا.',
        fix: 'أفضل وسيلة وحيدة للوصول إليها: ملصق مطبوع في الحي/المكتبة أو راديو محلي.'
      },
      student: {
        name: 'طالب جامعي أو مدرسي',
        pro: 'يستطيع الدخول للموقع في أي وقت لمعرفة جدول القراءة والتسجيل عبر نموذج إلكتروني.',
        con: 'قد ينسى فتح الموقع ما لم يصله تنبيه عبر وسائل التواصل الاجتماعي أو واتساب.',
        fix: 'إعلان سريع عبر فيسبوك/واتساب يقود لصفحة التسجيل على الموقع.'
      },
      librarian: {
        name: 'أمين المكتبة',
        pro: 'يحدّث المواعيد والمواصفات في الموقع في أي وقت لتكون مرجعًا موحدًا للجميع.',
        con: 'يحتاج وسيلة تنشر الخبر بسرعة وتشجع الأعضاء على التفاعل والطرح المباشر.',
        fix: 'مزج الموقع (المرجع التفصيلي) + ملصقات/راديو (غير المتصلين) + تواصل اجتماعي (الانتشار).'
      }
    };
    function showP(k) {
      var d = PERSONAS[k];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.p === k); });
      out.innerHTML =
        '<b>' + d.name + '</b>' +
        '<p class="p" style="font-size:13.5px;margin:6px 0"><b>✓ فائدة الموقع الإلكتروني:</b> ' + d.pro + '</p>' +
        '<p class="p" style="font-size:13.5px;margin:6px 0"><b>✗ عيب الموقع لهذه الفئة:</b> ' + d.con + '</p>' +
        '<p class="p" style="font-size:13.5px;margin:6px 0 0"><b>💡 قرار المهندس:</b> ' + d.fix + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { showP(t.dataset.p); });
    });
    showP('nonet');
  })();

  /* =========================================================
     4-1 (6): محاكي حملة الفعالية المدرسية بدون ميزانية تلفزيون
     ========================================================= */
  (function () {
    var box = $('#schoolMixLab');
    if (!box) return;
    var out = $('#schoolMixOut');
    var picks = { poster: true, social: true, site: false, email: false };
    function calc() {
      $$('.tog-pill', box).forEach(function (b) { b.classList.toggle('on', !!picks[b.dataset.c]); });
      var reach = (picks.poster ? 35 : 0) + (picks.social ? 45 : 0) + (picks.email ? 20 : 0);
      var depth = picks.site ? 'عالي (الموقع يجمع كل التفاصيل والجدول)' : 'محدود (لا يوجد مرجع تفصيلي منظم)';
      var missed = [];
      if (!picks.poster) missed.push('الطلاب والأهالي غير النشطين رقميًا داخل المدرسة والحي');
      if (!picks.social) missed.push('الشباب والآباء المتابعون عبر المنصات وسريعو المشاركة');
      if (!picks.email) missed.push('أولياء الأمور المعتمدون على الرسائل الرسمية المباشرة');
      if (!picks.site) missed.push('من يريدون تفاصيل المواعيد والشروط في أي وقت');
      out.innerHTML =
        '<div class="media-stats">' +
        '<div class="mstat"><small>نطاق الوصول التقديري (بدون TV)</small><b>' + Math.min(100, reach) + '%</b></div>' +
        '<div class="mstat"><small>عمق المعلومات</small><b>' + depth + '</b></div>' +
        '</div>' +
        '<p class="p" style="font-size:13.5px;margin:10px 0 0"><b>الجمهور الذي قد يفوته هذا المزيج:</b> ' +
        (missed.length ? missed.join('، ') + '.' : 'تم تغطية جميع الفئات الرئيسية بأقل تكلفة وبدون تلفزيون!') + '</p>';
    }
    $$('.tog-pill', box).forEach(function (b) {
      b.addEventListener('click', function () {
        picks[b.dataset.c] = !picks[b.dataset.c];
        calc();
      });
    });
    calc();
  })();

  /* =========================================================
     4-2 (1): محلل ومنشئ شخصية المستخدم (Persona)
     ========================================================= */
  (function () {
    var box = $('#personaLab');
    if (!box) return;
    var out = $('#personaOut');
    var DATA = {
      clinic: {
        name: 'سعيد (62 عامًا) — مريض في العيادة المجتمعية',
        goal: 'معرفة ساعات العمل والاتجاهات بسرعة من الهاتف.',
        context: 'يستخدم هاتفًا بشاشة متوسطة ويعاني من ضعف نسبي في البصر.',
        challenge: 'الخطوط الصغيرة وضعف التباين بين النص والخلفية.',
        extra: 'العمر مهم هنا لأنه مرتبط بضعف البصر والحاجة لتباين واضح.'
      },
      parent: {
        name: 'نادية — ولية أمر تتابع نتائج ابنها',
        goal: 'الوصول لدرجات الطالب في أسرع وقت من صفحة النتائج.',
        context: 'تدخل في ساعة إعلان النتائج من الموبايل وسط ضغط شبكة.',
        challenge: 'صفحة مزدحمة بروابط وإعلانات غير مرتبة.',
        extra: 'المهمة (البحث عن الدرجة) وسياق الاستخدام أهم من الهوايات الشخصية.'
      },
      nonet: {
        name: 'طارق — مستخدم لا يملك إنترنت منزلي ثابت',
        goal: 'قراءة الخدمات الأساسية بأقل استهلاك بيانات.',
        context: 'يفتح الموقع لثوانٍ عبر باقة هاتف محدودة أو في مركز مجتمعي.',
        challenge: 'ملفات الفيديو الثقيلة والصفحات بطيئة التحميل.',
        extra: 'سياق الوصول يوجّه المصمم لتخفيف الصفحة ووضع المعلومات الأهم في الأعلى.'
      }
    };
    function show(k) {
      var d = DATA[k];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.p === k); });
      out.innerHTML =
        '<b style="font-size:15.5px">' + d.name + '</b>' +
        '<div class="media-stats">' +
        '<div class="mstat"><small>الهدف</small><b>' + d.goal + '</b></div>' +
        '<div class="mstat"><small>سياق الاستخدام</small><b>' + d.context + '</b></div>' +
        '<div class="mstat"><small>التحدي الأساسي</small><b>' + d.challenge + '</b></div>' +
        '</div>' +
        '<p class="p" style="font-size:13.5px;margin:10px 0 0"><b>قاعدة مهمّة:</b> ' + d.extra + ' (تُضاف معلومات مثل العمر أو المهنة فقط إذا كانت مؤثرة في التصميم، ولا تُدرج تفاصيل تقنية مثل أداء الخادم).</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.p); });
    });
    show('clinic');
  })();

  /* =========================================================
     4-2 (2): محرر المخطط الهيكلي (Wireframe Sandbox)
     ========================================================= */
  (function () {
    var box = $('#wireframeLab');
    if (!box) return;
    var stage = $('#wfStage');
    var note = $('#wfNote');
    var styled = false;
    var sidebar = true;
    var topFirst = true;

    function render() {
      stage.classList.toggle('styled', styled);
      var mainBlock = '<div class="wf-box"><b>المحتوى الرئيسي</b><br>' +
        (topFirst ? '1) ساعات العمل والخدمات (أولوية قصوى) — 2) العنوان والخريطة' : '1) نبذة تاريخية — 2) صور المبنى — 3) ساعات العمل بالأسفل') + '</div>';
      var sideBlock = sidebar ? '<div class="wf-box"><b>الشريط الجانبي</b><br>رقم الطوارئ · روابط سريعة</div>' : '';
      stage.innerHTML =
        '<div class="wf-box wf-head"><b>الرأس:</b> الشعار + اسم العيادة المجتمعية</div>' +
        '<div class="wf-box wf-nav"><b>التنقل:</b> الرئيسية · الخدمات · ساعات العمل · اتصل بنا</div>' +
        (sidebar ? '<div class="wf-cols">' + mainBlock + sideBlock + '</div>' : mainBlock) +
        '<div class="wf-box" style="margin-bottom:0"><b>تذييل الصفحة:</b> حقوق المؤلف · بيانات التواصل</div>';
      note.innerHTML = (styled
        ? '<b>الوضع البصري:</b> هنا أضيفت الألوان والخطوط — لاحظ أن النقاش يميل هنا للأذواق الشخصية.'
        : '<b>وضع المخطط الهيكلي (Wireframe):</b> بدون ألوان أو زخارف، مما يسهل على الفريق وأصحاب المصلحة الاتفاق على <b>مكان وأولوية المعلومات</b> أولاً.');
    }

    $$('.tog-pill', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.w === 'style') styled = !styled;
        if (b.dataset.w === 'side') sidebar = !sidebar;
        if (b.dataset.w === 'prio') topFirst = !topFirst;
        b.classList.toggle('on');
        render();
      });
    });
    render();
  })();

  /* =========================================================
     4-2 (3): مختبر مبادئ CRAP المباشر
     ========================================================= */
  (function () {
    var box = $('#crapLab');
    if (!box) return;
    var demo = $('#crapDemo');
    var note = $('#crapNote');
    var st = { c: false, r: false, a: false, p: false };

    function update() {
      $$('.tog-pill', box).forEach(function (b) { b.classList.toggle('on', !!st[b.dataset.crap]); });
      demo.className = 'crap-demo ' +
        (st.c ? 'good-contrast ' : 'bad-contrast ') +
        (st.r ? 'good-rep ' : 'bad-rep ') +
        (st.a ? 'good-align ' : 'bad-align ') +
        (st.p ? 'good-prox' : 'bad-prox');
      var active = [];
      if (st.c) active.push('التباين (أبرز العنوان وزر الاشتراك)');
      if (st.r) active.push('التكرار (وحّد شكل الوسوم والشارات)');
      if (st.a) active.push('المحاذاة (رتّب العناصر على خط أساس عربي يمين-ليسار)');
      if (st.p) active.push('التقارب (جمع المنتج مع سعره وزر الإجراء)');
      note.innerHTML = active.length
        ? '<b>المفعّل الآن:</b> ' + active.join(' · ')
        : '<b>الحالة الحالية:</b> الصفحة تعاني من خلل في مبادئ CRAP الأربعة — فعّل كل زر لترى أثره فورًا!';
    }
    $$('.tog-pill', box).forEach(function (b) {
      b.addEventListener('click', function () {
        st[b.dataset.crap] = !st[b.dataset.crap];
        update();
      });
    });
    update();
  })();

  /* =========================================================
     4-2 (4): محاكي إمكانية الوصول و UCD
     ========================================================= */
  (function () {
    var box = $('#ucdAccessLab');
    if (!box) return;
    var out = $('#ucdOut');
    var MODES = {
      lowvision: {
        title: 'مستخدم ضعيف البصر',
        issue: 'خط صغير رمادي فاتح + اعتماد على اللون الأخضر والأحمر فقط بدون نص أو أيقونة.',
        fix: 'رفع نسبة التباين، تكبير الخط، وإضافة تسمية نصية وأيقونة بجانب اللون.'
      },
      keyboard: {
        title: 'مستخدم يتنقل بلوحة المفاتيح فقط (بدون فأرة)',
        issue: 'عناصر لا يمكن الوصول إليها بزر Tab ولا يظهر إطار تركيز (Focus) واضح.',
        fix: 'استخدام أزرار وروابط HTML حقيقية وإظهار مؤشر تركيز واضح لكل عنصر.'
      },
      screenreader: {
        title: 'مستخدم يعتمد على قارئ الشاشة',
        issue: 'صور بلا نص بديل (alt) وحقول إدخال بدون تسميات (label).',
        fix: 'كتابة alt وصفي للصور المهمة وربط كل حقل بتسمية دلالية واضحة.'
      }
    };
    function show(m) {
      var d = MODES[m];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.m === m); });
      out.innerHTML =
        '<b>' + d.title + '</b>' +
        '<p class="p" style="font-size:13.5px;margin:6px 0"><b>⚠ الحاجز:</b> ' + d.issue + '</p>' +
        '<p class="p" style="font-size:13.5px;margin:0"><b>✓ الحل المتمحور حول المستخدم:</b> ' + d.fix + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.m); });
    });
    show('lowvision');
  })();

  /* =========================================================
     4-2 (5): مختبر العيادة ومدرسة النتائج (فكر كمهندس)
     ========================================================= */
  (function () {
    var box = $('#engClinicLab');
    if (!box) return;
    var out = $('#engClinicOut');
    var CASES = {
      clinic: {
        title: 'قرار المهندس: الموقع الإلكتروني للعيادة المجتمعية',
        steps: [
          'ترتيب الصفحة الرئيسية بناءً على التكرار: (1) ساعات العمل، (2) الخدمات، (3) الموقع والاتجاهات.',
          'مبدأ CRAP التنظيمي: التقارب لتجميع كل خدمة مع أوقاتها وسعرها، والتباين لأهم معلومة.',
          'حاجز الوصول: ضعف التباين أو غياب النص البديل — الحل: ألوان عالية التباين + نص بديل وروابط Tab واضحة.'
        ]
      },
      school: {
        title: 'طبّق ما تعلمته: إعادة تصميم صفحة نتائج المدرسة',
        steps: [
          'شخصية المستخدم: ولي أمر يبحث سريعًا من هاتفه عن درجة ابنه وسط صفحة مزدحمة.',
          'قرار المخطط الهيكلي: وضع مربع البحث برقم الجلوس في أعلى الصفحة قبل الإعلانات والأخبار.',
          'مبدأ CRAP: التباين وإبراز حقل البحث وزر «عرض النتيجة»، مع التقارب لجدول المواد.'
        ]
      }
    };
    function show(k) {
      var d = CASES[k];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.k === k); });
      out.innerHTML = '<b>' + d.title + '</b><ul class="ul" style="font-size:13.5px;margin:8px 0 0">' +
        d.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.k); });
    });
    show('clinic');
  })();

  /* =========================================================
     4-3 (1): مصنّف طرق التقييم (الكمي مقابل النوعي)
     ========================================================= */
  (function () {
    var box = $('#qualQuantLab');
    if (!box) return;
    var out = $('#qqOut');
    var QS = {
      howmany: {
        q: 'كم عدد الأشخاص الذين زاروا صفحة التسجيل اليوم؟',
        type: 'التقييم الكمي (Quantitative)',
        tool: 'تحليلات الويب (PV — مشاهدات الصفحة)',
        why: 'السؤال يطلب رقمًا يقيس السلوك والنتائج، وهذا دور البيانات العددية في التقييم الكمي.'
      },
      whyquit: {
        q: 'لماذا يتوقف المستخدمون عند الخطوة الثانية من نموذج الشراء؟',
        type: 'التقييم النوعي (Qualitative)',
        tool: 'اختبار قابلية الاستخدام + المقابلات',
        why: 'الأرقام تكشف أين توقفوا، أما السبب والتجربة الشعورية والارتباك فيكشفها التقييم النوعي.'
      },
      whichbtn: {
        q: 'أي تصميم للزر يحقق نسبة تحويل أعلى بالأرقام الفعلية؟',
        type: 'التقييم الكمي (Quantitative)',
        tool: 'اختبار A/B',
        why: 'يقارن خيارين ببيانات رقمية فعلية لمعرفة أيهما يؤدي إلى نتائج أفضل.'
      },
      uicheck: {
        q: 'هل تتبع الواجهة قواعد الاتساق ومنع الأخطاء قبل إطلاقها؟',
        type: 'التقييم النوعي (Qualitative)',
        tool: 'التقييم الإرشادي (Heuristic Evaluation)',
        why: 'مراجعة خبراء للواجهة استنادًا إلى مبادئ وقواعد إرشادية عملية للكشف عن مشكلات قابلية الاستخدام.'
      }
    };
    function show(k) {
      var d = QS[k];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.q === k); });
      out.innerHTML =
        '<b>' + d.q + '</b>' +
        '<p class="p" style="font-size:13.5px;margin:6px 0"><b>الفئة:</b> <span class="tag t-blue">' + d.type + '</span> · <b>الأداة:</b> <span class="tag t-ok">' + d.tool + '</span></p>' +
        '<p class="p" style="font-size:13.5px;margin:0">' + d.why + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.q); });
    });
    show('howmany');
  })();

  /* =========================================================
     4-3 (2): حاسبة ومختبر تحليلات الويب (PV / Bounce / CVR)
     ========================================================= */
  (function () {
    var box = $('#analyticsCalcLab');
    if (!box) return;
    var pvR = $('#rngPv'), uvR = $('#rngUv'), convR = $('#rngConv'), bncR = $('#rngBnc');
    var kpiOut = $('#kpiOut'), warnOut = $('#kpiWarn');
    var toolDef = 'A';

    function calc() {
      var pv = Number(pvR.value);
      var uv = Math.min(pv, Number(uvR.value));
      var conv = Math.min(uv, Number(convR.value));
      var bnc = Number(bncR.value);
      $('#lblPv').textContent = pv;
      $('#lblUv').textContent = uv;
      $('#lblConv').textContent = conv;
      $('#lblBnc').textContent = bnc + '%';
      var cvr = uv > 0 ? ((conv / uv) * 100).toFixed(1) : '0.0';
      var adjBnc = toolDef === 'A' ? bnc : Math.max(5, bnc - 14);
      kpiOut.innerHTML =
        '<div class="kpi-card"><small>PV (مشاهدات الصفحة)</small><div class="kv">' + pv + '</div><p>إجمالي المرات ويشمل التكرار (' + (pv - uv) + ' مشاهدة متكررة) — لا يساوي عدد الأشخاص الفريدين.</p></div>' +
        '<div class="kpi-card"><small>معدل الارتداد (أداة ' + toolDef + ')</small><div class="kv">' + adjBnc + '%</div><p>تختلف طريقة حسابه حسب الأداة وإعداداتها؛ لا يفسر سبب المغادرة وحده.</p></div>' +
        '<div class="kpi-card"><small>معدل التحويل (CVR)</small><div class="kv">' + cvr + '%</div><p>المقام هنا = الزوار الفريدون (' + conv + ' ÷ ' + uv + '). يجب تحديد المقام وطريقة الحساب دائمًا.</p></div>';
      warnOut.innerHTML = (pv >= 1000 && Number(cvr) < 5)
        ? '<b>⚠ تشخيص الفجوة:</b> PV مرتفع مع CVR منخفض! الناس يصلون للصفحة لكن لا يُتمّون الهدف — الأرقام تشير إلى <b>أين</b> نبحث، والآن نحتاج <b>تقييمًا نوعيًا</b> (اختبار قابلية استخدام أو مقابلة) لمعرفة <b>لماذا</b>!'
        : '<b>✓ قراءة متزنة:</b> تذكّر أن تحليلات الويب تجيب عن سؤال «كم؟»، ولا تكفي وحدها لمعرفة «لماذا؟».';
    }
    [pvR, uvR, convR, bncR].forEach(function (r) { r.addEventListener('input', calc); });
    $$('.tog-pill', box).forEach(function (p) {
      p.addEventListener('click', function () {
        toolDef = p.dataset.tool;
        $$('.tog-pill', box).forEach(function (x) { x.classList.toggle('on', x === p); });
        calc();
      });
    });
    calc();
  })();

  /* =========================================================
     4-3 (3): مفتّش التقييم الإرشادي (Heuristic Evaluation)
     ========================================================= */
  (function () {
    var box = $('#heuristicLab');
    if (!box) return;
    var out = $('#heurOut');
    var fixedCount = 0;

    $$('.heur-flaw', box).forEach(function (el) {
      el.addEventListener('click', function () {
        if (!el.classList.contains('fixed')) {
          el.classList.add('fixed');
          el.innerHTML = '<b>✓ تم الإصلاح (' + el.dataset.rule + '):</b> ' + el.dataset.fix;
          fixedCount++;
        }
        out.innerHTML = '<b>القاعدة المكتشفة:</b> ' + el.dataset.rule + ' — ' + el.dataset.why +
          ' <span class="tag t-ok" style="margin-inline-start:6px">تم إصلاح ' + fixedCount + ' / 3</span>';
      });
    });
  })();

  /* =========================================================
     4-3 (4) & (6): لوحة تشخيص متجر الكتب واختيار المؤشر الواحد
     ========================================================= */
  (function () {
    var box = $('#engBookstoreLab');
    if (!box) return;
    var out = $('#engBookOut');
    var DATA = {
      gap: 'ارتفاع PV (1,800 مشاهدة) مع انخفاض CVR (1.2%) يعني أن المستخدمين يزورون الصفحة لكن كثيرين لا يكملون الشراء. قد يعاني مستخدم الهاتف من زر شراء مخفي أو نموذج صعب — وهذا لا يظهر في عداد PV وحده.',
      plan: 'أفضل طريقتين أولًا: (1) تحليلات الويب لتحديد الصفحة التي يتوقف عندها الزوار بالأرقام، (2) اختبار قابلية استخدام قصير أو مقابلات مع 5 عملاء لفهم سبب الارتباك وتحديد الحل.',
      school: 'في موقع المدرسة: المؤشر الكمي = معدل الارتداد أو الوقت المستغرق في صفحة الأنشطة؛ الطريقة النوعية = مقابلة 5 طلاب وملاحظتهم أثناء البحث عن الجدول؛ الحل المحتمل = تبسيط القائمة وإبراز رابط الجدول.'
    };
    function show(k) {
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.b === k); });
      out.innerHTML = '<p class="p" style="margin:0;font-size:14px">' + DATA[k] + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.b); });
    });
    show('gap');
  })();

  (function () {
    var box = $('#oneMetricLab');
    if (!box) return;
    var out = $('#oneMetricOut');
    var DATA = {
      pv: 'PV يقيس حجم الزيارات فقط (وقد يتكرر من نفس الشخص)، لكنه لا يكشف هل المستخدم استفاد أم غادر منزعجًا.',
      bounce: 'معدل الارتداد ينبهك لاحتمال ضعف التفاعل، لكن تعريفه يختلف حسب الأداة ولا يوضح هل المغادرة بسبب خلل أم لأن المستخدم وجد رقم الهاتف وغادر راضيًا.',
      cvr: 'معدل التحويل (CVR) هو الأكثر ارتباطًا بهدف الموقع الحقيقي (شراء، تسجيل، حجز)، بشرط تحديد المقام وطريقة الحساب — ومع ذلك يحتاج لاختبار نوعي لمعرفة سبب فشل غير المحوّلين.'
    };
    function show(m) {
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.m === m); });
      out.innerHTML = '<p class="p" style="margin:0;font-size:14px">' + DATA[m] + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.m); });
    });
    show('cvr');
  })();

  /* =========================================================
     4-4 (1): محاكي دورة PDCA التفاعلي
     ========================================================= */
  (function () {
    var box = $('#pdcaLab');
    if (!box) return;
    var out = $('#pdcaOut');
    var branchSuccess = true;
    var cur = 'plan';

    function getSteps() {
      return {
        plan: { title: 'P · خطّط (Plan)', desc: 'حدد هدفًا واضحًا وقابلًا للقياس: رفع نسبة إكمال نموذج التسجيل من 40% إلى 50% عبر تبسيط الحقول.' },
        do: { title: 'D · نفّذ (Do)', desc: 'نفّذ التغيير المخطط على الصفحة الرئيسية / صفحة التسجيل وفق الخطة المحددة.' },
        check: { title: 'C · تحقّق (Check)', desc: branchSuccess
          ? 'قِس نسبة إكمال التسجيل بعد التغيير: ارتفعت من 40% إلى 54%! تم تحقيق الهدف وتجاوز خط الأساس.'
          : 'قِس نسبة إكمال التسجيل بعد التغيير: بقيت عند 38% (لم يتحقق هدف الـ 50%).' },
        act: { title: 'A · تصرّف (Act)', desc: branchSuccess
          ? 'بما أن التغيير حقق الهدف، نعتمد التصميم الجديد ونوسّعه في باقي النماذج ونبدأ دورة تحسين جديدة.'
          : 'بما أن الهدف لم يتحقق، لا نعتمد التغيير بل نراجع السبب (بالملاحظة أو المقابلات) ونعدّل الخطة لدورة PDCA جديدة.' }
      };
    }

    function render() {
      var steps = getSteps();
      $$('.pdca-step', box).forEach(function (s) { s.classList.toggle('on', s.dataset.s === cur); });
      var d = steps[cur];
      out.innerHTML = '<b>' + d.title + '</b><p class="p" style="margin:6px 0 0;font-size:14px">' + d.desc + '</p>';
    }

    $$('.pdca-step', box).forEach(function (s) {
      s.addEventListener('click', function () { cur = s.dataset.s; render(); });
    });
    $$('.tog-pill', box).forEach(function (p) {
      p.addEventListener('click', function () {
        branchSuccess = p.dataset.res === 'win';
        $$('.tog-pill', box).forEach(function (x) { x.classList.toggle('on', x === p); });
        render();
      });
    });
    render();
  })();

  /* =========================================================
     4-4 (2): مستكشف التفكير التصميمي غير الخطّي
     ========================================================= */
  (function () {
    var box = $('#dtLab');
    if (!box) return;
    var out = $('#dtOut');
    var MODES = {
      empathize: { t: '1 · التعاطف (Empathize)', d: 'تعرّف على تجربة المستخدم واحتياجاته من خلال الملاحظة والأسئلة والبحث المناسب دون افتراضات مسبقة.' },
      define: { t: '2 · التعريف (Define)', d: 'بناءً على المعلومات المستخلصة من التعاطف، صِغ المشكلة المراد حلها بوضوح.' },
      ideate: { t: '3 · توليد الأفكار (Ideate)', d: 'ولّد أكبر عدد ممكن من الأفكار والحلول المبتكرة للمشكلة المحددة.' },
      prototype: { t: '4 · النموذج الأولي (Prototype)', d: 'أنشئ مسودة أو نموذجًا أوليًا سريعًا وقابلًا للاختبار بأقل تكلفة.' },
      test: { t: '5 · الاختبار (Test)', d: 'دع المستخدمين يجربون النموذج الأولي وراقب ما يحدث. إذا كشف الاختبار أن المشكلة أعمق، يمكن الرجوع فورًا إلى مرحلة التعاطف أو التعريف!' }
    };
    function show(k) {
      var d = MODES[k];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.dt === k); });
      out.innerHTML = '<b>' + d.t + '</b><p class="p" style="margin:6px 0 0;font-size:14px">' + d.d + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.dt); });
    });
    show('empathize');
  })();

  /* =========================================================
     4-4 (3): مختبر اختبار A/B وقواعد التجربة
     ========================================================= */
  (function () {
    var box = $('#abLab');
    if (!box) return;
    var out = $('#abOut');
    var SC = {
      valid: {
        title: 'تجربة منضبطة: زر شراء أحمر (A) مقابل زر شراء أزرق (B) فقط',
        aPct: 14, bPct: 23, sample: '1,200 زيارة موزعة عشوائيًا (600 لكل نسخة)',
        verdict: '<span class="tag t-ok">نتيجة موثوقة</span> تم عزل فرق واحد واضح ومحدد، وتحديد المقياس (نسبة النقر)، وجمع عينة كافية — لذا نفوز بالنسخة B بثقة.'
      },
      bundle: {
        title: 'خطأ شائع: تغيير اللون + العنوان + السعر + الصورة معًا',
        aPct: 14, bPct: 21, sample: '1,000 زيارة موزعة عشوائيًا',
        verdict: '<span class="tag t-bad">اختبار حزمة غير معزول</span> رغم فوز النسخة B، لا تستطيع الجزم أي عنصر سبب التحسن (اللون أم السعر أم العنوان؟).'
      },
      early: {
        title: 'خطأ شائع: إيقاف الاختبار بعد أول 12 زيارة فقط',
        aPct: 17, bPct: 33, sample: '12 زيارة فقط (6 لكل نسخة)',
        verdict: '<span class="tag t-sun">عينة غير كافية</span> الحكم على عينة صغيرة مضلل جدًا وقد ينقلب مع زيادة الزوار. يجب جمع عينة كافية قبل الحكم.'
      }
    };
    function show(k) {
      var d = SC[k];
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.ab === k); });
      out.innerHTML =
        '<b>' + d.title + '</b>' +
        '<p class="p" style="font-size:13px;margin:4px 0"><b>العينة:</b> ' + d.sample + '</p>' +
        '<div class="ab-bars">' +
        '<div class="ab-bar-row"><div style="display:flex;justify-content:space-between;font-size:13px"><b>النسخة A</b><b>' + d.aPct + '%</b></div><div class="ab-bar-track"><div class="ab-bar-fill a" style="width:' + (d.aPct * 2.5) + '%"></div></div></div>' +
        '<div class="ab-bar-row"><div style="display:flex;justify-content:space-between;font-size:13px"><b>النسخة B</b><b>' + d.bPct + '%</b></div><div class="ab-bar-track"><div class="ab-bar-fill b" style="width:' + (d.bPct * 2.5) + '%"></div></div></div>' +
        '</div>' +
        '<p class="p" style="font-size:13.5px;margin:10px 0 0">' + d.verdict + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.ab); });
    });
    show('valid');
  })();

  /* =========================================================
     4-4 (4) & (6): مختبر صفحة النادي وباني فرضية A/B
     ========================================================= */
  (function () {
    var box = $('#engClubLab');
    if (!box) return;
    var out = $('#engClubOut');
    var MODES = {
      club: 'خط الأساس: 3 من 10 زملاء فقط وجدوا رابط التسجيل خلال 5 ثوانٍ على شاشة هاتف صغيرة. التغيير الواحد المخطط (Plan): نقل زر التسجيل لأعلى الصفحة بتباين واضح. الهدف: 8 من 10 خلال 5 ثوانٍ. ثم نقارن النسخة الأصلية (A) بالمعدّلة (B) بتوزيع عشوائي ونقيس النتيجة في مرحلة التحقق (Check).',
      store: 'في المتجر الإلكتروني: النسخة A زر شراء باللون الرمادي في الأسفل، النسخة B زر شراء بارز بلون برتقالي متباين مع ثبات باقي الصفحة. المقياس: نسبة النقر على زر الشراء (CTR). إذا فازت B نعتمدها في خطوة Act ضمن دورة PDCA ونبدأ تحسينًا جديدًا.'
    };
    function show(k) {
      $$('.ch4-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.c === k); });
      out.innerHTML = '<p class="p" style="margin:0;font-size:14px">' + MODES[k] + '</p>';
    }
    $$('.ch4-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.c); });
    });
    show('club');
  })();

  (function () {
    var box = $('#abHypothesisLab');
    if (!box) return;
    var elem = $('#hypElem'), metric = $('#hypMetric'), buildBtn = $('#hypBuild'), out = $('#hypOut');
    if (!buildBtn) return;
    function build() {
      var e = elem.value;
      var m = metric.value;
      out.innerHTML =
        '<b>فرضية اختبار A/B جاهزة:</b><br>' +
        'إذا غيّرنا <b>«' + e + '»</b> فقط (مع تثبيت باقي عناصر الصفحة لعزل الأثر)، فإننا نتوقع تحسّن مؤشر <b>«' + m + '»</b> مقارنة بالنسخة الحالية، وسنجمع عينة كافية قبل اتخاذ القرار في مرحلة <b>Check → Act</b>.';
    }
    buildBtn.addEventListener('click', build);
    build();
  })();
})();
