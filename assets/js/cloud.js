/* =====================================================================
   MR1 Cloud Sync — بوابة الحسابات والمزامنة السحابية مع Supabase
   ===================================================================== */
(function () {
  "use strict";

  var SUPABASE_URL = "https://yugwczhoibeqajxnwrgu.supabase.co";
  var SUPABASE_KEY = "sb_publishable_jZcqiPCZ2oEm1OuTsmgNBg_7aNTHSds";
  var API_BASE = SUPABASE_URL + "/functions/v1/mr1-api";

  var SESSION_KEY = "mr1_cloud_session_v1";
  var LOCAL_PROG_KEY = "mr1_local_progress_v1";
  var LOCAL_QUIZ_KEY = "mr1_local_quizzes_v1";

  var LESSONS_META = [
    { code: "3-1", title: "البنية العامة لتطبيقات الويب", unit: 3, chapters: 8 },
    { code: "3-2", title: "طرق اتصال تطبيقات الويب", unit: 3, chapters: 8 },
    { code: "3-3", title: "أساسيات تقنية الواجهة الأمامية", unit: 3, chapters: 8 },
    { code: "4-1", title: "أنواع الوسائط وخصائصها", unit: 4, chapters: 8 },
    { code: "4-2", title: "تصميم المعلومات وتجربة المستخدم", unit: 4, chapters: 8 },
    { code: "4-3", title: "طرق تقييم المواقع الإلكترونية", unit: 4, chapters: 8 },
    { code: "4-4", title: "عملية التحسين التكراري للمواقع", unit: 4, chapters: 8 }
  ];

  function safeJsonParse(str, fallback) {
    try { return str ? JSON.parse(str) : fallback; } catch (_) { return fallback; }
  }
  function lsGet(key, fallback) {
    try { return safeJsonParse(localStorage.getItem(key), fallback); } catch (_) { return fallback; }
  }
  function lsSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }
  function lsDel(key) {
    try { localStorage.removeItem(key); } catch (_) {}
  }

  function getSession() {
    return lsGet(SESSION_KEY, null);
  }
  function setSession(s) {
    if (s) lsSet(SESSION_KEY, s);
    else lsDel(SESSION_KEY);
    updateAccountNavUI();
  }

  function getBasePrefix() {
    var m = document.querySelector('link[rel="manifest"]');
    return m ? m.getAttribute("href").replace(/manifest\.webmanifest$/, "") : "";
  }

  function authHeaders(token) {
    var h = {
      "apikey": SUPABASE_KEY,
      "Content-Type": "application/json"
    };
    if (token) h["Authorization"] = "Bearer " + token;
    else h["Authorization"] = "Bearer " + SUPABASE_KEY;
    return h;
  }

  async function reqJson(url, opts) {
    var res = await fetch(url, opts);
    var txt = await res.text();
    var data = safeJsonParse(txt, {});
    if (!res.ok) {
      var msg = (data && (data.msg || data.error_description || data.error || data.message)) || ("HTTP " + res.status);
      var err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function ensureValidToken() {
    var s = getSession();
    if (!s || !s.access_token) return null;
    var nowSec = Math.floor(Date.now() / 1000);
    if (s.expires_at && s.expires_at - nowSec > 60) {
      return s.access_token;
    }
    if (!s.refresh_token) return s.access_token;
    try {
      var refreshed = await reqJson(SUPABASE_URL + "/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: authHeaders(null),
        body: JSON.stringify({ refresh_token: s.refresh_token })
      });
      var next = {
        access_token: refreshed.access_token,
        refresh_token: refreshed.refresh_token || s.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + Number(refreshed.expires_in || 3600),
        user: refreshed.user || s.user,
        profile: s.profile || null
      };
      setSession(next);
      return next.access_token;
    } catch (e) {
      if (e.status === 400 || e.status === 401) {
        setSession(null);
      }
      return null;
    }
  }

  async function fetchOwnProfile(token, userId) {
    var rows = await reqJson(
      SUPABASE_URL + "/rest/v1/profiles?id=eq." + encodeURIComponent(userId) + "&select=*",
      { method: "GET", headers: authHeaders(token) }
    );
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }

  async function signUp(payload) {
    var data = await reqJson(SUPABASE_URL + "/auth/v1/signup", {
      method: "POST",
      headers: authHeaders(null),
      body: JSON.stringify({
        email: String(payload.email || "").trim(),
        password: String(payload.password || ""),
        data: {
          full_name: String(payload.fullName || "").trim(),
          student_code: String(payload.studentCode || "").trim(),
          group_name: String(payload.groupName || "الصف الأول").trim()
        }
      })
    });
    if (!data.access_token) {
      // Fall back to password sign-in if session not returned directly
      return await signIn({ email: payload.email, password: payload.password });
    }
    var sess = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 86400),
      user: data.user,
      profile: null
    };
    setSession(sess);
    sess.profile = await fetchOwnProfile(sess.access_token, sess.user.id).catch(function () { return null; });
    setSession(sess);
    await flushLocalToCloud();
    await pullCloudState();
    return sess;
  }

  async function signIn(payload) {
    var data = await reqJson(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: authHeaders(null),
      body: JSON.stringify({
        email: String(payload.email || "").trim(),
        password: String(payload.password || "")
      })
    });
    var sess = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 86400),
      user: data.user,
      profile: null
    };
    setSession(sess);
    sess.profile = await fetchOwnProfile(sess.access_token, sess.user.id).catch(function () { return null; });
    setSession(sess);
    await flushLocalToCloud();
    await pullCloudState();
    // Ping last_seen_at
    fetch(API_BASE + "/sync-ping", { method: "POST", headers: authHeaders(sess.access_token) }).catch(function () {});
    return sess;
  }

  async function signOut() {
    var s = getSession();
    if (s && s.access_token) {
      fetch(SUPABASE_URL + "/auth/v1/logout", {
        method: "POST",
        headers: authHeaders(s.access_token)
      }).catch(function () {});
    }
    setSession(null);
    window.dispatchEvent(new CustomEvent("mr1:auth-changed", { detail: { session: null } }));
  }

  async function refreshProfile() {
    var token = await ensureValidToken();
    var s = getSession();
    if (!token || !s || !s.user) return null;
    var prof = await fetchOwnProfile(token, s.user.id);
    if (prof) {
      s.profile = prof;
      setSession(s);
    }
    return prof;
  }

  async function updateProfile(patch) {
    var token = await ensureValidToken();
    var s = getSession();
    if (!token || !s || !s.user) throw new Error("يجب تسجيل الدخول أولاً");
    var clean = {};
    if (patch.full_name) clean.full_name = String(patch.full_name).trim();
    if (patch.group_name) clean.group_name = String(patch.group_name).trim();
    if (patch.student_code !== undefined) clean.student_code = String(patch.student_code || "").trim() || null;
    clean.last_seen_at = new Date().toISOString();

    var rows = await reqJson(SUPABASE_URL + "/rest/v1/profiles?id=eq." + encodeURIComponent(s.user.id), {
      method: "PATCH",
      headers: Object.assign(authHeaders(token), { "Prefer": "return=representation" }),
      body: JSON.stringify(clean)
    });
    if (Array.isArray(rows) && rows[0]) {
      s.profile = rows[0];
      setSession(s);
      return rows[0];
    }
    return await refreshProfile();
  }

  function getLocalProgress() {
    return lsGet(LOCAL_PROG_KEY, {});
  }
  function getLocalQuizzes() {
    return lsGet(LOCAL_QUIZ_KEY, {});
  }

  async function syncChapterVisit(lessonCode, chapterSlug, chapterTitle) {
    if (!lessonCode || !chapterSlug) return;
    var prog = getLocalProgress();
    var key = lessonCode + "/" + chapterSlug;
    prog[key] = {
      lesson_code: lessonCode,
      chapter_slug: chapterSlug,
      chapter_title: chapterTitle || chapterSlug,
      completed: true,
      updated_at: new Date().toISOString()
    };
    lsSet(LOCAL_PROG_KEY, prog);

    var token = await ensureValidToken();
    var s = getSession();
    if (!token || !s || !s.user) return;
    try {
      await fetch(SUPABASE_URL + "/rest/v1/lesson_progress?on_conflict=user_id,lesson_code,chapter_slug", {
        method: "POST",
        headers: Object.assign(authHeaders(token), { "Prefer": "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify({
          user_id: s.user.id,
          lesson_code: lessonCode,
          chapter_slug: chapterSlug,
          chapter_title: chapterTitle || chapterSlug,
          completed: true,
          updated_at: new Date().toISOString()
        })
      });
      fetch(API_BASE + "/sync-ping", { method: "POST", headers: authHeaders(token) }).catch(function () {});
    } catch (_) {}
  }

  async function syncQuizAttempt(sourceKey, score, totalQuestions, details) {
    if (!sourceKey) return;
    var qz = getLocalQuizzes();
    qz[sourceKey] = {
      source_key: sourceKey,
      score: Number(score || 0),
      total_questions: Number(totalQuestions || 0),
      details: details || {},
      updated_at: new Date().toISOString()
    };
    lsSet(LOCAL_QUIZ_KEY, qz);

    var token = await ensureValidToken();
    var s = getSession();
    if (!token || !s || !s.user) return;
    try {
      await fetch(SUPABASE_URL + "/rest/v1/quiz_attempts?on_conflict=user_id,source_key", {
        method: "POST",
        headers: Object.assign(authHeaders(token), { "Prefer": "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify({
          user_id: s.user.id,
          source_key: sourceKey,
          score: Number(score || 0),
          total_questions: Number(totalQuestions || 0),
          details: details || {},
          updated_at: new Date().toISOString()
        })
      });
      fetch(API_BASE + "/sync-ping", { method: "POST", headers: authHeaders(token) }).catch(function () {});
    } catch (_) {}
  }

  async function flushLocalToCloud() {
    var token = await ensureValidToken();
    var s = getSession();
    if (!token || !s || !s.user) return;
    var prog = getLocalProgress();
    var progRows = Object.keys(prog).map(function (k) {
      var item = prog[k];
      return {
        user_id: s.user.id,
        lesson_code: item.lesson_code,
        chapter_slug: item.chapter_slug,
        chapter_title: item.chapter_title || item.chapter_slug,
        completed: true,
        updated_at: item.updated_at || new Date().toISOString()
      };
    });
    if (progRows.length) {
      await fetch(SUPABASE_URL + "/rest/v1/lesson_progress?on_conflict=user_id,lesson_code,chapter_slug", {
        method: "POST",
        headers: Object.assign(authHeaders(token), { "Prefer": "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify(progRows)
      }).catch(function () {});
    }

    var qz = getLocalQuizzes();
    var qzKeys = Object.keys(qz);
    for (var i = 0; i < qzKeys.length; i++) {
      var qItem = qz[qzKeys[i]];
      await fetch(SUPABASE_URL + "/rest/v1/quiz_attempts?on_conflict=user_id,source_key", {
        method: "POST",
        headers: Object.assign(authHeaders(token), { "Prefer": "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify({
          user_id: s.user.id,
          source_key: qItem.source_key,
          score: Number(qItem.score || 0),
          total_questions: Number(qItem.total_questions || 0),
          details: qItem.details || {},
          updated_at: qItem.updated_at || new Date().toISOString()
        })
      }).catch(function () {});
    }
  }

  async function pullCloudState() {
    var token = await ensureValidToken();
    var s = getSession();
    if (!token || !s || !s.user) return null;
    try {
      var uid = encodeURIComponent(s.user.id);
      var results = await Promise.all([
        reqJson(SUPABASE_URL + "/rest/v1/lesson_progress?user_id=eq." + uid + "&select=*", { method: "GET", headers: authHeaders(token) }),
        reqJson(SUPABASE_URL + "/rest/v1/quiz_attempts?user_id=eq." + uid + "&select=*", { method: "GET", headers: authHeaders(token) })
      ]);
      var prog = getLocalProgress();
      (results[0] || []).forEach(function (r) {
        prog[r.lesson_code + "/" + r.chapter_slug] = r;
      });
      lsSet(LOCAL_PROG_KEY, prog);

      var qz = getLocalQuizzes();
      (results[1] || []).forEach(function (q) {
        var cur = qz[q.source_key];
        if (!cur || new Date(q.updated_at).getTime() >= new Date(cur.updated_at || 0).getTime()) {
          qz[q.source_key] = q;
        }
      });
      lsSet(LOCAL_QUIZ_KEY, qz);
      window.dispatchEvent(new CustomEvent("mr1:cloud-synced", { detail: { progress: prog, quizzes: qz } }));
      return { progress: prog, quizzes: qz };
    } catch (_) {
      return null;
    }
  }

  async function claimTeacher(passcode) {
    var token = await ensureValidToken();
    if (!token) throw new Error("يجب تسجيل الدخول أولاً");
    var data = await reqJson(API_BASE + "/claim-teacher", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({ passcode: passcode || "" })
    });
    if (data && data.profile) {
      var s = getSession();
      if (s) {
        s.profile = data.profile;
        setSession(s);
      }
    }
    return data;
  }

  async function getTeacherSummary() {
    var token = await ensureValidToken();
    if (!token) throw new Error("يجب تسجيل الدخول أولاً");
    return await reqJson(API_BASE + "/teacher-summary", {
      method: "GET",
      headers: authHeaders(token)
    });
  }

  async function teacherAction(payload) {
    var token = await ensureValidToken();
    if (!token) throw new Error("يجب تسجيل الدخول أولاً");
    return await reqJson(API_BASE + "/teacher-action", {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(payload || {})
    });
  }

  function updateAccountNavUI() {
    var btn = document.getElementById("navAccBtn");
    if (!btn) return;
    var s = getSession();
    if (s && s.user) {
      var name = (s.profile && s.profile.full_name) || (s.user.user_metadata && s.user.user_metadata.full_name) || "حسابي";
      var first = String(name).trim().split(/\s+/)[0] || "حسابي";
      var isTeacher = s.profile && s.profile.role === "teacher";
      btn.classList.add("logged");
      btn.innerHTML = '<span class="acc-dot"></span><span>' + first.replace(/</g, "&lt;") + (isTeacher ? " (معلم)" : "") + "</span>";
      btn.setAttribute("href", getBasePrefix() + (isTeacher ? "dashboard.html" : "account.html"));
    } else {
      btn.classList.remove("logged");
      btn.textContent = "حسابي";
      btn.setAttribute("href", getBasePrefix() + "account.html");
    }
  }

  /* ---------- تتبع تلقائي للفصل والتمارين داخل صفحات الدروس ---------- */
  function setupLessonAutoTracking() {
    var match = location.pathname.match(/lesson-(\d-\d)\/(\d{2}-[^/]+\.html)/);
    if (!match) return;
    var lessonCode = match[1];
    var chapterSlug = match[2];
    var h2 = document.querySelector("main h2");
    var chapterTitle = h2 ? h2.textContent.trim() : document.title;

    // Record chapter visit after short reading window (1.8s)
    setTimeout(function () {
      syncChapterVisit(lessonCode, chapterSlug, chapterTitle);
    }, 1800);

    // Also record immediately if user clicks next chapter
    var nx = document.querySelector(".pager .nx");
    if (nx) {
      nx.addEventListener("click", function () {
        syncChapterVisit(lessonCode, chapterSlug, chapterTitle);
      });
    }

    // Track 07-exercises.html interactive answers automatically
    if (chapterSlug.indexOf("07-exercises") === 0) {
      var recordLessonExercises = function () {
        setTimeout(function () {
          var qEls = document.querySelectorAll(".q");
          var total = qEls.length;
          var ok = 0;
          qEls.forEach(function (q) {
            if (q.querySelector(".opt.ok") && !q.querySelector(".opt.no")) ok++;
          });
          var matchSel = document.querySelectorAll(".match-row select");
          if (matchSel.length) {
            total += matchSel.length;
            matchSel.forEach(function (sel) { if (sel.classList.contains("ok")) ok++; });
          }
          var fillInputs = document.querySelectorAll(".fill input");
          if (fillInputs.length) {
            total += fillInputs.length;
            fillInputs.forEach(function (inp) { if (inp.classList.contains("ok")) ok++; });
          }
          var pickItems = document.querySelectorAll("#pickList .pick-it, .pick-it");
          if (pickItems.length) {
            total += pickItems.length;
            pickItems.forEach(function (it) { if (it.classList.contains("ok")) ok++; });
          }
          if (total > 0) {
            syncQuizAttempt("lesson-" + lessonCode, ok, total, { chapter: chapterSlug });
          }
        }, 60);
      };

      document.addEventListener("click", function (e) {
        if (e.target.closest(".opt, .pick-b, .fill-check-btn, #fillCheck, #fillCheck31")) {
          recordLessonExercises();
        }
      });
      document.addEventListener("change", function (e) {
        if (e.target.closest(".match-row select")) {
          recordLessonExercises();
        }
      });
    }
  }

  /* ---------- بوابة الدخول الإجبارية عند أول زيارة ---------- */
  function initEntryAuthGate() {
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) return;
    if (!/^https?:$/.test(location.protocol)) return;
    var page = document.body ? document.body.getAttribute("data-page") : "";
    if (page === "account" || page === "dashboard") return;
    var s = getSession();
    if (s && s.access_token && s.user) return;
    if (document.getElementById("mr1AuthGate")) return;

    var base = getBasePrefix();
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    var gate = document.createElement("div");
    gate.className = "mr1-gate";
    gate.id = "mr1AuthGate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-label", "تسجيل الدخول أو إنشاء حساب");
    gate.innerHTML =
      '<div class="mr1-gate-card">' +
        '<div class="mr1-gate-head">' +
          '<span class="mr1-gate-logo"><img src="' + base + 'assets/img/mr1-logo.png" alt="MR1"></span>' +
          '<div>' +
            '<h2>مرحبًا بك في دروس تطبيقات الويب</h2>' +
            '<p>سجّل دخولك أو أنشئ حسابك لمتابعة الدروس وحفظ تقدّمك السحابي</p>' +
          '</div>' +
        '</div>' +
        '<div class="mr1-gate-tabs">' +
          '<button class="mr1-gtab on" type="button" data-gtab="login">تسجيل الدخول</button>' +
          '<button class="mr1-gtab" type="button" data-gtab="signup">إنشاء حساب</button>' +
          '<button class="mr1-gtab teacher" type="button" data-gtab="teacher">معلم / مشرف</button>' +
        '</div>' +
        '<div class="mr1-gmsg" id="gMsg"></div>' +

        '<form id="gLoginForm">' +
          '<div class="mr1-gf"><label for="gLogEmail">البريد الإلكتروني</label><input id="gLogEmail" type="email" required placeholder="name@example.com"></div>' +
          '<div class="mr1-gf"><label for="gLogPass">كلمة المرور</label><input id="gLogPass" type="password" required minlength="6" placeholder="••••••••"></div>' +
          '<button class="btn btn-sun" type="submit" style="width:100%">دخول إلى المنصة</button>' +
        '</form>' +

        '<form id="gSignupForm" style="display:none">' +
          '<div class="mr1-gf"><label for="gRegName">الاسم الكامل</label><input id="gRegName" type="text" required placeholder="مثال: أحمد محمد علي"></div>' +
          '<div class="mr1-gf2">' +
            '<div class="mr1-gf"><label for="gRegGroup">الصف / المجموعة</label><input id="gRegGroup" type="text" required value="الصف الأول" placeholder="فصل 1/أ"></div>' +
            '<div class="mr1-gf"><label for="gRegCode">كود الطالب (اختياري)</label><input id="gRegCode" type="text" placeholder="مثال: ST-104"></div>' +
          '</div>' +
          '<div class="mr1-gf"><label for="gRegEmail">البريد الإلكتروني</label><input id="gRegEmail" type="email" required placeholder="student@example.com"></div>' +
          '<div class="mr1-gf"><label for="gRegPass">كلمة المرور (6 أحرف فأكثر)</label><input id="gRegPass" type="password" required minlength="6" placeholder="••••••••"></div>' +
          '<button class="btn btn-sun" type="submit" style="width:100%">إنشاء الحساب والدخول</button>' +
        '</form>' +

        '<form id="gTeacherForm" style="display:none">' +
          '<div class="mr1-gf2">' +
            '<div class="mr1-gf"><label for="gTMode">نوع العملية</label><select id="gTMode"><option value="login">لدي حساب حالي</option><option value="signup">إنشاء حساب معلم جديد</option></select></div>' +
            '<div class="mr1-gf" id="gTNameWrap" style="display:none"><label for="gTName">اسم المعلم / المشرف</label><input id="gTName" type="text" placeholder="أ. مهند"></div>' +
          '</div>' +
          '<div class="mr1-gf"><label for="gTEmail">البريد الإلكتروني للمعلم / المشرف</label><input id="gTEmail" type="email" required placeholder="royalmohand44@gmail.com"></div>' +
          '<div class="mr1-gf"><label for="gTPass">كلمة المرور</label><input id="gTPass" type="password" required minlength="6" placeholder="••••••••"></div>' +
          '<div class="mr1-gf"><label for="gTCode">كود تفعيل المعلم (اختياري لبريد المالك)</label><input id="gTCode" type="password" placeholder="يُترك فارغًا لبريد المالك أو أدخل الكود"></div>' +
          '<button class="btn btn-sun" type="submit" style="width:100%">دخول كمعلم / مشرف</button>' +
          '<div class="mr1-gate-note">حساب مطوّر المنصة الرسمي (<b>royalmohand44@gmail.com</b>) يحصل على صلاحية المعلم والمشرف تلقائيًا فور تسجيل الدخول أو إنشاء الحساب.</div>' +
        '</form>' +

        '<div id="gTeacherSuccess" style="display:none;text-align:center;padding:8px 0">' +
          '<p style="font-size:15px;font-weight:700;color:var(--ink);margin-bottom:14px">تم تفعيل صلاحية المعلم والمشرف بنجاح!</p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
            '<a class="btn btn-sun" href="' + base + 'dashboard.html" style="flex:1">فتح لوحة متابعة المعلم</a>' +
            '<button class="btn btn-paper" type="button" id="gContinueSite" style="flex:1">تصفح الموقع كمعلم</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(gate);

    var gMsg = gate.querySelector("#gMsg");
    function showGMsg(type, txt) {
      gMsg.className = "mr1-gmsg show " + type;
      gMsg.textContent = txt;
    }
    function closeGate() {
      document.body.style.overflow = prevOverflow;
      gate.remove();
    }

    var tabs = gate.querySelectorAll("[data-gtab]");
    var forms = {
      login: gate.querySelector("#gLoginForm"),
      signup: gate.querySelector("#gSignupForm"),
      teacher: gate.querySelector("#gTeacherForm")
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        var target = t.getAttribute("data-gtab");
        tabs.forEach(function (x) { x.classList.toggle("on", x === t); });
        Object.keys(forms).forEach(function (k) { forms[k].style.display = k === target ? "block" : "none"; });
        gMsg.className = "mr1-gmsg";
      });
    });

    var tMode = gate.querySelector("#gTMode");
    var tNameWrap = gate.querySelector("#gTNameWrap");
    tMode.addEventListener("change", function () {
      tNameWrap.style.display = tMode.value === "signup" ? "flex" : "none";
    });

    forms.login.addEventListener("submit", async function (e) {
      e.preventDefault();
      try {
        showGMsg("info", "جارٍ التحقق وتسجيل الدخول…");
        var sess = await signIn({
          email: gate.querySelector("#gLogEmail").value,
          password: gate.querySelector("#gLogPass").value
        });
        if (sess && sess.profile && sess.profile.role === "teacher") {
          forms.login.style.display = "none";
          gate.querySelector(".mr1-gate-tabs").style.display = "none";
          gMsg.className = "mr1-gmsg";
          gate.querySelector("#gTeacherSuccess").style.display = "block";
        } else {
          closeGate();
        }
      } catch (err) {
        showGMsg("err", err.message || "بيانات الدخول غير صحيحة");
      }
    });

    forms.signup.addEventListener("submit", async function (e) {
      e.preventDefault();
      try {
        showGMsg("info", "جارٍ إنشاء الحساب السحابي…");
        await signUp({
          fullName: gate.querySelector("#gRegName").value,
          groupName: gate.querySelector("#gRegGroup").value,
          studentCode: gate.querySelector("#gRegCode").value,
          email: gate.querySelector("#gRegEmail").value,
          password: gate.querySelector("#gRegPass").value
        });
        closeGate();
      } catch (err) {
        showGMsg("err", err.message || "تعذر إنشاء الحساب، تأكد من البريد الإلكتروني وكلمة المرور");
      }
    });

    forms.teacher.addEventListener("submit", async function (e) {
      e.preventDefault();
      try {
        showGMsg("info", "جارٍ التحقق وتفعيل صلاحية المعلم / المشرف…");
        var email = gate.querySelector("#gTEmail").value;
        var pass = gate.querySelector("#gTPass").value;
        var mode = tMode.value;
        if (mode === "signup") {
          await signUp({
            fullName: gate.querySelector("#gTName").value || "أ. مهند (المشرف)",
            groupName: "هيئة التدريس",
            email: email,
            password: pass
          });
        } else {
          await signIn({ email: email, password: pass });
        }
        var res = await claimTeacher(gate.querySelector("#gTCode").value || "");
        if (res && res.ok) {
          forms.teacher.style.display = "none";
          gate.querySelector(".mr1-gate-tabs").style.display = "none";
          gMsg.className = "mr1-gmsg";
          gate.querySelector("#gTeacherSuccess").style.display = "block";
        }
      } catch (err) {
        showGMsg("err", err.message || "تعذر تفعيل صلاحية المعلم — تأكد من البريد أو كود المعلم");
      }
    });

    gate.querySelector("#gContinueSite").addEventListener("click", closeGate);
  }

  window.MR1Cloud = {
    LESSONS_META: LESSONS_META,
    getSession: getSession,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    refreshProfile: refreshProfile,
    updateProfile: updateProfile,
    getLocalProgress: getLocalProgress,
    getLocalQuizzes: getLocalQuizzes,
    syncChapterVisit: syncChapterVisit,
    syncQuizAttempt: syncQuizAttempt,
    flushLocalToCloud: flushLocalToCloud,
    pullCloudState: pullCloudState,
    claimTeacher: claimTeacher,
    getTeacherSummary: getTeacherSummary,
    teacherAction: teacherAction
  };

  updateAccountNavUI();
  setupLessonAutoTracking();
  initEntryAuthGate();

  // Pull fresh cloud state silently on page load when logged in
  if (getSession() && getSession().access_token && /^https?:$/.test(location.protocol)) {
    setTimeout(function () {
      refreshProfile().then(function () {
        pullCloudState();
      }).catch(function () {});
    }, 350);
  }
})();
