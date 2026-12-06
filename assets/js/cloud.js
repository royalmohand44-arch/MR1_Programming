/* =====================================================================
   MR1 Cloud Sync — بوابة الأكواد المدفوعة وحماية PDF والمزامنة السحابية
   مادة البرمجة والذكاء الاصطناعي — الصف الثاني بكالوريا
   ===================================================================== */
(function () {
  "use strict";

  var SUPABASE_URL = "https://yugwczhoibeqajxnwrgu.supabase.co";
  var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1Z3djemhvaWJlcWFqeG53cmd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTIzMjgsImV4cCI6MjExMTg4ODMyOH0.KVHyiE-0mAo-_nDwDtrNHi6WwNVbL1PhRccqrQqqFNA";

  var SESSION_KEY = "mr1_cloud_session_v1";
  var STU_CRED_KEY = "mr1_stu_cred_v1";
  var DEVICE_KEY = "mr1_device_id_v1";
  var LOCAL_PROG_KEY = "mr1_local_progress_v1";
  var LOCAL_QUIZ_KEY = "mr1_local_quizzes_v1";

  var INSTA_URL = "https://www.instagram.com/iammuhannd?evlk=eTdkejRqMnBmYXc2";
  var VF_NUMBER = "01013409819";
  var ORG_NUMBER = "01228387319";

  var LESSONS_META = [
    { code: "3-1", title: "البنية العامة لتطبيقات الويب", unit: 3, chapters: 8 },
    { code: "3-2", title: "طرق اتصال تطبيقات الويب", unit: 3, chapters: 8 },
    { code: "3-3", title: "أساسيات تقنية الواجهة الأمامية", unit: 3, chapters: 8 },
    { code: "4-1", title: "أنواع الوسائط وخصائصها", unit: 4, chapters: 8 },
    { code: "4-2", title: "تصميم المعلومات وتجربة المستخدم", unit: 4, chapters: 8 },
    { code: "4-3", title: "طرق تقييم المواقع الإلكترونية", unit: 4, chapters: 8 },
    { code: "4-4", title: "عملية التحسين التكراري للمواقع", unit: 4, chapters: 8 }
  ];

  var PLAN_LABELS = {
    trial_15: "تجربة ربع ساعة (15 دقيقة)",
    trial_30: "تجربة نصف ساعة (30 دقيقة)",
    term1_50: "اشتراك الترم الكامل (50 جنيه)",
    term2_100: "عرض الترم الثاني (100 جنيه)",
    teacher: "المشرف الرئيسي للمنصة"
  };

  var pdfVault = typeof WeakMap !== "undefined" ? new WeakMap() : null;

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

  function getDeviceId() {
    try {
      var cur = localStorage.getItem(DEVICE_KEY);
      if (cur && cur.length >= 8) return cur;
      var rnd = "dev_" + Math.random().toString(36).slice(2, 10) + "_" + Date.now().toString(36);
      localStorage.setItem(DEVICE_KEY, rnd);
      return rnd;
    } catch (_) {
      return "web-browser";
    }
  }

  function getSession() {
    return lsGet(SESSION_KEY, null);
  }
  function setSession(s) {
    if (s) lsSet(SESSION_KEY, s);
    else lsDel(SESSION_KEY);
    updateAccountNavUI();
    renderBottomAccountBtn();
    enforcePdfProtection();
  }

  function getBasePrefix() {
    var m = document.querySelector('link[rel="manifest"]');
    return m ? m.getAttribute("href").replace(/manifest\.webmanifest$/, "") : "";
  }

  function isTrialSession() {
    var s = getSession();
    if (!s || !s.access_token) return true;
    if (s.profile && s.profile.role === "teacher") return false;
    var plan = (s.profile && s.profile.plan_type) || (s.code_info && s.code_info.plan_type) || "";
    if (plan === "trial_15" || plan === "trial_30") return true;
    if (s.profile && s.profile.access_expires_at) return true;
    return false;
  }

  function authHeaders(token) {
    return {
      "apikey": SUPABASE_KEY,
      "Authorization": "Bearer " + (token || SUPABASE_KEY),
      "Content-Type": "application/json"
    };
  }

  function sanitizeErrorText(raw) {
    var s = String(raw || "").trim();
    var idx = s.indexOf("MR1_ERR:");
    if (idx > -1) {
      return s.slice(idx + 8).split("\n")[0].trim();
    }
    var low = s.toLowerCase();
    if (!s || low.indexOf("failed to fetch") > -1 || low.indexOf("networkerror") > -1 || low.indexOf("load failed") > -1 || low.indexOf("abort") > -1) {
      return "تعذر الاتصال بالخادم، تأكد من اتصال الإنترنت وحاول مرة أخرى.";
    }
    if (low.indexOf("invalid login credentials") > -1) {
      return "بيانات الدخول غير صحيحة.";
    }
    if (low.indexOf("already registered") > -1 || low.indexOf("already exists") > -1) {
      return "هذا الحساب مسجّل بالفعل.";
    }
    if (low.indexOf("password") > -1 && low.indexOf("6") > -1) {
      return "يجب أن تكون كلمة المرور 6 أحرف على الأقل.";
    }
    if (low.indexOf("jwt") > -1 || low.indexOf("pgrst") > -1 || low.indexOf("postgres") > -1 || low.indexOf("supabase") > -1 || /^http\s*\d+/i.test(s)) {
      return "تعذر إتمام الطلب الآن، حاول مرة أخرى.";
    }
    return s;
  }

  async function reqJson(url, opts) {
    var res;
    try {
      res = await fetch(url, opts);
    } catch (netErr) {
      throw new Error(sanitizeErrorText(netErr && netErr.message ? netErr.message : "Failed to fetch"));
    }
    var txt = await res.text();
    var data = safeJsonParse(txt, {});
    if (!res.ok) {
      var rawMsg = (data && (data.msg || data.error_description || data.message || data.error)) || ("HTTP " + res.status);
      var err = new Error(sanitizeErrorText(rawMsg));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function callRpc(fnName, params, token) {
    return await reqJson(SUPABASE_URL + "/rest/v1/rpc/" + fnName, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(params || {})
    });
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
        profile: s.profile || null,
        code_info: s.code_info || null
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

  function randomCreds() {
    var rnd = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    var pw = "Mr1_" + Math.random().toString(36).slice(2, 12) + "_" + Math.random().toString(36).slice(2, 10);
    return { email: "stu_" + rnd + "@mr1-edu.app", password: pw };
  }

  async function ensureAuthForCode(fullName, groupName) {
    var existingTok = await ensureValidToken();
    var existingSess = getSession();
    if (existingTok && existingSess && existingSess.user) {
      return existingSess;
    }

    var saved = lsGet(STU_CRED_KEY, null);
    if (saved && saved.email && saved.password) {
      try {
        var loginData = await reqJson(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
          method: "POST",
          headers: authHeaders(null),
          body: JSON.stringify({ email: saved.email, password: saved.password })
        });
        if (loginData && loginData.access_token) {
          return {
            access_token: loginData.access_token,
            refresh_token: loginData.refresh_token,
            expires_at: Math.floor(Date.now() / 1000) + Number(loginData.expires_in || 86400),
            user: loginData.user,
            profile: null
          };
        }
      } catch (_) {}
    }

    var creds = randomCreds();
    var regData = await reqJson(SUPABASE_URL + "/auth/v1/signup", {
      method: "POST",
      headers: authHeaders(null),
      body: JSON.stringify({
        email: creds.email,
        password: creds.password,
        data: {
          full_name: String(fullName || "").trim() || "طالب MR1",
          group_name: String(groupName || "").trim() || "تانية بكالوريا"
        }
      })
    });
    lsSet(STU_CRED_KEY, creds);

    if (!regData || !regData.access_token) {
      var tokData = await reqJson(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: authHeaders(null),
        body: JSON.stringify({ email: creds.email, password: creds.password })
      });
      return {
        access_token: tokData.access_token,
        refresh_token: tokData.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + Number(tokData.expires_in || 86400),
        user: tokData.user,
        profile: null
      };
    }

    return {
      access_token: regData.access_token,
      refresh_token: regData.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + Number(regData.expires_in || 86400),
      user: regData.user,
      profile: null
    };
  }

  async function redeemCode(payload) {
    var codeVal = String((payload && payload.code) || "").trim();
    if (!codeVal) throw new Error("أدخل كود الدخول أولاً.");

    var sess = await ensureAuthForCode(payload.fullName, payload.groupName);
    var res = await callRpc("redeem_student_code", {
      p_code: codeVal,
      p_full_name: String(payload.fullName || "").trim(),
      p_group_name: String(payload.groupName || "تانية بكالوريا").trim(),
      p_device_id: getDeviceId()
    }, sess.access_token);

    sess.profile = (res && res.profile) || null;
    sess.code_info = (res && res.code_info) || null;
    setSession(sess);

    await flushLocalToCloud().catch(function () {});
    await pullCloudState().catch(function () {});
    return sess;
  }

  async function upgradeCode(code) {
    var token = await ensureValidToken();
    if (!token) throw new Error("يجب تسجيل الدخول أولاً.");
    var data = await callRpc("upgrade_student_code", {
      p_code: String(code || "").trim(),
      p_device_id: getDeviceId()
    }, token);
    var s = getSession();
    if (s && data && data.profile) {
      s.profile = data.profile;
      s.code_info = data.code_info || {
        code: data.profile.access_code,
        plan_type: data.profile.plan_type,
        expires_at: data.profile.access_expires_at || null
      };
      setSession(s);
    }
    return data;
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
          group_name: String(payload.groupName || "تانية بكالوريا").trim()
        }
      })
    });
    if (!data.access_token) {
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
    await flushLocalToCloud().catch(function () {});
    await pullCloudState().catch(function () {});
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
    await flushLocalToCloud().catch(function () {});
    await pullCloudState().catch(function () {});
    callRpc("sync_my_ping", {}, sess.access_token).catch(function () {});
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
    if (!token || !s || !s.user) throw new Error("يجب تسجيل الدخول أولاً.");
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
      callRpc("sync_my_ping", {}, token).catch(function () {});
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
      callRpc("sync_my_ping", {}, token).catch(function () {});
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
    if (!token) throw new Error("يجب تسجيل الدخول أولاً.");
    var ok = await callRpc("verify_and_claim_teacher", { p_passcode: String(passcode || "") }, token);
    if (!ok) {
      throw new Error("كود المشرف غير صحيح.");
    }
    var prof = await refreshProfile();
    return { ok: true, profile: prof };
  }

  async function getTeacherSummary() {
    var token = await ensureValidToken();
    if (!token) throw new Error("يجب تسجيل الدخول أولاً.");
    return await callRpc("admin_get_dashboard", {}, token);
  }

  async function teacherAction(payload) {
    var token = await ensureValidToken();
    if (!token) throw new Error("يجب تسجيل الدخول أولاً.");
    var act = payload && payload.action;
    if (act === "generate_codes") {
      return await callRpc("admin_generate_codes", {
        p_plan_type: payload.plan_type,
        p_count: Number(payload.count || 1),
        p_note: String(payload.note || "")
      }, token);
    }
    if (act === "code_action") {
      return await callRpc("admin_code_action", {
        p_code_id: payload.code_id,
        p_op: payload.op,
        p_minutes: Number(payload.minutes || 15)
      }, token);
    }
    if (act === "update_student" || act === "reset_student_progress" || act === "delete_student") {
      return await callRpc("admin_student_action", {
        p_action: act,
        p_student_id: payload.student_id,
        p_full_name: payload.full_name || null,
        p_group_name: payload.group_name || null,
        p_student_code: payload.student_code || null,
        p_target: payload.target || "all"
      }, token);
    }
    if (act === "update_passcode") {
      return await callRpc("admin_update_passcode", {
        p_new_passcode: String(payload.new_passcode || "")
      }, token);
    }
    throw new Error("إجراء غير معروف.");
  }

  function updateAccountNavUI() {
    var btn = document.getElementById("navAccBtn");
    var s = getSession();
    var isSupervisor = Boolean(s && s.profile && s.profile.role === "teacher");
    if (typeof document !== "undefined" && document.body) {
      var page = document.body.getAttribute("data-page") || "";
      document.body.classList.toggle("mr1-admin-theme", isSupervisor && (page === "account" || page === "dashboard"));
    }
    if (!btn) return;
    if (isSupervisor) {
      // إخفاء أيقونة حساب المشرف من البار العلوي تمامًا (تظهر في بطاقتها المميزة بالأسفل)
      btn.style.display = "none";
      return;
    }
    btn.style.display = "";
    if (s && s.user) {
      var name = (s.profile && s.profile.full_name) || (s.user.user_metadata && s.user.user_metadata.full_name) || "حسابي";
      var first = String(name).trim().split(/\s+/)[0] || "حسابي";
      btn.classList.add("logged");
      btn.innerHTML = '<span class="acc-dot"></span><span>' + first.replace(/</g, "&lt;") + "</span>";
      btn.setAttribute("href", getBasePrefix() + "account.html");
    } else {
      btn.classList.remove("logged");
      btn.textContent = "حسابي";
      btn.setAttribute("href", getBasePrefix() + "account.html");
    }
  }

  /* ---------- أيقونة "حسابي" السفلية + بطاقة المشرف المميزة بعيدًا عن البار العلوي ---------- */
  function formatCountdown(remSec) {
    var mins = String(Math.floor(remSec / 60)).padStart(2, "0");
    var secs = String(remSec % 60).padStart(2, "0");
    return mins + ":" + secs;
  }

  function renderAdminDock(s, base, page) {
    var oldBtn = document.getElementById("mr1BottomAcc");
    if (oldBtn) oldBtn.remove();

    var dock = document.getElementById("mr1AdminDock");
    if (!dock) {
      dock = document.createElement("div");
      dock.id = "mr1AdminDock";
      dock.className = "mr1-admin-dock";
      dock.setAttribute("aria-label", "حساب المشرف الرئيسي");
      document.body.appendChild(dock);
    }

    var rawName = (s.profile && s.profile.full_name) || "المشرف الرئيسي";
    var first = String(rawName).trim().split(/\s+/)[0] || "المشرف";
    var safeName = first.replace(/</g, "&lt;");
    var crownSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2zm0-2l2-9 4.5 4L12 5l2.5 6L19 7l2 9H3z"/></svg>';

    var primaryHref = page === "dashboard" ? (base + "index.html") : (base + "dashboard.html");
    var primaryLabel = page === "dashboard" ? "تصفح المنهج" : "لوحة الأكواد";
    var secHref = page === "account" ? (base + "dashboard.html") : (base + "account.html");
    var secLabel = page === "account" ? "لوحة المشرف" : "حسابي";

    dock.innerHTML =
      '<div class="ad-crown">' + crownSvg + '</div>' +
      '<div class="ad-info">' +
        '<span class="ad-title">المشرف · ' + safeName + '</span>' +
        '<span class="ad-sub"><span class="ad-dot"></span><span>الإدارة العليا والأكواد</span></span>' +
      '</div>' +
      '<div class="ad-acts">' +
        '<a class="ad-btn gold" href="' + primaryHref + '">' + primaryLabel + '</a>' +
        '<a class="ad-btn ghost" href="' + secHref + '">' + secLabel + '</a>' +
      '</div>';
  }

  function renderBottomAccountBtn() {
    if (typeof document === "undefined" || !document.body) return;
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) return;
    var page = document.body.getAttribute("data-page") || "";
    var base = getBasePrefix();
    var s = getSession();
    var isSup = Boolean(s && s.profile && s.profile.role === "teacher");

    if (isSup) {
      renderAdminDock(s, base, page);
      return;
    }

    var oldAdmin = document.getElementById("mr1AdminDock");
    if (oldAdmin) oldAdmin.remove();

    var existing = document.getElementById("mr1BottomAcc");
    if (page === "account") {
      if (existing) existing.remove();
      return;
    }

    var btn = existing;
    if (!btn) {
      btn = document.createElement("a");
      btn.id = "mr1BottomAcc";
      btn.className = "mr1-bottom-acc";
      btn.setAttribute("aria-label", "حسابي — عرض الاشتراك والوقت المتبقي");
      document.body.appendChild(btn);
    }

    btn.setAttribute("href", base + "account.html");

    var iconSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
    var expMs = getSessionExpiryMs();

    btn.classList.remove("logged", "trial", "urgent", "paid");
    if (!s || !s.user) {
      btn.innerHTML = '<span class="ba-ico">' + iconSvg + '</span><span class="ba-txt"><span class="ba-title">حسابي</span><span class="ba-meta">دخول بالكود</span></span>';
      return;
    }

    btn.classList.add("logged");
    var rawName = (s.profile && s.profile.full_name) || "حسابي";
    var first = String(rawName).trim().split(/\s+/)[0] || "حسابي";
    var safeName = first.replace(/</g, "&lt;");

    if (expMs) {
      var remSec = Math.max(0, Math.floor((expMs - Date.now()) / 1000));
      btn.classList.add("trial");
      if (remSec <= 180) btn.classList.add("urgent");
      btn.innerHTML = '<span class="ba-ico">' + iconSvg + '</span><span class="ba-txt"><span class="ba-title">حسابي · ' + safeName + '</span><span class="ba-meta">⏳ متبقي ' + formatCountdown(remSec) + '</span></span>';
    } else {
      btn.classList.add("paid");
      var plan = (s.profile && s.profile.plan_type) || "";
      var metaLbl = plan === "term2_100" ? "الترم الثاني ✓" : "اشتراك مفعل ✓";
      btn.innerHTML = '<span class="ba-ico">' + iconSvg + '</span><span class="ba-txt"><span class="ba-title">حسابي · ' + safeName + '</span><span class="ba-meta">' + metaLbl + '</span></span>';
    }
  }

  /* ---------- حماية ملفات PDF والطباعة في أكواد التجربة ---------- */
  function showPdfUpgradeModal() {
    var existing = document.getElementById("mr1PdfLockModal");
    if (existing) {
      existing.classList.add("open");
      return;
    }
    var base = getBasePrefix();
    var wrap = document.createElement("div");
    wrap.id = "mr1PdfLockModal";
    wrap.className = "mr1-gate";
    wrap.style.zIndex = "1050";
    wrap.innerHTML =
      '<div class="mr1-gate-shell" style="max-width:560px;padding:22px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">' +
          '<h3 style="margin:0;font-size:1.35rem;color:var(--ink)">تحميل ملفات PDF متاح للمشتركين فقط</h3>' +
          '<button type="button" id="closePdfLock" class="ld-close" aria-label="إغلاق">✕</button>' +
        '</div>' +
        '<p style="font-size:13.5px;color:var(--ink-2);line-height:1.7;margin:0 0 12px">أنت حاليًا على <b>كود تجربة مؤقت</b>. لفتح تنزيل وطباعة الـ <b>9 ملفات PDF</b> لمادة <b>البرمجة والذكاء الاصطناعي (تانية بكالوريا)</b>، اشترك في الباقة الكاملة بـ <b>50 جنيه فقط</b> (أو احجز الترم الثاني بـ <b>100 جنيه</b> عرض محدود):</p>' +
        '<div class="mr1-wallets">' +
          '<div class="mr1-wallet vf">' +
            '<div class="mr1-wallet-id"><img class="mr1-wallet-logo" src="' + base + 'assets/img/logo-vodafone-cash.png" alt="فودافون كاش"><div><b>فودافون كاش</b><span class="num">' + VF_NUMBER + '</span></div></div>' +
            '<button class="mr1-copy-btn" type="button" data-copy="' + VF_NUMBER + '">نسخ</button>' +
          '</div>' +
          '<div class="mr1-wallet org">' +
            '<div class="mr1-wallet-id"><img class="mr1-wallet-logo" src="' + base + 'assets/img/logo-orange-cash.png" alt="أورنج كاش"><div><b>أورنج كاش</b><span class="num">' + ORG_NUMBER + '</span></div></div>' +
            '<button class="mr1-copy-btn" type="button" data-copy="' + ORG_NUMBER + '">نسخ</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
          '<a class="btn btn-sun btn-sm" href="' + INSTA_URL + '" target="_blank" rel="noopener noreferrer" style="flex:1">أرسل الإيصال على إنستجرام @iammuhannd</a>' +
          '<a class="btn btn-paper btn-sm" href="' + base + 'account.html" style="flex:1">معي كود اشتراك — ترقية الآن</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function (e) {
      if (e.target === wrap || e.target.closest("#closePdfLock")) {
        wrap.remove();
        return;
      }
      var cp = e.target.closest("[data-copy]");
      if (cp) copyText(cp.getAttribute("data-copy"), cp);
    });
  }

  var printPatched = false;
  var origPrint = typeof window !== "undefined" && window.print ? window.print : null;

  function enforcePdfProtection() {
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) return;
    if (!/^https?:$/.test(location.protocol)) return;

    var trial = isTrialSession();
    var links = document.querySelectorAll('a[href$=".pdf"], a[href*=".pdf?"], a.ld-pdf, a.pdf-dl, a.pdf-card, a[data-mr1-pdf="1"]');

    links.forEach(function (a) {
      var curHref = a.getAttribute("href");
      if (curHref && curHref.indexOf(".pdf") > -1) {
        a.setAttribute("data-mr1-pdf", "1");
        if (pdfVault) {
          pdfVault.set(a, {
            href: curHref,
            download: a.getAttribute("download") || ""
          });
        }
      }
      if (a.getAttribute("data-mr1-pdf") !== "1") return;

      if (trial) {
        a.setAttribute("href", "#pdf-locked");
        a.removeAttribute("download");
        a.classList.add("mr1-pdf-locked");
        if (!a.querySelector(".mr1-pdf-lock-tag")) {
          var badge = document.createElement("span");
          badge.className = "mr1-pdf-lock-tag";
          badge.textContent = "🔒 للمشتركين";
          a.appendChild(badge);
        }
      } else {
        a.classList.remove("mr1-pdf-locked");
        var tag = a.querySelector(".mr1-pdf-lock-tag");
        if (tag) tag.remove();
        var saved = pdfVault ? pdfVault.get(a) : null;
        if (saved && saved.href) {
          a.setAttribute("href", saved.href);
          if (saved.download) a.setAttribute("download", saved.download);
        }
      }
    });

    if (!printPatched && origPrint) {
      printPatched = true;
      window.print = function () {
        if (isTrialSession()) {
          showPdfUpgradeModal();
          return;
        }
        return origPrint.apply(window, arguments);
      };
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("click", function (e) {
      var lockedLink = e.target.closest(".mr1-pdf-locked, #printBankBtn");
      if (lockedLink && isTrialSession()) {
        e.preventDefault();
        e.stopPropagation();
        showPdfUpgradeModal();
      }
    }, true);

    document.addEventListener("keydown", function (e) {
      if (!isTrialSession()) return;
      if ((e.ctrlKey || e.metaKey) && (e.key === "p" || e.key === "P" || e.key === "s" || e.key === "S")) {
        e.preventDefault();
        showPdfUpgradeModal();
      }
    }, true);
  }

  /* ---------- عداد التجربة الحي في الشريط العلوي + التحقق المستمر من السيرفر ---------- */
  var trialTimerInterval = null;
  function getSessionExpiryMs() {
    var s = getSession();
    if (!s) return null;
    if (s.profile && s.profile.role === "teacher") return null;
    var expStr = (s.profile && s.profile.access_expires_at) || (s.code_info && s.code_info.expires_at);
    return expStr ? new Date(expStr).getTime() : null;
  }

  function renderTrialTimerPill() {
    renderBottomAccountBtn();
    var topIn = document.querySelector(".top-in");
    if (!topIn) return;
    var pill = document.getElementById("mr1TrialPill");
    var expMs = getSessionExpiryMs();
    if (!expMs) {
      if (pill) pill.remove();
      return;
    }
    var remSec = Math.max(0, Math.floor((expMs - Date.now()) / 1000));
    if (remSec <= 0) {
      handleExpiredSession("انتهت مدة الكود التجريبي! اشترك الآن بـ 50 جنيه عبر فودافون أو أورنج كاش واستلم كودك الدائم.");
      return;
    }
    if (!pill) {
      pill = document.createElement("a");
      pill.id = "mr1TrialPill";
      pill.className = "mr1-trial-pill";
      pill.href = getBasePrefix() + "account.html";
      pill.title = "الوقت المتبقي من التجربة — اضغط للترقية";
      var nav = document.getElementById("nav");
      if (nav && nav.parentNode === topIn) topIn.insertBefore(pill, nav.nextSibling);
      else topIn.appendChild(pill);
    }
    pill.textContent = "⏳ " + formatCountdown(remSec);
    pill.classList.toggle("urgent", remSec <= 180);
  }

  function handleExpiredSession(reason) {
    if (trialTimerInterval) {
      clearInterval(trialTimerInterval);
      trialTimerInterval = null;
    }
    setSession(null);
    var pill = document.getElementById("mr1TrialPill");
    if (pill) pill.remove();
    initEntryAuthGate(reason);
  }

  function startSessionWatch() {
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) return;
    if (!/^https?:$/.test(location.protocol)) return;
    var s = getSession();
    if (!s || !s.access_token) return;

    renderTrialTimerPill();
    enforcePdfProtection();
    if (!trialTimerInterval) {
      trialTimerInterval = setInterval(renderTrialTimerPill, 1000);
    }

    var checkServer = function () {
      var cur = getSession();
      if (!cur || !cur.access_token) return;
      ensureValidToken().then(function (tok) {
        if (!tok) return null;
        return callRpc("get_my_session_status", {}, tok);
      }).then(function (st) {
        if (!st) return;
        if (st.valid === false && (st.revoked || st.expired)) {
          handleExpiredSession(st.revoked ? "تم إيقاف الكود من الإدارة." : "انتهت مدة الكود التجريبي! اشترك الآن بـ 50 جنيه للفتح الكامل.");
        } else if (st.profile) {
          var ss = getSession();
          if (ss) {
            ss.profile = st.profile;
            setSession(ss);
            renderTrialTimerPill();
          }
        }
      }).catch(function () {});
    };

    setTimeout(checkServer, 700);
    setInterval(checkServer, 45000);
  }

  /* ---------- بوابة الدخول الإجبارية التسويقية + الدخول بالكود ---------- */
  function copyText(txt, btn) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt);
      }
    } catch (_) {}
    if (btn) {
      var orig = btn.textContent;
      btn.textContent = "تم النسخ ✓";
      setTimeout(function () { btn.textContent = orig; }, 1600);
    }
  }

  function initEntryAuthGate(forcedErrMsg) {
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent || "")) return;
    if (!/^https?:$/.test(location.protocol)) return;
    var page = document.body ? document.body.getAttribute("data-page") : "";
    if (!forcedErrMsg && (page === "account" || page === "dashboard")) return;
    var s = getSession();
    if (!forcedErrMsg && s && s.access_token && s.user) return;
    if (document.getElementById("mr1AuthGate")) return;

    var base = getBasePrefix();
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    var gate = document.createElement("div");
    gate.className = "mr1-gate";
    gate.id = "mr1AuthGate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-label", "بوابة الدخول والاشتراك بالكود");
    gate.innerHTML =
      '<div class="mr1-gate-shell">' +
        '<div class="mr1-gate-top">' +
          '<div class="mr1-gate-pitch">' +
            '<div>' +
              '<div class="mr1-gate-head">' +
                '<span class="mr1-gate-logo"><img src="' + base + 'assets/img/mr1-logo.png" alt="MR1"></span>' +
                '<div>' +
                  '<h2>منصة MR1 · البرمجة والذكاء الاصطناعي</h2>' +
                  '<p>الصف الثاني بكالوريا — افهم المنهج من الجذور بالأدوات الحية بدون حفظ</p>' +
                '</div>' +
              '</div>' +
              '<img class="mr1-pitch-img" src="' + base + 'assets/img/illus-portal-hero.jpg" alt="منصة دروس البرمجة والذكاء الاصطناعي" style="margin-top:14px">' +
            '</div>' +
            '<ul class="mr1-pitch-perks">' +
              '<li><b>7 دروس كاملة:</b> الفصل الثالث والرابع بالكامل</li>' +
              '<li><b>56 فصل + 40 أداة:</b> محاكاة وتطبيق تفاعلي</li>' +
              '<li><b>بنك 70 سؤال:</b> تصحيح فوري وتحليل نقاط الضعف</li>' +
              '<li><b>9 ملفات PDF:</b> ملخصات وبنك الأسئلة (للمشتركين)</li>' +
            '</ul>' +
          '</div>' +

          '<div class="mr1-gate-login">' +
            '<h3>تسجيل الدخول بالكود</h3>' +
            '<p class="sub">حسابات المنصة مخصّصة للطلاب عبر <b>كود التفعيل</b> (ويُفتح حساب المشرف الرئيسي تلقائيًا عند إدخال كود المشرف). لو أول مرة تستخدم الكود، اكتب اسمك وصفك.</p>' +
            '<div class="mr1-gmsg' + (forcedErrMsg ? " show err" : "") + '" id="gMsg">' + (forcedErrMsg ? forcedErrMsg.replace(/</g, "&lt;") : "") + '</div>' +
            '<form id="gCodeForm">' +
              '<div class="mr1-gf">' +
                '<label for="gAccessCode">كود الدخول</label>' +
                '<input id="gAccessCode" class="mr1-code-inp" type="text" required autocomplete="off" placeholder="MR1-XXXX-XXXXXX">' +
              '</div>' +
              '<div class="mr1-gf2">' +
                '<div class="mr1-gf"><label for="gStName">اسم الطالب (عند أول تفعيل)</label><input id="gStName" type="text" placeholder="مثال: أحمد محمد"></div>' +
                '<div class="mr1-gf"><label for="gStGroup">الصف / المجموعة</label><input id="gStGroup" type="text" value="تانية بكالوريا" placeholder="تانية بكالوريا - أ"></div>' +
              '</div>' +
              '<button class="btn btn-sun btn-lg" type="submit" style="width:100%">دخول وتفعيل المنصة</button>' +
            '</form>' +
            '<div id="gTeacherSuccess" style="display:none;text-align:center;padding:12px 0">' +
              '<p style="font-size:15px;font-weight:700;color:var(--ink);margin-bottom:12px">أهلاً بك أيها المشرف الرئيسي — تم فتح جميع الصلاحيات!</p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<a class="btn btn-sun" href="' + base + 'dashboard.html" style="flex:1">فتح لوحة المشرف والأكواد</a>' +
                '<button class="btn btn-paper" type="button" id="gContinueSite" style="flex:1">تصفح المنهج</button>' +
              '</div>' +
            '</div>' +
            '<div style="margin-top:12px;padding-top:10px;border-top:1.5px dashed var(--line);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12.5px;color:var(--ink-2)">' +
              '<span>ليس لديك كود؟ اطلبه من الباقات بالأسفل ↓</span>' +
              '<a href="' + base + 'dashboard.html" style="font-weight:700;color:var(--ink)">دخول المشرف بالإيميل</a>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="mr1-biz-sec">' +
          '<div class="mr1-biz-title">' +
            '<h3>باقات الاشتراك — الصف الثاني بكالوريا</h3>' +
            '<span style="font-size:12.5px;font-weight:700;color:var(--ink-2)">اختر الباقة المناسبة واحصل على كود التفعيل فورًا</span>' +
          '</div>' +

          '<div class="mr1-plans">' +
            '<div class="mr1-plan">' +
              '<img class="mr1-plan-img" src="' + base + 'assets/img/illus-trial-timer.jpg" alt="كود تجربة 15 أو 30 دقيقة">' +
              '<span class="mr1-plan-tag">تجربة مجانية</span>' +
              '<div class="mr1-plan-price">15 أو 30 <small>دقيقة</small></div>' +
              '<p>جرّب الشرح والأدوات التفاعلية قبل الاشتراك! (تحميل ملفات PDF مغلق في التجربة). اطلب <b>كود تجربة</b> عبر إنستجرام.</p>' +
              '<a class="btn btn-paper btn-sm" href="' + INSTA_URL + '" target="_blank" rel="noopener noreferrer" style="margin-top:auto">اطلب كود تجربة على إنستجرام</a>' +
            '</div>' +

            '<div class="mr1-plan pop">' +
              '<img class="mr1-plan-img" src="' + base + 'assets/img/illus-vip-unlock.jpg" alt="اشتراك المحتوى الكامل">' +
              '<span class="mr1-plan-tag">الأكثر طلبًا · المحتوى الكامل</span>' +
              '<div class="mr1-plan-price">50 <small>جنيه فقط</small></div>' +
              '<p>فتح <b>المحتوى بالكامل</b>: كل الدروس السبعة، الـ 40 أداة تفاعلية، بنك الـ 70 سؤال بالحلول، وتنزيل <b>جميع ملفات PDF</b>.</p>' +
              '<button class="btn btn-sun btn-sm" type="button" data-copymsg="السلام عليكم، أريد الاشتراك في باقة المحتوى الكامل (50 جنيه - البرمجة والذكاء الاصطناعي تانية بكالوريا). هذا إيصال التحويل:" style="margin-top:auto">نسخ رسالة طلب الاشتراك (50ج)</button>' +
            '</div>' +

            '<div class="mr1-plan promo">' +
              '<img class="mr1-plan-img" src="' + base + 'assets/img/illus-vip-unlock.jpg" alt="عرض الترم الثاني لفترة محدودة">' +
              '<span class="mr1-plan-tag">عرض لفترة محدودة</span>' +
              '<div class="mr1-plan-price">100 <small>جنيه · الترم الثاني</small></div>' +
              '<p>احجز باقة <b>الترم الثاني</b> الآن بسعر العرض قبل انتهائه، شاملة كافة الدروس الجديدة والتحديثات وبنوك الأسئلة وPDF.</p>' +
              '<button class="btn btn-ink btn-sm" type="button" data-copymsg="السلام عليكم، أريد حجز عرض الترم الثاني (100 جنيه - لفترة محدودة - تانية بكالوريا). هذا إيصال التحويل:" style="margin-top:auto">نسخ رسالة حجز العرض (100ج)</button>' +
            '</div>' +
          '</div>' +

          '<div class="mr1-pay-box">' +
            '<img class="mr1-pay-img" src="' + base + 'assets/img/illus-wallets-pay.jpg" alt="طرق الدفع فودافون كاش وأورنج كاش">' +
            '<div>' +
              '<b style="font-size:15px;color:var(--ink)">طرق الدفع الإلكتروني المباشر (تحويل فوري)</b>' +
              '<p style="font-size:12.5px;color:var(--ink-2);margin:4px 0 0">حوّل قيمة الباقة على أحد الرقمين، ثم صوّر الإيصال وأرسله على إنستجرام لتستلم كودك فورًا:</p>' +
              '<div class="mr1-wallets">' +
                '<div class="mr1-wallet vf">' +
                  '<div class="mr1-wallet-id">' +
                    '<img class="mr1-wallet-logo" src="' + base + 'assets/img/logo-vodafone-cash.png" alt="شعار فودافون كاش">' +
                    '<div><b>فودافون كاش</b><span class="num">' + VF_NUMBER + '</span></div>' +
                  '</div>' +
                  '<button class="mr1-copy-btn" type="button" data-copy="' + VF_NUMBER + '">نسخ الرقم</button>' +
                '</div>' +
                '<div class="mr1-wallet org">' +
                  '<div class="mr1-wallet-id">' +
                    '<img class="mr1-wallet-logo" src="' + base + 'assets/img/logo-orange-cash.png" alt="شعار أورنج كاش">' +
                    '<div><b>أورنج كاش</b><span class="num">' + ORG_NUMBER + '</span></div>' +
                  '</div>' +
                  '<button class="mr1-copy-btn" type="button" data-copy="' + ORG_NUMBER + '">نسخ الرقم</button>' +
                '</div>' +
              '</div>' +
              '<div class="mr1-ig-cta">' +
                '<span style="font-size:12px;color:var(--ink-2)"><b>لطلب كود تجربة أو إرسال إيصال الدفع:</b> تواصل مباشرة عبر إنستجرام <b>@iammuhannd</b></span>' +
                '<a class="btn btn-sun btn-sm" href="' + INSTA_URL + '" target="_blank" rel="noopener noreferrer">تواصل الآن على إنستجرام ↗</a>' +
              '</div>' +
            '</div>' +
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
      startSessionWatch();
    }

    gate.addEventListener("click", function (e) {
      var cpBtn = e.target.closest("[data-copy]");
      if (cpBtn) {
        copyText(cpBtn.getAttribute("data-copy"), cpBtn);
        return;
      }
      var msgBtn = e.target.closest("[data-copymsg]");
      if (msgBtn) {
        copyText(msgBtn.getAttribute("data-copymsg"), msgBtn);
        showGMsg("info", "تم نسخ رسالة الطلب! حوّل المبلغ على فودافون كاش (" + VF_NUMBER + ") أو أورنج كاش (" + ORG_NUMBER + ") ثم أرسلها على إنستجرام @iammuhannd.");
      }
    });

    gate.querySelector("#gCodeForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      try {
        showGMsg("info", "جارٍ التحقق من كود الدخول…");
        var sess = await redeemCode({
          code: gate.querySelector("#gAccessCode").value,
          fullName: gate.querySelector("#gStName").value,
          groupName: gate.querySelector("#gStGroup").value
        });
        if (sess && sess.profile && sess.profile.role === "teacher") {
          gate.querySelector("#gCodeForm").style.display = "none";
          gMsg.className = "mr1-gmsg";
          gate.querySelector("#gTeacherSuccess").style.display = "block";
        } else {
          closeGate();
        }
      } catch (err) {
        showGMsg("err", err.message || "كود الدخول غير صالح");
      }
    });

    gate.querySelector("#gContinueSite").addEventListener("click", closeGate);
  }

  /* ---------- تتبع تلقائي للفصل والتمارين داخل صفحات الدروس ---------- */
  function setupLessonAutoTracking() {
    var match = location.pathname.match(/lesson-(\d-\d)\/(\d{2}-[^/]+\.html)/);
    if (!match) return;
    var lessonCode = match[1];
    var chapterSlug = match[2];
    var h2 = document.querySelector("main h2");
    var chapterTitle = h2 ? h2.textContent.trim() : document.title;

    setTimeout(function () {
      syncChapterVisit(lessonCode, chapterSlug, chapterTitle);
    }, 1800);

    var nx = document.querySelector(".pager .nx");
    if (nx) {
      nx.addEventListener("click", function () {
        syncChapterVisit(lessonCode, chapterSlug, chapterTitle);
      });
    }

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

  window.MR1Cloud = {
    LESSONS_META: LESSONS_META,
    PLAN_LABELS: PLAN_LABELS,
    INSTA_URL: INSTA_URL,
    VF_NUMBER: VF_NUMBER,
    ORG_NUMBER: ORG_NUMBER,
    getSession: getSession,
    isTrialSession: isTrialSession,
    enforcePdfProtection: enforcePdfProtection,
    redeemCode: redeemCode,
    upgradeCode: upgradeCode,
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
  renderBottomAccountBtn();
  setupLessonAutoTracking();
  enforcePdfProtection();
  initEntryAuthGate();
  startSessionWatch();

  if (getSession() && getSession().access_token && /^https?:$/.test(location.protocol)) {
    setTimeout(function () {
      refreshProfile().then(function () {
        pullCloudState();
        enforcePdfProtection();
        renderBottomAccountBtn();
      }).catch(function () {});
    }, 350);
  }
})();
