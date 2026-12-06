
(function(){
  "use strict";
  var $ = function(s,c){return (c||document).querySelector(s)};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var sleep = function(ms){return new Promise(function(r){setTimeout(r,ms)})};

  /* ---------- شريط التقدم ---------- */
  var bar = $('#progBar'), toTop = $('#toTop');
  function onScroll(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    if(bar) bar.style.width = (p*100).toFixed(1) + '%';
    if(toTop) toTop.classList.toggle('show', p > 0.08);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  if(toTop) toTop.addEventListener('click', function(){ window.scrollTo({top:0,behavior:'smooth'}) });

  /* ---------- تفعيل روابط الصفحة الحالية ---------- */
  var pageKey = document.body.getAttribute('data-page') || '';
  $$('#nav a').forEach(function(a){
    if(a.getAttribute('data-k') === pageKey) a.classList.add('on');
  });
  var here = (location.pathname.split('/').pop() || 'index.html');
  $$('#tocList a').forEach(function(a){
    var h = (a.getAttribute('href') || '').split('#')[0];
    if(h === here) a.classList.add('on');
  });

  /* ---------- مستكشف الدروس السريع (#lessonsDrawer) ---------- */
  var finderBtn = $('#lessonsFinderBtn');
  if(finderBtn && !$('#lessonsDrawer')){
    var mLink = $('link[rel="manifest"]');
    var base = mLink ? mLink.getAttribute('href').replace(/manifest\.webmanifest$/, '') : '';
    var LESSONS_CATALOG = [
      {
        code:'3-1', unit:3, title:'البنية العامة لتطبيقات الويب',
        desc:'الواجهة الأمامية والخلفية وقاعدة البيانات وتدفق الطلب وتشخيص الأعطال.',
        dir:'lesson-3-1', pdf:'assets/pdf/mr1-lesson-3-1.pdf',
        chapters:[
          ['01-web-app.html','ماهية تطبيق الويب'],
          ['02-three-layers.html','الطبقات الثلاث'],
          ['03-request-flow.html','تدفق الطبقات الثلاث'],
          ['04-familiar-apps.html','تطبيقات الويب المألوفة'],
          ['05-engineer-design.html','فكّر كمهندس'],
          ['06-full-example.html','أمثلة وتطبيق عملي'],
          ['07-exercises.html','تمارين 3-1'],
          ['08-summary.html','الخلاصة والمعجم']
        ]
      },
      {
        code:'3-2', unit:3, title:'طرق اتصال تطبيقات الويب',
        desc:'العميل والخادم، HTTP وHTTPS، GET وPOST، رموز الحالة، وAPI وJSON.',
        dir:'lesson-3-2', pdf:'assets/pdf/mr1-lesson-3-2.pdf',
        chapters:[
          ['01-client-server.html','العميل والخادم'],
          ['02-http-https.html','HTTP و HTTPS'],
          ['03-get-post.html','GET و POST'],
          ['04-status-codes.html','رموز الحالة'],
          ['05-api-json.html','API و JSON'],
          ['06-full-example.html','مثال متكامل'],
          ['07-exercises.html','تمارين 3-2'],
          ['08-summary.html','الخلاصة والمعجم']
        ]
      },
      {
        code:'3-3', unit:3, title:'أساسيات تقنية الواجهة الأمامية',
        desc:'HTML وCSS وJavaScript، الدلالية، الوصول وSEO، التجاوب، وأطر العمل.',
        dir:'lesson-3-3', pdf:'assets/pdf/mr1-lesson-3-3.pdf',
        chapters:[
          ['01-three-roles.html','الأدوار الثلاثة'],
          ['02-semantic-html.html','HTML الدلالية'],
          ['03-accessibility-seo.html','إمكانية الوصول و SEO'],
          ['04-responsive.html','التصميم المتجاوب'],
          ['05-frameworks.html','المكتبات وأطر العمل'],
          ['06-full-example.html','مثال متكامل'],
          ['07-exercises.html','تمارين 3-3'],
          ['08-summary.html','الخلاصة والمعجم']
        ]
      },
      {
        code:'4-1', unit:4, title:'أنواع الوسائط وخصائصها',
        desc:'مقارنة الوسائط الخمس، نقاط القوة والقيود للمواقع، واختيار مزيج الوسائط.',
        dir:'lesson-4-1', pdf:'assets/pdf/mr1-lesson-4-1.pdf',
        chapters:[
          ['01-media-comparison.html','مقارنة أنواع الوسائط'],
          ['02-website-strengths-limits.html','نقاط قوة وقيود الموقع'],
          ['03-choosing-by-purpose.html','الاختيار وفق الغرض والجمهور'],
          ['04-engineer-public-library.html','فكّر كمهندس: مكتبة عامة'],
          ['05-full-example.html','أمثلة وتطبيق عملي'],
          ['06-applied-scenarios.html','سيناريوهات تطبيقية'],
          ['07-exercises.html','تمارين 4-1'],
          ['08-summary.html','الخلاصة والمعجم']
        ]
      },
      {
        code:'4-2', unit:4, title:'تصميم المعلومات وتجربة المستخدم',
        desc:'شخصية المستخدم Persona، المخطط الهيكلي Wireframe، مبادئ CRAP، UCD وإمكانية الوصول.',
        dir:'lesson-4-2', pdf:'assets/pdf/mr1-lesson-4-2.pdf',
        chapters:[
          ['01-persona.html','شخصية المستخدم Persona'],
          ['02-wireframe.html','المخطط الهيكلي Wireframe'],
          ['03-crap-principles.html','مبادئ التصميم CRAP'],
          ['04-ucd-usability-accessibility.html','UCD وإمكانية الوصول'],
          ['05-engineer-clinic.html','فكّر كمهندس: بوابة العيادة'],
          ['06-full-example.html','أمثلة وتطبيق عملي'],
          ['07-exercises.html','تمارين 4-2'],
          ['08-summary.html','الخلاصة والمعجم']
        ]
      },
      {
        code:'4-3', unit:4, title:'طرق تقييم المواقع الإلكترونية',
        desc:'التقييم النوعي والكمي، تحليلات الويب (PV، الارتداد، CVR)، والتقييم الإرشادي.',
        dir:'lesson-4-3', pdf:'assets/pdf/mr1-lesson-4-3.pdf',
        chapters:[
          ['01-qualitative-vs-quantitative.html','التقييم النوعي والكمي'],
          ['02-web-analytics.html','تحليلات الويب'],
          ['03-heuristic-evaluation.html','التقييم الإرشادي'],
          ['04-engineer-bookstore.html','فكّر كمهندس: متجر الكتب'],
          ['05-full-example.html','أمثلة وتطبيق عملي'],
          ['06-applied-scenarios.html','سيناريوهات تطبيقية'],
          ['07-exercises.html','تمارين 4-3'],
          ['08-summary.html','الخلاصة والمعجم']
        ]
      },
      {
        code:'4-4', unit:4, title:'عملية التحسين التكراري للمواقع',
        desc:'دورة PDCA للتحسين المستمر، أنماط التفكير التصميمي غير الخطية، واختبار A/B المنضبط.',
        dir:'lesson-4-4', pdf:'assets/pdf/mr1-lesson-4-4.pdf',
        chapters:[
          ['01-pdca-cycle.html','دورة PDCA'],
          ['02-design-thinking.html','التفكير التصميمي'],
          ['03-ab-testing.html','اختبار A/B المنضبط'],
          ['04-engineer-club-page.html','فكّر كمهندس: صفحة النادي'],
          ['05-full-example.html','أمثلة وتطبيق عملي'],
          ['06-applied-scenarios.html','سيناريوهات تطبيقية'],
          ['07-exercises.html','تمارين 4-4'],
          ['08-summary.html','الخلاصة والمعجم']
        ]
      }
    ];

    var activeDir = (location.pathname.match(/lesson-\d-\d/) || [''])[0];
    var drawer = document.createElement('div');
    drawer.id = 'lessonsDrawer';
    drawer.className = 'lessons-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'مستكشف الدروس السريع');
    drawer.innerHTML =
      '<div class="ld-backdrop" data-ld-close="1"></div>' +
      '<div class="ld-panel">' +
        '<div class="ld-head">' +
          '<div class="ld-title"><h2>دليل الدروس السريع</h2><span class="ld-pill">الوحدة 3 + الوحدة 4</span></div>' +
          '<button class="ld-close" type="button" data-ld-close="1" aria-label="إغلاق">✕</button>' +
        '</div>' +
        '<div class="ld-toolbar">' +
          '<div class="ld-search-wrap">' +
            '<svg class="ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
            '<input class="ld-search" id="lessonSearchInput" type="search" placeholder="ابحث عن درس أو مفهوم (مثل: HTTP، CRAP، PDCA، JSON)…">' +
          '</div>' +
          '<div class="ld-tabs">' +
            '<button class="ld-tab on" type="button" data-ld-unit="all">الكل</button>' +
            '<button class="ld-tab" type="button" data-ld-unit="3">الفصل الثالث</button>' +
            '<button class="ld-tab" type="button" data-ld-unit="4">الفصل الرابع</button>' +
          '</div>' +
        '</div>' +
        '<div id="ldContent"></div>' +
        '<div class="ld-foot">' +
          '<span><b>المراجعة والحساب:</b> اختبر نفسك أو تابع تقدّمك السحابي</span>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<a class="btn btn-paper btn-sm" href="' + base + 'account.html">حسابي وتقدّمي</a>' +
            '<a class="btn btn-sun btn-sm" href="' + base + 'review.html">بنك الأسئلة</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(drawer);

    var ldUnit = 'all';
    var ldSearch = $('#lessonSearchInput', drawer);
    var ldContent = $('#ldContent', drawer);

    function normQ(s){
      return (s||'').toLowerCase().replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
    }

    function renderCard(l){
      var isCur = activeDir === l.dir;
      var prog = (window.MR1Cloud && window.MR1Cloud.getLocalProgress) ? window.MR1Cloud.getLocalProgress() : {};
      var doneCount = l.chapters.filter(function(ch){ return prog[l.code + '/' + ch[0]]; }).length;
      return '<div class="ld-card' + (l.unit===4?' ch4':'') + (isCur?' active':'') + '">' +
        '<div class="ld-card-top">' +
          '<span class="ld-code">الدرس ' + l.code + '</span>' +
          (doneCount ? '<span class="ld-cur">مكتمل ' + doneCount + '/8</span>' : (isCur ? '<span class="ld-cur">الدرس الحالي</span>' : '')) +
        '</div>' +
        '<h3>' + l.title + '</h3>' +
        '<p>' + l.desc + '</p>' +
        '<div class="ld-acts">' +
          '<a class="ld-open" href="' + base + l.dir + '/index.html">افتح الدرس</a>' +
          '<a class="ld-pdf" href="' + base + l.pdf + '" download="MR1-Lesson-' + l.code + '.pdf">تحميل PDF</a>' +
        '</div>' +
      '</div>';
    }

    function renderDrawer(){
      var q = normQ(ldSearch.value);
      var list = LESSONS_CATALOG.filter(function(l){
        if(ldUnit !== 'all' && String(l.unit) !== ldUnit) return false;
        if(!q) return true;
        var hay = normQ(l.code + ' ' + l.title + ' ' + l.desc + ' ' + l.chapters.map(function(c){return c[1]}).join(' '));
        return hay.indexOf(q) > -1;
      });

      var html = '';
      var u3 = list.filter(function(l){return l.unit===3});
      var u4 = list.filter(function(l){return l.unit===4});
      if(u3.length){
        html += '<div class="ld-sec-lbl"><span>الفصل الثالث</span> بنية الويب والاتصال والواجهة الأمامية</div>' +
                '<div class="ld-grid">' + u3.map(renderCard).join('') + '</div>';
      }
      if(u4.length){
        html += '<div class="ld-sec-lbl"><span>الفصل الرابع</span> الوسائط وتجربة المستخدم والتقييم والتحسين</div>' +
                '<div class="ld-grid">' + u4.map(renderCard).join('') + '</div>';
      }

      if(q){
        var chMatches = [];
        LESSONS_CATALOG.forEach(function(l){
          if(ldUnit !== 'all' && String(l.unit) !== ldUnit) return;
          l.chapters.forEach(function(ch){
            if(normQ(l.code + ' ' + l.title + ' ' + ch[1]).indexOf(q) > -1){
              chMatches.push({code:l.code, dir:l.dir, file:ch[0], title:ch[1]});
            }
          });
        });
        if(chMatches.length){
          html += '<div class="ld-chapters"><div class="ld-sec-lbl"><span>فصول مطابقة للبحث</span></div><div class="ld-ch-list">' +
            chMatches.slice(0, 12).map(function(m){
              return '<a class="ld-ch-item" href="' + base + m.dir + '/' + m.file + '"><b>' + m.title + '</b><small>درس ' + m.code + '</small></a>';
            }).join('') + '</div></div>';
        }
      }

      if(!html){
        html = '<div class="note blue">لا توجد نتائج مطابقة للبحث الحالي — جرّب كلمة أخرى مثل <b>HTTP</b> أو <b>CRAP</b> أو <b>PDCA</b>.</div>';
      }
      ldContent.innerHTML = html;
      if(window.MR1Cloud && window.MR1Cloud.enforcePdfProtection){
        window.MR1Cloud.enforcePdfProtection();
      }
    }

    function setDrawer(open){
      drawer.classList.toggle('open', open);
      finderBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if(open){
        renderDrawer();
        setTimeout(function(){ if(ldSearch) ldSearch.focus() }, 30);
      }
    }

    finderBtn.addEventListener('click', function(){
      setDrawer(!drawer.classList.contains('open'));
    });
    drawer.addEventListener('click', function(e){
      if(e.target && e.target.getAttribute('data-ld-close') === '1') setDrawer(false);
    });
    $$('.ld-tab', drawer).forEach(function(t){
      t.addEventListener('click', function(){
        ldUnit = t.getAttribute('data-ld-unit');
        $$('.ld-tab', drawer).forEach(function(x){ x.classList.toggle('on', x === t) });
        renderDrawer();
      });
    });
    ldSearch.addEventListener('input', renderDrawer);
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false);
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){
        e.preventDefault();
        setDrawer(true);
      }
    });
  }

  /* ---------- تنقّل بين الفصول بالأسهم ---------- */
  var pvLink = $('.pager .pv'), nxLink = $('.pager .nx');
  document.addEventListener('keydown', function(e){
    if(e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    if(t && t.tagName && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if(e.key === 'ArrowLeft' && nxLink) location.href = nxLink.getAttribute('href');
    if(e.key === 'ArrowRight' && pvLink) location.href = pvLink.getAttribute('href');
  });

  /* ---------- محاكاة الطلب والاستجابة ---------- */
  var pkt = $('#pkt'), log = $('#simLog'), note = $('#simNote');
  var nc = $('#nodeClient'), ns = $('#nodeServer');
  var busy = false;

  var SC = {
    get: {
      lines: [
        ['r','\u2192 GET /index.html HTTP/1.1'],
        ['','   Host: school.edu'],
        ['','   Accept: text/html'],
        ['g','\u2190 HTTP/1.1 200 OK'],
        ['','   Content-Type: text/html'],
        ['g','   \u2026 12 KB of HTML \u2026']
      ],
      pktReq:'GET /index.html', pktRes:'200 OK',
      note:'<b>طلب قراءة ناجح.</b> الرمز <b>200</b> معناه إن الصفحة موجودة واتقرأت واتررجعت. مفيش أي حاجة اتغيرت على الخادم.'
    },
    post: {
      lines: [
        ['r','\u2192 POST /login HTTP/1.1'],
        ['','   Content-Type: application/json'],
        ['','   {"user":"ali","pass":"••••"}'],
        ['g','\u2190 HTTP/1.1 200 OK'],
        ['','   {"token":"a8f3…","name":"علي"}']
      ],
      pktReq:'POST /login', pktRes:'200 + JSON',
      note:'<b>إرسال بيانات.</b> البيانات مشيت في <b>جسم الطلب</b> مش في الرابط، والاتصال HTTPS فحدش قدر يقرأها. الخادم راجع البيانات ورد بـ 200.'
    },
    nf: {
      lines: [
        ['r','\u2192 GET /old-page HTTP/1.1'],
        ['','   Host: school.edu'],
        ['x','\u2190 HTTP/1.1 404 Not Found'],
        ['','   Content-Type: text/html'],
        ['x','   الصفحة غير موجودة']
      ],
      pktReq:'GET /old-page', pktRes:'404',
      note:'<b>المورد مش موجود.</b> الخادم شغّال ورد عليك، بس المسار ده مش عنده. المشكلة في <b>العنوان</b> — صحّح الرابط أو ارجع للرئيسية.'
    },
    err: {
      lines: [
        ['r','\u2192 POST /api/report HTTP/1.1'],
        ['','   {"term":"2025"}'],
        ['','   … الخادم بيحاول ينفّذ …'],
        ['x','\u2190 HTTP/1.1 500 Internal Server Error'],
        ['x','   خطأ داخلي أثناء المعالجة']
      ],
      pktReq:'POST /api/report', pktRes:'500',
      note:'<b>الطلب وصل سليم، الخادم اللي وقع.</b> الرمز <b>500</b> معناه خطأ داخلي — المستخدم ملهوش ذنب، والسبب التفصيلي محتاج <b>لوج الخادم</b>.'
    }
  };

  function addLine(cls, txt){
    var d = document.createElement('div');
    if(cls) d.className = cls;
    d.textContent = txt;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }

  async function run(key){
    if(busy) return;
    var sc = SC[key]; if(!sc) return;
    busy = true;
    log.innerHTML = '';
    nc.classList.add('active');
    addLine('dim','// المتصفح بيبدأ الطلب…');
    await sleep(320);

    addLine(sc.lines[0][0], sc.lines[0][1]);
    pkt.textContent = sc.pktReq;
    pkt.className = 'pkt req go';
    nc.classList.remove('active');
    await sleep(480);
    if(sc.lines[1]) addLine(sc.lines[1][0], sc.lines[1][1]);
    if(sc.lines[2] && key!=='get') addLine(sc.lines[2][0], sc.lines[2][1]);
    await sleep(620);
    pkt.className = 'pkt req';
    ns.classList.add('active');
    addLine('dim','// الخادم استلم الطلب وبيراجعه…');
    await sleep(520);

    var resIdx = (key==='get') ? 3 : 3;
    addLine(sc.lines[resIdx][0], sc.lines[resIdx][1]);
    pkt.textContent = sc.pktRes;
    pkt.className = 'pkt res back';
    ns.classList.remove('active');
    await sleep(560);
    pkt.className = 'pkt res';
    nc.classList.add('active');
    if(sc.lines[resIdx+1]) addLine(sc.lines[resIdx+1][0], sc.lines[resIdx+1][1]);
    if(sc.lines[resIdx+2]) addLine(sc.lines[resIdx+2][0], sc.lines[resIdx+2][1]);
    await sleep(220);
    nc.classList.remove('active');

    var cls = key==='nf' ? 't-sun' : (key==='err' ? 't-bad' : 't-ok');
    var badge = key==='nf' ? '404' : (key==='err' ? '500' : '200');
    note.innerHTML = '<span class="badge '+cls+'">'+badge+'</span>' + sc.note;
    busy = false;
  }

  $$('[data-sim]').forEach(function(b){
    b.addEventListener('click', function(){ run(b.dataset.sim) });
  });

  /* ---------- HTTP vs HTTPS ---------- */
  var seg = $('#protoSeg'), wireTxt = $('#wireTxt'), spy = $('#spy');
  var spyT = $('#spyT'), spyP = $('#spyP'), spyIc = $('#spyIc');
  var pNote = $('#protoNote'), pNoteT = $('#protoNoteT');

  var plainTxt = 'POST /login HTTP/1.1\nHost: school.edu\n\nusername=ali\npassword=123456';
  function cipher(n){
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    var out = '';
    for(var i=0;i<n;i++){ out += chars[Math.floor(Math.random()*chars.length)]; if(i%44===43) out += '\n' }
    return 'x7f3a9\n' + out;
  }

  function setProto(p){
    $$('#protoSeg button').forEach(function(b){ b.classList.toggle('on', b.dataset.p===p) });
    if(p === 'http'){
      wireTxt.className = 'plain';
      wireTxt.textContent = plainTxt;
      spy.className = 'spy bad';
      spyT.textContent = 'المتجسس شايف كل حاجة';
      spyP.textContent = 'قرأ اسم المستخدم وكلمة المرور كما هي. حتى إنه يقدر يعدّلهم قبل ما يوصلوا للخادم.';
      spyIc.innerHTML = '<svg class="ic" viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>';
      pNoteT.innerHTML = '<b>HTTP:</b> الرسالة نص مكشوف. أي جهاز في نفس الشبكة يقدر يقرأها بـ«سنيفر» بسيط. عشان كده ممنوع تمامًا تبعت كلمة مرور على HTTP.';
    } else {
      wireTxt.className = 'cipher';
      wireTxt.textContent = cipher(190);
      spy.className = 'spy good';
      spyT.textContent = 'المتجسس مش قادر يقرأ';
      spyP.textContent = 'شايف رموز بس. ولو عدّل بايت واحد، الخادم هيكتشف إن الرسالة اتغيّرت ويرفضها (السلامة).';
      spyIc.innerHTML = '<svg class="ic" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
      pNoteT.innerHTML = '<b>HTTPS:</b> نفس الرسالة لكن متشفرة بـ TLS. المتجسس يعرف إنك بتكلم السيرفر ده، لكن <b>مش بيعرف المحتوى</b>، ومش يقدر يعدّله من غير ما يتكشف.';
    }
  }
  if(seg){
    $$('#protoSeg button').forEach(function(b){
      b.addEventListener('click', function(){ setProto(b.dataset.p) });
    });
    setProto('http');
  }

  /* ---------- اختيار GET/POST ---------- */
  $$('#pickList .pick-it').forEach(function(it){
    $$('.pick-b', it).forEach(function(b){
      b.addEventListener('click', function(){
        if(it.classList.contains('ok') || it.classList.contains('no')) return;
        var ok = (b.dataset.v === it.dataset.a);
        it.classList.add(ok ? 'ok' : 'no');
        b.style.background = ok ? 'var(--good)' : 'var(--bad)';
        b.style.color = '#fff';
        b.style.borderColor = ok ? 'var(--good)' : 'var(--bad)';
        if(!ok){
          var right = $('.pick-b[data-v="'+it.dataset.a+'"]', it);
          if(right){ right.style.background='var(--good)'; right.style.color='#fff'; right.style.borderColor='var(--good)' }
        }
      });
    });
  });
  var pr = $('#pickReset');
  if(pr) pr.addEventListener('click', function(){
    $$('#pickList .pick-it').forEach(function(it){
      it.classList.remove('ok','no');
      $$('.pick-b', it).forEach(function(b){ b.style.background=''; b.style.color=''; b.style.borderColor='' });
    });
  });

  /* ---------- رموز الحالة ---------- */
  $$('.code-c').forEach(function(c){
    function t(){ c.classList.toggle('open') }
    c.addEventListener('click', t);
    c.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); t() } });
  });

  /* ---------- JSON ---------- */
  var jsonOut = $('#jsonOut');
  $$('#jsonBox .k').forEach(function(k){
    k.addEventListener('click', function(){
      $$('#jsonBox .k').forEach(function(x){ x.classList.remove('on') });
      $$('#jsonBox .v').forEach(function(x){ x.classList.remove('on') });
      k.classList.add('on');
      var v = k.parentNode.querySelector('.v');
      if(v) v.classList.add('on');
      jsonOut.innerHTML = '<b>المفتاح:</b> <span class="mono">'+k.dataset.k+'</span> · <b>النوع:</b> '+k.dataset.t+
        '<div class="kv"><span>'+k.dataset.k+'</span><span class="arrow">←</span><span>'+k.dataset.v+'</span></div>'+
        '<div style="margin-top:8px">'+k.dataset.d+'</div>';
    });
  });

  /* ---------- الاختبارات ---------- */
  $$('.q').forEach(function(q){
    var opts = $$('.opt', q), fb = $('.fb', q);
    opts.forEach(function(o){
      o.addEventListener('click', function(){
        if(q.dataset.done) return;
        q.dataset.done = '1';
        var ok = o.dataset.ok === '1';
        o.classList.add(ok ? 'ok' : 'no');
        $('.m', o).textContent = ok ? '\u2713' : '\u2715';
        if(!ok){
          opts.forEach(function(x){
            if(x.dataset.ok==='1'){ x.classList.add('ok'); $('.m', x).textContent = '\u2713' }
          });
        }
        fb.innerHTML = '<b>'+(ok?'إجابة صحيحة ✓':'إجابة غير صحيحة ✕')+'</b>'+
          '<div class="why '+(ok?'good':'bad')+'">'+o.dataset.why+'</div>';
        fb.classList.add('show');
      });
    });
  });

  /* ---------- المطابقة ---------- */
  var mSel = $$('.match-row select'), mScore = $('#matchScore');
  function updMatch(){
    var n = 0;
    mSel.forEach(function(s){
      if(!s.value){ s.classList.remove('ok','no'); return }
      var ok = s.value === s.dataset.ok;
      s.classList.toggle('ok', ok); s.classList.toggle('no', !ok);
      if(ok) n++;
    });
    mScore.innerHTML = 'الإجابات الصحيحة: <span class="pill" dir="ltr">'+n+' / '+mSel.length+'</span>';
  }
  mSel.forEach(function(s){ s.addEventListener('change', updMatch) });

  /* ---------- أكمل الفراغ ---------- */
  var fillBtn = $('#fillCheck'), fillFb = $('#fillFb');
  function norm(s){
    return (s||'').trim().toLowerCase()
      .replace(/[\u064B-\u0652]/g,'')
      .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
      .replace(/\s+/g,' ');
  }
  if(fillBtn) fillBtn.addEventListener('click', function(){
    var inputs = $$('.fill input'), n = 0;
    inputs.forEach(function(inp){
      var accepts = inp.dataset.ans.split('|').map(norm);
      var ok = accepts.indexOf(norm(inp.value)) > -1;
      inp.classList.toggle('ok', ok); inp.classList.toggle('no', !ok && inp.value.trim()!=='');
      if(ok) n++;
    });
    fillFb.innerHTML = '<b>نتيجتك: <span dir="ltr">'+n+' / '+inputs.length+'</span></b><div class="why '+(n===inputs.length?'good':'')+'">'+
      'الإجابات: (1) العميل · (2) الخادم · (3) HTTP · (4) HTTPS</div>';
    fillFb.classList.add('show');
  });

  /* ---------- تسجيل Service Worker (PWA) ---------- */
  if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    window.addEventListener('load', function(){
      var m = $('link[rel="manifest"]');
      var swUrl = m ? m.getAttribute('href').replace(/manifest\.webmanifest$/, 'sw.js') : './sw.js';
      navigator.serviceWorker.register(swUrl).then(function(reg){
        if(reg && typeof reg.update === 'function') reg.update().catch(function(){});
      }).catch(function(){});
    });
  }
})();
