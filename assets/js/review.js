/* =====================================================================
   منطق صفحة المراجعة وبنك الأسئلة الشامل
   ===================================================================== */
(function () {
  "use strict";
  var bank = window.MR1_UNIT3_BANK;
  if (!bank) return;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var LETTERS = ['أ', 'ب', 'جـ', 'د'];
  var mcqList = $('#mcqList');
  var essayList = $('#essayList');
  if (!mcqList || !essayList) return;

  var state = {
    lesson: 'all',
    level: 'all',
    eLesson: 'all',
    eLevel: 'all',
    examMode: false,
    revealed: false,
    answers: {} // { qId: chosenIndex }
  };

  function hydrateSavedBank() {
    if (!window.MR1Cloud || !window.MR1Cloud.getLocalQuizzes) return;
    var qz = window.MR1Cloud.getLocalQuizzes();
    var saved = qz && qz['bank-unit3'];
    if (saved && saved.details && saved.details.answers && typeof saved.details.answers === 'object') {
      state.answers = Object.assign({}, saved.details.answers);
      if (saved.details.examMode) {
        state.examMode = Boolean(saved.details.examMode);
        state.revealed = Boolean(saved.details.revealed);
        if ($('#examModeToggle')) $('#examModeToggle').checked = state.examMode;
      }
    }
  }
  hydrateSavedBank();

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  function fmt(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function renderMcqs() {
    var filtered = bank.mcqs.filter(function (q) {
      var okL = state.lesson === 'all' || q.lesson === state.lesson;
      var okV = state.level === 'all' || q.level === state.level;
      return okL && okV;
    });

    $('#mcqCount').textContent = filtered.length + ' سؤال';

    if (!filtered.length) {
      mcqList.innerHTML = '<div class="note blue">لا توجد أسئلة تطابق الفلتر الحالي — اختر «الكل» لعرض جميع الأسئلة.</div>';
      return;
    }

    mcqList.innerHTML = filtered.map(function (q) {
      var picked = state.answers[q.id];
      var isDone = picked !== undefined;
      var showGrade = isDone && (!state.examMode || state.revealed);

      var cardCls = 'qb-card';
      if (showGrade) cardCls += (picked === q.ans ? ' answered-ok' : ' answered-no');

      var optsHtml = q.opts.map(function (opt, idx) {
        var oCls = 'opt';
        if (showGrade) {
          if (idx === q.ans) oCls += ' ok';
          else if (idx === picked) oCls += ' no';
        } else if (isDone && idx === picked) {
          oCls += ' picked';
        }
        return '<button class="' + oCls + '" data-qid="' + q.id + '" data-idx="' + idx + '">' +
          '<span class="m">' + LETTERS[idx] + '</span>' +
          '<span>' + fmt(opt) + '</span>' +
        '</button>';
      }).join('');

      var fbHtml = '';
      if (showGrade) {
        var good = picked === q.ans;
        fbHtml = '<div class="fb show">' +
          '<b>' + (good ? '✓ إجابة صحيحة' : '✕ إجابة خاطئة — الصحيح (' + LETTERS[q.ans] + ')') + '</b>' +
          '<div class="why ' + (good ? 'good' : 'bad') + '">' + fmt(q.why) + '</div>' +
        '</div>';
      }

      return '<article class="' + cardCls + '" id="mcq-' + q.id + '">' +
        '<div class="qb-head">' +
          '<span class="qb-num">س ' + q.id + '</span>' +
          '<span class="les-tag">الدرس ' + esc(q.lesson) + '</span>' +
          '<span class="lvl-tag lvl-' + q.level + '">' + esc(q.levelLabel) + '</span>' +
        '</div>' +
        '<div class="qb-q">' + fmt(q.q) + '</div>' +
        '<div class="opts">' + optsHtml + '</div>' +
        fbHtml +
      '</article>';
    }).join('');

    $$('.opt', mcqList).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qid = parseInt(btn.dataset.qid, 10);
        var idx = parseInt(btn.dataset.idx, 10);
        if (!state.examMode && state.answers[qid] !== undefined) return;
        if (state.examMode && state.revealed) return;
        state.answers[qid] = idx;
        renderMcqs();
        updateDashboard();
      });
    });
  }

  function renderEssays() {
    var filtered = bank.essays.filter(function (q) {
      var okL = state.eLesson === 'all' || q.lesson === state.eLesson;
      var okV = state.eLevel === 'all' || q.level === state.eLevel;
      return okL && okV;
    });

    $('#essayCount').textContent = filtered.length + ' سؤال';

    essayList.innerHTML = filtered.map(function (q) {
      return '<article class="qb-card" id="essay-' + q.id + '">' +
        '<div class="qb-head">' +
          '<span class="qb-num">مقالي ' + q.id + '</span>' +
          '<span class="les-tag">' + (q.lesson === 'شامل' ? 'شامل للوحدة' : 'الدرس ' + esc(q.lesson)) + '</span>' +
          '<span class="lvl-tag lvl-' + q.level + '">' + esc(q.levelLabel) + '</span>' +
          '<span class="mk-tag">' + q.marks + ' درجات</span>' +
        '</div>' +
        '<div class="qb-q">' + fmt(q.q) + '</div>' +
        '<div class="essay-rubric"><b>عناصر الإجابة المطلوبة:</b> ' + fmt(q.rubric) + '</div>' +
        '<details class="essay-det">' +
          '<summary>اعرض نموذج الإجابة الكامل</summary>' +
          '<div class="essay-box">' + fmt(q.answer) + '</div>' +
        '</details>' +
      '</article>';
    }).join('');
  }

  function updateDashboard() {
    var total = bank.mcqs.length;
    var solvedIds = Object.keys(state.answers);
    var solved = solvedIds.length;
    var showGrades = !state.examMode || state.revealed;

    var correct = 0;
    var byLesson = {
      '3-1': { name: '3-1 · البنية العامة', total: 0, solved: 0, ok: 0, bad: 0 },
      '3-2': { name: '3-2 · طرق الاتصال', total: 0, solved: 0, ok: 0, bad: 0 },
      '3-3': { name: '3-3 · الواجهة الأمامية', total: 0, solved: 0, ok: 0, bad: 0 }
    };

    bank.mcqs.forEach(function (q) {
      var b = byLesson[q.lesson];
      b.total++;
      var a = state.answers[q.id];
      if (a !== undefined) {
        b.solved++;
        if (a === q.ans) {
          correct++;
          b.ok++;
        } else {
          b.bad++;
        }
      }
    });

    $('#stSolved').textContent = solved + ' / ' + total;
    if (showGrades) {
      $('#stScore').textContent = correct + ' / ' + (solved || total);
      $('#stPct').textContent = solved ? Math.round((correct / solved) * 100) + '%' : '0%';
    } else {
      $('#stScore').textContent = 'مخفي';
      $('#stPct').textContent = 'وضع امتحان';
    }

    var bdHtml = Object.keys(byLesson).map(function (k) {
      var b = byLesson[k];
      var pct = showGrades && b.solved ? Math.round((b.ok / b.solved) * 100) : Math.round((b.solved / b.total) * 100);
      var sub = showGrades
        ? (b.solved ? 'صحيح ' + b.ok + ' من ' + b.solved : 'لم تحل أسئلة بعد')
        : ('تمت الإجابة على ' + b.solved);
      return '<div class="bd-item">' +
        '<div class="bd-h"><span>' + b.name + '</span><span>' + pct + '%</span></div>' +
        '<div class="bd-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="bd-sub">' + sub + '</div>' +
      '</div>';
    }).join('');
    $('#dashBreakdown').innerHTML = bdHtml;

    var weakEl = $('#weakBox');
    if (!solved) {
      weakEl.className = 'weak-box';
      weakEl.innerHTML = '<b>تحليل الأداء ونقاط الضعف:</b> ابدأ بحل أسئلة الاختيار من متعدد، وسيظهر لك هنا تلقائيًا أي درس أو مستوى يحتاج مراجعة إضافية.';
    } else if (!showGrades) {
      weakEl.className = 'weak-box';
      weakEl.innerHTML = '<b>وضع الامتحان مفعّل:</b> تم تسجيل إجاباتك (' + solved + ' من ' + total + '). عند الانتهاء اضغط <b>«اعتماد وتصحيح الامتحان»</b> بالأسفل أو في لوحة التحكم لعرض النتيجة وتحليل نقاط الضعف.';
    } else {
      var weakLessons = Object.keys(byLesson)
        .filter(function (k) { return byLesson[k].bad > 0; })
        .sort(function (a, b) { return byLesson[b].bad - byLesson[a].bad; });
      if (!weakLessons.length) {
        weakEl.className = 'weak-box good';
        weakEl.innerHTML = '<b>أداء ممتاز!</b> جميع إجاباتك المحلولة حتى الآن صحيحة (' + correct + ' / ' + solved + '). استمر أو جرّب أسئلة <b>تحدّي المهندس</b> والمقالي.';
      } else {
        var links = weakLessons.map(function (k) {
          var b = byLesson[k];
          return '<a href="lesson-' + k + '/index.html" style="font-weight:700;text-decoration:underline">' + b.name + '</a> (' + b.bad + ' أخطاء من ' + b.solved + ')';
        }).join(' · ');
        weakEl.className = 'weak-box';
        weakEl.innerHTML = '<b>ملخص نقاط المراجعة المقترحة:</b> راجع الدروس التالية بناءً على أخطائك: ' + links + '.';
      }
    }

    var examBar = $('#examSubmitBar');
    if (examBar) {
      examBar.classList.toggle('show', state.examMode && !state.revealed);
      $('#examBarInfo').textContent = 'تمت الإجابة على ' + solved + ' من ' + total + ' سؤال';
    }

    if (window.MR1Cloud && window.MR1Cloud.syncQuizAttempt && !state._hydrating) {
      window.MR1Cloud.syncQuizAttempt('bank-unit3', correct, total, {
        solved: solved,
        examMode: state.examMode,
        revealed: state.revealed,
        answers: state.answers,
        byLesson: byLesson
      });
    }
  }

  // ربط أزرار الفلاتر للأسئلة الاختيارية
  $$('[data-mf-lesson]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.lesson = b.dataset.mfLesson;
      $$('[data-mf-lesson]').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderMcqs();
    });
  });
  $$('[data-mf-level]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.level = b.dataset.mfLevel;
      $$('[data-mf-level]').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderMcqs();
    });
  });

  // ربط أزرار الفلاتر للأسئلة المقالية
  $$('[data-ef-lesson]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.eLesson = b.dataset.efLesson;
      $$('[data-ef-lesson]').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderEssays();
    });
  });
  $$('[data-ef-level]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.eLevel = b.dataset.efLevel;
      $$('[data-ef-level]').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderEssays();
    });
  });

  // وضع الامتحان / التدريب
  var examToggle = $('#examModeToggle');
  if (examToggle) {
    examToggle.addEventListener('change', function () {
      state.examMode = examToggle.checked;
      state.revealed = false;
      renderMcqs();
      updateDashboard();
    });
  }

  function revealExam() {
    state.revealed = true;
    renderMcqs();
    updateDashboard();
    $('#dash').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if ($('#gradeExamBtn')) $('#gradeExamBtn').addEventListener('click', revealExam);

  if ($('#resetBankBtn')) {
    $('#resetBankBtn').addEventListener('click', function () {
      state.answers = {};
      state.revealed = false;
      renderMcqs();
      updateDashboard();
    });
  }

  if ($('#toggleEssaysBtn')) {
    var allOpen = false;
    $('#toggleEssaysBtn').addEventListener('click', function () {
      allOpen = !allOpen;
      $$('.essay-det', essayList).forEach(function (d) { d.open = allOpen; });
      $('#toggleEssaysBtn').textContent = allOpen ? 'طي كل الإجابات المقالية' : 'فتح كل الإجابات المقالية';
    });
  }

  if ($('#printBankBtn')) {
    $('#printBankBtn').addEventListener('click', function () { window.print(); });
  }

  window.addEventListener('mr1:cloud-synced', function () {
    state._hydrating = true;
    hydrateSavedBank();
    renderMcqs();
    updateDashboard();
    state._hydrating = false;
  });

  state._hydrating = true;
  renderMcqs();
  renderEssays();
  updateDashboard();
  state._hydrating = false;
})();
