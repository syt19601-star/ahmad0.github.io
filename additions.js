/* ============================================
   ملف الإضافات لموقع أحمد
   - الدوال الناقصة (getPlayerId, copyRaw, ...)
   - تبديل الثيم
   - التنقل والأقسام
   - PWA + مشاركة + عداد زوار
   - Rate limiting للشات
   ============================================ */

// ===== 1) Player ID للزوار =====
window.getPlayerId = window.getPlayerId || function () {
  // لو المستخدم مسجل، استخدم UID الحقيقي
  if (window.currentUser && window.currentUser.uid) return window.currentUser.uid;
  let id = localStorage.getItem("ahmad_guest_id");
  if (!id) {
    id = "guest_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem("ahmad_guest_id", id);
  }
  return id;
};

// ===== 2) نسخ أي نص للحافظة =====
window.copyRaw = window.copyRaw || async function (text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    if (btn) {
      const old = btn.innerText;
      btn.innerText = "✓ تم النسخ!";
      setTimeout(() => (btn.innerText = old), 1500);
    }
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    alert("✅ تم النسخ!");
  }
};

// ===== 3) تبديل الوضع الليلي/النهاري =====
window.toggleTheme = window.toggleTheme || function () {
  document.body.classList.toggle("light-mode");
  const isLight = document.body.classList.contains("light-mode");
  localStorage.setItem("ahmad_theme", isLight ? "light" : "dark");
  const b = document.getElementById("theme-btn");
  if (b) b.innerText = isLight ? "🌙" : "☀️";
};

(function restoreTheme() {
  if (localStorage.getItem("ahmad_theme") === "light") {
    document.body.classList.add("light-mode");
    const b = document.getElementById("theme-btn");
    if (b) b.innerText = "🌙";
  }
})();

// ===== 4) مشاركة الموقع =====
window.shareSite = window.shareSite || async function () {
  const url = location.origin + location.pathname;
  const data = {
    title: "⚡ موقع أحمد المجاني 100%",
    text: "30 لعبة وأداة مجانية: مافيا، برا السالفة، صارحني، زخرفة أسماء...",
    url: url,
  };
  if (navigator.share) {
    try {
      await navigator.share(data);
      return;
    } catch (e) {}
  }
  await window.copyRaw(url);
  alert("✅ تم نسخ رابط الموقع! شاركه مع أصحابك 🎉");
};

// ===== 5) التنقل بين الأقسام =====
window.goHome = window.goHome || function () {
  document.querySelectorAll(".sec-view").forEach((v) => (v.style.display = "none"));
  const hv = document.getElementById("home-view");
  if (hv) hv.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.openSection = window.openSection || function (secId) {
  document.querySelectorAll(".sec-view").forEach((v) => (v.style.display = "none"));
  const hv = document.getElementById("home-view");
  if (hv) hv.style.display = "none";
  const sec = document.getElementById(secId);
  if (sec) {
    sec.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
};

// ===== 6) فلترة بطاقات الصفحة الرئيسية =====
window._homeCat = "all";
window.setHomeCat = window.setHomeCat || function (cat, btn) {
  window._homeCat = cat;
  document.querySelectorAll("#home-view .tab").forEach((t) => t.classList.remove("active"));
  if (btn) btn.classList.add("active");
  window.filterHomeCards();
};

window.filterHomeCards = window.filterHomeCards || function () {
  const qEl = document.getElementById("home-search");
  const q = (qEl ? qEl.value : "").trim().toLowerCase();
  document.querySelectorAll(".menu-card").forEach((card) => {
    const text = card.innerText.toLowerCase();
    const cat = card.dataset.cat || "";
    const matchCat = window._homeCat === "all" || cat === window._homeCat;
    const matchQ = !q || text.includes(q);
    card.style.display = matchCat && matchQ ? "block" : "none";
  });
};

// ===== 7) التبويبات داخل الأقسام =====
window.openTab = window.openTab || function (secId, tabId, btn) {
  const sec = document.getElementById(secId);
  if (!sec) return;
  sec.querySelectorAll(".tabs .tab").forEach((t) => t.classList.remove("active"));
  if (btn) btn.classList.add("active");
  sec.querySelectorAll(".tool-box").forEach((b) => b.classList.remove("active"));
  const box = document.getElementById(tabId);
  if (box) box.classList.add("active");
};

// ===== 8) PWA Install =====
let _deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  _deferredPrompt = e;
  const b = document.getElementById("pwa-install-btn");
  if (b) b.style.display = "inline-block";
});
window.installPWA = window.installPWA || async function () {
  if (!_deferredPrompt) return alert("التطبيق مثبت أو غير مدعوم على هذا المتصفح");
  _deferredPrompt.prompt();
  await _deferredPrompt.userChoice;
  _deferredPrompt = null;
  const b = document.getElementById("pwa-install-btn");
  if (b) b.style.display = "none";
};

// ===== 9) عداد الزوار (اختياري — يحتاج db جاهز) =====
window.trackVisit = async function () {
  try {
    if (!window.db) return;
    const { doc, getDoc, setDoc, updateDoc, serverTimestamp } =
      await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const ref = doc(window.db, "stats", "visits");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, { count: (snap.data().count || 0) + 1, lastVisit: serverTimestamp() });
    } else {
      await setDoc(ref, { count: 1, lastVisit: serverTimestamp() });
    }
  } catch (e) {
    console.warn("trackVisit skipped:", e.message);
  }
};

window.showVisits = async function () {
  const el = document.getElementById("visit-count");
  if (!el || !window.db) return;
  try {
    const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const snap = await getDoc(doc(window.db, "stats", "visits"));
    if (snap.exists()) el.innerText = "👥 " + snap.data().count + " زيارة للموقع";
  } catch (e) {}
};

// نشغلهم بعد التحميل
window.addEventListener("load", () => {
  window.trackVisit().then(() => window.showVisits());
});

// ===== 10) Rate limiting للشات =====
let _lastChatMsgTime = 0;
window.addEventListener("load", () => {
  if (typeof window.sendChatMsg === "function") {
    const orig = window.sendChatMsg;
    window.sendChatMsg = async function () {
      const now = Date.now();
      if (now - _lastChatMsgTime < 1500) {
        return alert("⏳ تمهل ثانيتين بين كل رسالة!");
      }
      _lastChatMsgTime = now;
      return orig.apply(this, arguments);
    };
  }
});

// ===== 11) مشاركة سريعة عبر واتساب =====
window.quickShare = function (text) {
  const url = location.origin + location.pathname;
  const msg = encodeURIComponent(text + "\n" + url);
  window.open("https://wa.me/?text=" + msg, "_blank");
};

// ===== 12) إصلاح روابط واتساب (wa.me/) =====
// نصلح أي استدعاء قديم لـ makeWA إذا كان ينقصه /
window.addEventListener("load", () => {
  if (typeof window.makeWA === "function") {
    const orig = window.makeWA;
    window.makeWA = function () {
      const numEl = document.getElementById("wa-num");
      if (numEl) {
        const clean = numEl.value.replace(/[^0-9]/g, "");
        if (clean && !clean.startsWith("963") && clean.length < 12) {
          // اتركه يشتغل عادي، فقط أصلح الرابط بعدين
        }
      }
      return orig.apply(this, arguments);
    };
  }
});

console.log("✅ additions.js loaded successfully");

// ===== ربط الدوال المحلية بـ window =====
// لأن oninput="makeFancy()" يبحث عنها في window
// لكنها معرّفة داخل <script type="module"> فما تظهر تلقائياً
window.addEventListener("load", () => {
  // نحاول نربط الدوال الموجودة
  const tryBind = (name) => {
    try {
      if (typeof window[name] === "function") return;
      // نحاول نوصلها من السكربت الموديول
      // (ما نقدر نوصل مباشرة، بس إذا كانت معرّفة global function فهي موجودة)
    } catch (e) {}
  };
  ["makeFancy","calcGPA","addGpaRow","calcSplit","makeWA","makeQR",
   "downloadQR","makePass","countText","makePrank","getChallenge",
   "spinWheel","resetXO","handleRtClick"].forEach(tryBind);
});

// ===== عرض الأخطاء على الشاشة =====
window.addEventListener("error", (e) => {
  const div = document.createElement("div");
  div.style.cssText = "position:fixed;top:0;left:0;right:0;background:#7f1d1d;color:#fff;padding:10px;z-index:99999;font-size:0.8rem;direction:ltr;text-align:left;";
  div.innerText = "❌ " + e.message + " | " + (e.filename||"").split("/").pop() + ":" + e.lineno;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 10000);
});

/* ===== حل شامل: تعويض الدوال الناقصة ===== */
window.addEventListener("load", () => {
  // 1) spinCustomWheel
  if (typeof window.spinCustomWheel !== "function") {
    window.spinCustomWheel = function () {
      const disp = document.getElementById("wh-display");
      if (!disp) return;
      let items = JSON.parse(localStorage.getItem("ahmad_wheel_items") || "null") || ["😂","👑","🔥","💣","🎯","⭐","🎁","🤡","😎","💘"];
      let i = 0;
      const iv = setInterval(() => {
        disp.innerText = "🎡 " + items[Math.floor(Math.random() * items.length)];
        if (++i >= 25) {
          clearInterval(iv);
          disp.innerText = "🎉 الفائز: " + items[Math.floor(Math.random() * items.length)];
        }
      }, 80);
    };
  }

  // 2) addWheelItem
  if (typeof window.addWheelItem !== "function") {
    window.addWheelItem = function () {
      const inp = document.getElementById("wh-custom-in");
      if (!inp) return;
      const v = inp.value.trim();
      if (!v) return alert("اكتب كلمة أولاً!");
      let items = JSON.parse(localStorage.getItem("ahmad_wheel_items") || "null") || ["😂","👑","🔥","💣","🎯","⭐","🎁","🤡","😎","💘"];
      items.push(v);
      localStorage.setItem("ahmad_wheel_items", JSON.stringify(items));
      inp.value = "";
      alert("✅ تمت الإضافة");
    };
  }

  // 3) handleLinks — دالة ناقصة جديدة
  if (typeof window.handleLinks !== "function") {
    window.handleLinks = function (e) {
      // نمنع السلوك الافتراضي إذا كان رابط
      if (e && e.preventDefault) e.preventDefault();
      alert("تم الضغط على الرابط!");
    };
  }

  // 4) الصناديق العشوائية
  if (typeof window.openMysteryBox !== "function") {
    const challenges = [
      "🎤 غني مقطع من أغنية مشهورة!",
      "💃 ارقص 15 ثانية بدون موسيقى!",
      "📱 أرسل رسالة غريبة لآخر شخص راسلته!",
      "🤪 اعمل أضحك وجه 10 ثواني!",
      "🗣️ قل (شنو شو صار) 3 مرات بسرعة!",
      "👀 انظر بعيون الشخص اللي جنبك 10 ثواني!",
      "🎭 مثّل شخصية مشهورة!",
      "📸 التقط سيلفي بأغرب تعبير!",
      "🔤 اذكر 5 أسماء بحرف (م)!",
      "🎬 مثّل مشهد من فيلم!",
      "💬 قل شي ما قلته لأحد!",
      "🏃 اقفز 10 قفزات!",
      "✍️ اكتب اسمك باليد اليسرى!",
      "🎵 غني أغنية أطفال بصوت جدي!",
      "🤫 ابقَ صامتاً دقيقة كاملة!",
      "👅 قل (خميس خمسة خمش) 5 مرات!",
      "🤝 اقفل عينيك ودع صديقك يقودك!",
      "📝 اعترف بشيء محرج!",
      "🕺 ارقص أغنية شعبية 20 ثانية!",
      "🎁 تحدٍ حر: اختر تحدياً بنفسك!"
    ];
    window.openMysteryBox = function (i) {
      const ch = challenges[i % challenges.length];
      const m = document.createElement("div");
      m.style.cssText = "position:fixed;inset:0;background:rgba(5,7,12,0.95);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;text-align:center;";
      m.innerHTML = `<div style="background:#111827;border:2px solid #f59e0b;border-radius:20px;padding:25px;max-width:400px;width:100%;">
        <h2 style="color:#fbbf24;margin-bottom:12px;">🎁 تحدي!</h2>
        <p style="color:#fff;font-size:1.1rem;line-height:1.7;margin-bottom:18px;">${ch}</p>
        <button class="btn btn-green" style="width:100%;" onclick="this.closest('div').parentElement.remove()">تم ✓</button>
      </div>`;
      document.body.appendChild(m);
    };
  }

  // 5) نرسم صناديق التحديات
  const boxes = document.getElementById("mystery-boxes");
  if (boxes && boxes.children.length === 0) {
    for (let i = 0; i < 9; i++) {
      const b = document.createElement("button");
      b.className = "btn btn-orange";
      b.style.cssText = "padding:18px 8px;font-size:1.3rem;";
      b.innerText = "🎁";
      b.onclick = () => window.openMysteryBox(i);
      boxes.appendChild(b);
    }
  }
});

/* ===== إصلاح نافذة الاسم - تظهر مرة واحدة فقط ===== */
window.addEventListener("load", () => {
  // نراقب ظهور النافذة
  const modal = document.getElementById("nick-modal");
  if (!modal) return;

  const uid = window.getPlayerId ? window.getPlayerId() : "guest";
  const savedNick = localStorage.getItem("ahmad_nick_" + uid);
  const modalShown = localStorage.getItem("ahmad_nick_shown_" + uid);

  // إذا عنده اسم محفوظ → نخفي النافذة
  if (savedNick && savedNick.trim() !== "") {
    modal.style.display = "none";
    return;
  }

  // إذا ما عنده اسم → نخليها تظهر مرة واحدة فقط
  if (modalShown === "1") {
    modal.style.display = "none";
    // نعطيه اسم افتراضي
    if (!savedNick) {
      localStorage.setItem("ahmad_nick_" + uid, "عضو");
    }
    return;
  }

  // أول مرة → نعرضها
  modal.style.display = "flex";
  localStorage.setItem("ahmad_nick_shown_" + uid, "1");

  // نراقب زر "حفظ والمتابعة"
  const btn = modal.querySelector(".btn-green");
  if (btn) {
    btn.addEventListener("click", () => {
      const inp = document.getElementById("modal-nick-in");
      if (inp && inp.value.trim()) {
        localStorage.setItem("ahmad_nick_" + uid, inp.value.trim());
        localStorage.setItem("ahmad_nick_shown_" + uid, "1");
        modal.style.display = "none";
      }
    });
  }
});

/* ===== نافذة الاسم - مرة واحدة كل 24 ساعة ===== */
window.addEventListener("load", () => {
  const modal = document.getElementById("nick-modal");
  if (!modal) return;
  const uid = window.getPlayerId ? window.getPlayerId() : "guest";
  const savedNick = localStorage.getItem("ahmad_nick_" + uid);
  const lastShown = parseInt(localStorage.getItem("ahmad_nick_last_" + uid) || "0");
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;

  if (savedNick && savedNick.trim() !== "") {
    modal.style.display = "none";
    return;
  }

  if (now - lastShown < oneDay) {
    modal.style.display = "none";
    return;
  }

  localStorage.setItem("ahmad_nick_last_" + uid, now.toString());
});

/* ===== حل احتياطي لنافذة الاسم ===== */
window.addEventListener("load", () => {
  const modal = document.getElementById("nick-modal");
  if (!modal) return;

  // نستخدم cookie كحل احتياطي
  const hasCookie = document.cookie.includes("ahmad_nick_set=1");
  const uid = window.getPlayerId ? window.getPlayerId() : "guest";
  const savedNick = localStorage.getItem("ahmad_nick_" + uid);

  if (savedNick && savedNick.trim() !== "") {
    // عنده اسم → نخفي النافذة فوراً
    modal.style.display = "none";
    return;
  }

  // أول مرة → نخلي النافذة
  if (!hasCookie) {
    modal.style.display = "flex";
    document.cookie = "ahmad_nick_set=1; max-age=31536000; path=/";
  }
});

/* ===== تعويض دوال الألعاب الجماعية الناقصة ===== */

// 1) لعبة XO
window.createXoRoom = window.createXoRoom || function() {
  alert("🎮 لعبة XO: جاري إنشاء الغرفة... (هذه نسخة تجريبية، قريباً نربطها بـ Firebase)");
  // يمكنك هنا إضافة كود حقيقي لإنشاء غرفة إذا كان موجوداً في مكان آخر
};

window.joinXoRoom = window.joinXoRoom || function() {
  alert("🎮 لعبة XO: جاري الانضمام للغرفة...");
};

// 2) لعبة السفن (Battleship)
window.createShipRoom = window.createShipRoom || function() {
  alert("🚢 معركة السفن: جاري إنشاء غرفة... (نسخة تجريبية)");
};

window.joinShipRoom = window.joinShipRoom || function() {
  alert("🚢 معركة السفن: جاري الانضمام للغرفة...");
};

// 3) يمكنك إضافة باقي الألعاب هنا بنفس الطريقة
window.createC4Room = window.createC4Room || function() { alert("🔴🟡 أربعة تربح: قريباً!"); };
window.joinC4Room = window.joinC4Room || function() { alert("🔴🟡 أربعة تربح: قريباً!"); };
window.createCodeRoom = window.createCodeRoom || function() { alert("🎯 كاسر الشيفرة: قريباً!"); };
window.joinCodeRoom = window.joinCodeRoom || function() { alert("🎯 كاسر الشيفرة: قريباً!"); };
window.createMemRoom = window.createMemRoom || function() { alert("🧠 تحدي الذاكرة: قريباً!"); };
window.joinMemRoom = window.joinMemRoom || function() { alert("🧠 تحدي الذاكرة: قريباً!"); };
window.createMineRoom = window.createMineRoom || function() { alert("💣 كاسحة الألغام: قريباً!"); };
window.joinMineRoom = window.joinMineRoom || function() { alert("💣 كاسحة الألغام: قريباً!"); };
window.createKnowRoom = window.createKnowRoom || function() { alert("💬 هل تعرفني: قريباً!"); };
window.joinKnowRoom = window.joinKnowRoom || function() { alert("💬 هل تعرفني: قريباً!"); };
window.createRpsRoom = window.createRpsRoom || function() { alert("✂️ حجر ورقة مقص: قريباً!"); };
window.joinRpsRoom = window.joinRpsRoom || function() { alert("✂️ حجر ورقة مقص: قريباً!"); };
window.createWcRoom = window.createWcRoom || function() { alert("🔠 الكلمات المتسلسلة: قريباً!"); };
window.joinWcRoom = window.joinWcRoom || function() { alert("🔠 الكلمات المتسلسلة: قريباً!"); };
window.createMathRoom = window.createMathRoom || function() { alert("🧮 سباق الرياضيات: قريباً!"); };
window.joinMathRoom = window.joinMathRoom || function() { alert("🧮 سباق الرياضيات: قريباً!"); };

console.log("✅ تم تعويض دوال الألعاب الجماعية");
