/* =====================================================================
   درس 3-1 — أدوات تفاعلية خاصة بالدرس
   كل أداة بتشتغل بس لو عناصرها موجودة في الصفحة
   ===================================================================== */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* =========================================================
     1) مستكشف تطبيقات الويب (الفصل 1)
     ========================================================= */
  (function () {
    var box = $('#appExp');
    if (!box) return;
    var out = $('#appPanel');
    var DATA = {
      video: {
        title: 'موقع مشاركة الفيديو (مثل يوتيوب)',
        badge: 'تطبيق ويب + قابل للتثبيت',
        badgeCls: 't-ok',
        desc: 'يُفتح عادةً عبر متصفح الويب على أي جهاز، وتقدر كمان تثبّته كأيقونة على الموبايل أو الكمبيوتر. وراء الشاشة بتتعاون الطبقات الثلاث فورًا.',
        fe: 'عرض شاشات تشغيل الفيديو ومربع البحث، واستقبال ضغطات المستخدم.',
        be: 'اختيار الفيديوهات الموصى بها وتجميع وحساب عدد المشاهدات.',
        db: 'تخزين بيانات الفيديو، ومعلومات المستخدمين، وسجل المشاهدة.'
      },
      shop: {
        title: 'متجر تسوق إلكتروني',
        badge: 'تطبيق ويب عبر المتصفح',
        badgeCls: 't-blue',
        desc: 'مش محتاج تنزّل برنامج مخصوص — بتدخل من المتصفح، تبحث، تضيف للسلة، وتدفع. كل خطوة بتعدّي على الطبقات الثلاث.',
        fe: 'عرض قوائم المنتجات وشاشات سلة التسوق واستقبال عمليات الطلب.',
        be: 'التحقق من المخزون، وإرسال طلبات الدفع والتعامل مع نتائجها.',
        db: 'تخزين معلومات المنتجات، وسجل الطلبات، ومعلومات العملاء.'
      },
      mail: {
        title: 'البريد الإلكتروني على الويب',
        badge: 'تطبيق ويب تفاعلي',
        badgeCls: 't-sun',
        desc: 'بدل برنامج مثبّت محليًا، بتفتح رسائلك من أي متصفح في العالم — ورسائلك محفوظة في طبقة البيانات وتوصلك عبر الواجهة الخلفية.',
        fe: 'عرض صندوق الوارد ونموذج كتابة الرسالة وأزرار الإرسال والبحث.',
        be: 'التحقق من تسجيل الدخول، وتوجيه الرسائل الصادرة وتصفية البريد المزعج.',
        db: 'حفظ حسابات المستخدمين، والرسائل الواردة والمرسلة والمرفقات.'
      },
      maps: {
        title: 'تطبيق الخرائط عبر الويب',
        badge: 'تطبيق ويب + بيانات حيّة',
        badgeCls: 't-get',
        desc: 'تكتب اسم مكان أو مسار في المتصفح، فتستجيب الخلفية بحساب أفضل طريق وتسترجع بيانات الطرق والأماكن من قاعدة البيانات.',
        fe: 'عرض الخريطة، وحقل البحث عن العناوين، وإظهار المسار على الشاشة.',
        be: 'حساب أقصر مسار وتقدير زمن الوصول بناءً على قواعد البحث.',
        db: 'تخزين بيانات الشوارع، والأماكن، والإحداثيات، والبحث المحفوظ.'
      }
    };

    function render(k) {
      var d = DATA[k];
      if (!d) return;
      $$('.app-tab', box).forEach(function (t) { t.classList.toggle('on', t.dataset.app === k); });
      out.innerHTML =
        '<div class="app-panel-h"><b>' + d.title + '</b><span class="tag ' + d.badgeCls + '">' + d.badge + '</span></div>' +
        '<p class="p" style="margin:0;font-size:14px">' + d.desc + '</p>' +
        '<div class="app-3">' +
          '<div><b>الواجهة الأمامية (عرض وتفاعل)</b>' + d.fe + '</div>' +
          '<div><b>الواجهة الخلفية (معالجة وتحكم)</b>' + d.be + '</div>' +
          '<div><b>قاعدة البيانات (تخزين وإدارة)</b>' + d.db + '</div>' +
        '</div>';
    }

    $$('.app-tab', box).forEach(function (t) {
      t.addEventListener('click', function () { render(t.dataset.app); });
    });
    render('video');
  })();

  /* =========================================================
     2) مفتّش هيكلية الطبقات الثلاث — شكل 3.1.1 (الفصل 2)
     ========================================================= */
  (function () {
    var box = $('#archBox');
    if (!box) return;
    var out = $('#archOut');
    var NODES = {
      user: {
        title: 'المستخدم (User) — نقطة البداية والنهاية',
        text: 'المستخدم يتفاعل مع الواجهة الأمامية (يكتب كلمة بحث، يضغط زر، يملأ نموذج) ثم يرى النتيجة النهائية على شاشته. هو لا يتعامل مباشرة مع الخادم أو قاعدة البيانات.',
        talks: 'الواجهة الأمامية فقط',
        place: 'أمام الجهاز / المتصفح'
      },
      fe: {
        title: 'الواجهة الأمامية (Frontend) — العرض والتشغيل',
        text: 'الجزء الذي يراه المستخدم ويتعامل معه في المتصفح: يعرض المحتوى ويستقبل ما يكتبه أو يختاره المستخدم، ثم يرسل الطلب للواجهة الخلفية ويعرض الاستجابة عند عودتها.',
        talks: 'المستخدم والواجهة الخلفية',
        place: 'المتصفح (جهاز المستخدم)'
      },
      be: {
        title: 'الواجهة الخلفية (Backend) — المعالجة والتحكم',
        text: 'الجزء الخفي الذي يعمل على الخادم ولا يراه المستخدم. يستقبل الطلب من الواجهة الأمامية، يطبّق قواعد التطبيق، يستعلم من قاعدة البيانات، ثم يجهّز النتائج ويرد.',
        talks: 'الواجهة الأمامية وقاعدة البيانات',
        place: 'الخادم (Server)'
      },
      db: {
        title: 'قاعدة البيانات (Database) — التخزين والإدارة',
        text: 'طبقة تحفظ البيانات وتوفرها عند الحاجة؛ وقد تشمل قواعد بيانات أو تخزين ملفات وكائنات أو ذاكرة مخبأة أو خدمات بيانات خارجية. تستقبل الاستعلام من الواجهة الخلفية وتعيد البيانات المطلوبة.',
        talks: 'الواجهة الخلفية',
        place: 'طبقة التخزين والبيانات'
      }
    };

    function pick(k) {
      var d = NODES[k];
      if (!d) return;
      $$('.arch-node', box).forEach(function (n) { n.classList.toggle('on', n.dataset.n === k); });
      out.innerHTML =
        '<h5>' + d.title + '</h5>' +
        '<p>' + d.text + '</p>' +
        '<div class="ao-meta"><span><b>المكان:</b> ' + d.place + '</span><span><b>يتواصل مع:</b> ' + d.talks + '</span></div>';
    }

    $$('.arch-node', box).forEach(function (n) {
      n.addEventListener('click', function () { pick(n.dataset.n); });
    });
    pick('fe');
  })();

  /* =========================================================
     3) محاكي تدفق الطبقات الثلاث — شكل 3.1.2 (الفصل 3)
     ========================================================= */
  (function () {
    var box = $('#flowSim');
    if (!box) return;
    var stepsWrap = $('#flowSteps'), note = $('#flowNote');
    var nextBtn = $('#flowNext'), autoBtn = $('#flowAuto'), resetBtn = $('#flowReset');
    var lanes = {
      user: $('#laneUser'),
      fe: $('#laneFe'),
      be: $('#laneBe'),
      db: $('#laneDb')
    };

    var SCENARIOS = {
      search: {
        title: 'البحث عن منتج في متجر إلكتروني',
        steps: [
          { active: 'fe', send: 'user', dir: 'المستخدم ← الأمامية', txt: 'تستقبل الواجهة الأمامية كلمات البحث التي أدخلها المستخدم (مثل «حذاء رياضي»).' },
          { active: 'be', send: 'fe', dir: 'الأمامية ← الخلفية', txt: 'ترسل الواجهة الأمامية كلمات البحث إلى الواجهة الخلفية عبر الشبكة.' },
          { active: 'db', send: 'be', dir: 'الخلفية ← البيانات', txt: 'تطلب الواجهة الخلفية من طبقة البيانات المنتجات التي تطابق عبارة البحث.' },
          { active: 'be', send: 'db', dir: 'البيانات ← الخلفية', txt: 'تعيد طبقة البيانات النتائج المطلوبة (قائمة المنتجات المطابقة) إلى الواجهة الخلفية.' },
          { active: 'fe', send: 'be', dir: 'الخلفية ← الأمامية', txt: 'تجهّز الواجهة الخلفية النتائج وترسلها إلى الواجهة الأمامية.' },
          { active: 'user', send: 'fe', dir: 'الأمامية ← الشاشة', txt: 'تعرض الواجهة الأمامية نتائج البحث منسّقة على شاشة المستخدم.' }
        ]
      },
      post: {
        title: 'نشر صورة على تطبيق تواصل اجتماعي (سؤال الامتحان)',
        steps: [
          { active: 'fe', send: 'user', dir: 'المستخدم ← الأمامية', txt: 'المستخدم يختار الصورة ويكتب التعليق، فتستقبلها الواجهة الأمامية من شاشة النشر.' },
          { active: 'be', send: 'fe', dir: 'الأمامية ← الخلفية', txt: 'ترسل الواجهة الأمامية بيانات الصورة والتعليق إلى الواجهة الخلفية.' },
          { active: 'db', send: 'be', dir: 'الخلفية ← البيانات', txt: 'تتحقق الواجهة الخلفية من الصلاحيات والجمهور المستهدف ثم تطلب حفظ المنشور والصورة في قاعدة البيانات.' },
          { active: 'be', send: 'db', dir: 'البيانات ← الخلفية', txt: 'تحفظ قاعدة البيانات المنشور وتعيد تأكيد الحفظ ورقم المنشور للواجهة الخلفية.' },
          { active: 'fe', send: 'be', dir: 'الخلفية ← الأمامية', txt: 'تجهّز الواجهة الخلفية الرد (وإشعار المتابعين) وترسل التأكيد للواجهة الأمامية.' },
          { active: 'user', send: 'fe', dir: 'الأمامية ← الشاشة', txt: 'تعرض الواجهة الأمامية المنشور الجديد للمستخدم في الخط الزمني.' }
        ]
      },
      clinic: {
        title: 'حجز موعد في تطبيق عيادة',
        steps: [
          { active: 'fe', send: 'user', dir: 'المستخدم ← الأمامية', txt: 'المريض يفتح نموذج الحجز ويختار التاريخ والوقت، فتستقبل الواجهة الأمامية المدخلات.' },
          { active: 'be', send: 'fe', dir: 'الأمامية ← الخلفية', txt: 'ترسل الواجهة الأمامية طلب الحجز إلى الواجهة الخلفية.' },
          { active: 'db', send: 'be', dir: 'الخلفية ← البيانات', txt: 'تستعلم الواجهة الخلفية من قاعدة البيانات للتحقق من أن الموعد ما زال متاحًا ثم تسجّل الحجز.' },
          { active: 'be', send: 'db', dir: 'البيانات ← الخلفية', txt: 'تعيد قاعدة البيانات تأكيد توفر الوقت وحفظ سجل الزيارة.' },
          { active: 'fe', send: 'be', dir: 'الخلفية ← الأمامية', txt: 'تجهّز الواجهة الخلفية رسالة التأكيد وترسلها إلى الواجهة الأمامية.' },
          { active: 'user', send: 'fe', dir: 'الأمامية ← الشاشة', txt: 'تعرض الواجهة الأمامية رقم وتفاصيل الحجز المؤكد على شاشة المريض.' }
        ]
      }
    };

    var curSc = 'search';
    var curStep = 0;
    var timer = null;

    function clearTimer() {
      if (timer) { clearInterval(timer); timer = null; }
      if (autoBtn) autoBtn.textContent = 'تشغيل تلقائي';
    }

    function paint() {
      var sc = SCENARIOS[curSc];
      $$('[data-fsc]', box).forEach(function (b) { b.classList.toggle('on', b.dataset.fsc === curSc); });

      Object.keys(lanes).forEach(function (k) {
        lanes[k].classList.remove('active', 'send');
      });

      var html = '';
      sc.steps.forEach(function (st, idx) {
        var stepNum = idx + 1;
        var cls = 'fstep';
        if (curStep > 0 && stepNum < curStep) cls += ' done';
        if (stepNum === curStep) cls += ' cur';
        html += '<div class="' + cls + '" data-step="' + stepNum + '">' +
          '<span class="fn">' + stepNum + '</span>' +
          '<span>' + st.txt + '</span>' +
          '<span class="dir">' + st.dir + '</span>' +
        '</div>';
      });
      stepsWrap.innerHTML = html;

      $$('.fstep', stepsWrap).forEach(function (el) {
        el.addEventListener('click', function () {
          clearTimer();
          curStep = parseInt(el.dataset.step, 10);
          paint();
        });
      });

      if (curStep === 0) {
        note.innerHTML = '<b>اختر سيناريو</b> واضغط <b>«الخطوة التالية»</b> أو <b>«تشغيل تلقائي»</b> عشان تشوف الطلب وهو بيتنقل من المستخدم للبيانات ويرجع تاني.';
      } else {
        var s = sc.steps[curStep - 1];
        if (lanes[s.active]) lanes[s.active].classList.add('active');
        if (lanes[s.send]) lanes[s.send].classList.add('send');
        note.innerHTML = '<span class="tag t-sun" style="margin-inline-end:6px">خطوة ' + curStep + ' من 6</span> <b>' + s.dir + ':</b> ' + s.txt;
      }
      nextBtn.textContent = curStep >= 6 ? 'إعادة من الأول' : 'الخطوة التالية (' + (curStep + 1) + '/6)';
    }

    $$('[data-fsc]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        clearTimer();
        curSc = b.dataset.fsc;
        curStep = 1;
        paint();
      });
    });

    nextBtn.addEventListener('click', function () {
      clearTimer();
      curStep = curStep >= 6 ? 1 : curStep + 1;
      paint();
    });

    resetBtn.addEventListener('click', function () {
      clearTimer();
      curStep = 0;
      paint();
    });

    autoBtn.addEventListener('click', function () {
      if (timer) { clearTimer(); return; }
      if (curStep >= 6 || curStep === 0) curStep = 1;
      else curStep++;
      paint();
      autoBtn.textContent = 'إيقاف مؤقت';
      timer = setInterval(function () {
        if (curStep >= 6) { clearTimer(); return; }
        curStep++;
        paint();
      }, 1450);
    });

    paint();
  })();

  /* =========================================================
     4) قوائم الاختيار التفاعلية (نفس نمط .pick)
     ========================================================= */
  function bindPick(id, resetId) {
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
  bindPick('#ecomPick31', '#ecomReset31');
  bindPick('#socialPick31', '#socialReset31');
  bindPick('#weatherPick31', '#weatherReset31');
  bindPick('#clinicPick31', '#clinicReset31');

  /* =========================================================
     5) مختبر تشخيص أعطال العيادة (الفصل 5)
     ========================================================= */
  (function () {
    var box = $('#faultLab');
    if (!box) return;
    var out = $('#faultOut');
    var CHECKS = {
      fe: {
        cls: 'note',
        html: '<b>فحص الواجهة الأمامية:</b> صفحة الحجز نفسها فتحت وبتظهر للمريض — إذن الاتصال المبدئي شغّال، لكن ممكن الواجهة الأمامية ما استقبلتش الرد صح أو عندها مشكلة في عرض القائمة أو في إرسال الطلب للخلفية. <b>المعلومة المطلوبة:</b> فحص طلب الشبكة (Network Tab) في المتصفح: هل اتبعت الطلب؟ وهل رجع برمز 200 وبيانات ولا فاضي؟'
      },
      be: {
        cls: 'note blue',
        html: '<b>فحص الواجهة الخلفية:</b> ممكن الخلفية فشلت في تطبيق قواعد التصفية (مثلاً حسب التاريخ أو الطبيب) أو وقع فيها خطأ (500) وهي بتجيب الأوقات أو وهي بتجهّز الاستجابة. <b>المعلومة المطلوبة:</b> سجلات الخادم (Server Logs) ورمز الحالة المرجَع.'
      },
      db: {
        cls: 'note pink',
        html: '<b>فحص قاعدة البيانات:</b> ممكن جدول المواعيد فاضي فعلاً أو الاستعلام ما رجّعش بيانات أو قاعدة البيانات بطيئة/مش متصلة بالخلفية. <b>المعلومة المطلوبة:</b> التأكد من وجود مواعيد متاحة في قاعدة البيانات وأن استعلام الخلفية بيرجع نتائج سليمة.'
      }
    };

    $$('.fault-b', box).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.fault-b', box).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var d = CHECKS[b.dataset.f];
        if (d) out.innerHTML = d.html;
      });
    });
  })();

  /* =========================================================
     6) تصحيح «أكمل الفراغ» (الفصل 7)
     ========================================================= */
  (function () {
    var b = $('#fillCheck31');
    if (!b) return;
    var fb = $('#fillFb31');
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
        'الإجابات: (1) الواجهة الأمامية · (2) الواجهة الخلفية · (3) قاعدة البيانات</div>';
      fb.classList.add('show');
    });
  })();

  /* =========================================================
     7) إعادة ضبط جميع تمارين الصفحة (الفصل 7)
     ========================================================= */
  (function () {
    var resetAll = $('#resetQuiz31');
    if (!resetAll) return;
    resetAll.addEventListener('click', function () {
      $$('.q').forEach(function (q) {
        delete q.dataset.done;
        $$('.opt', q).forEach(function (o, idx) {
          o.classList.remove('ok', 'no');
          var m = $('.m', o);
          if (m && o.dataset.origM) m.textContent = o.dataset.origM;
        });
        var fb = $('.fb', q);
        if (fb) { fb.classList.remove('show'); fb.innerHTML = ''; }
      });
      $$('.fill input').forEach(function (inp) {
        inp.value = '';
        inp.classList.remove('ok', 'no');
      });
      var ffb = $('#fillFb31');
      if (ffb) { ffb.classList.remove('show'); ffb.innerHTML = ''; }
      var er = $('#ecomReset31'); if (er) er.click();
      var sr = $('#socialReset31'); if (sr) sr.click();
      $$('.qa details').forEach(function (d) { d.open = false; });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Save original option markers
    $$('.q .opt .m').forEach(function (m) { m.parentNode.dataset.origM = m.textContent; });
  })();
})();
