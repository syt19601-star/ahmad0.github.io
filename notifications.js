/* ============================================
   نظام الإشعارات الذكي لموقع أحمد
   - إشعارات منبثقة أنيقة (Toast)
   - إشعارات متصفح حقيقية (Notification API)
   - طلب إذن المستخدم مرة واحدة
   ============================================ */

(function () {
  // 1) طلب إذن الإشعارات
  window.requestNotifPermission = async function () {
    if (!("Notification" in window)) {
      alert("متصفحك ما بيدعم الإشعارات، استخدم Chrome أو Firefox.");
      return false;
    }
    if (Notification.permission === "granted") {
      window.showToast("✅ الإشعارات مفعلة مسبقاً!", "success");
      return true;
    }
    if (Notification.permission === "denied") {
      alert("⚠️ الإشعارات محظورة من إعدادات المتصفح. روح للإعدادات وفعلها.");
      return false;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      window.showToast("🎉 تم تفعيل الإشعارات بنجاح!", "success");
      // إشعار ترحيبي تجريبي
      window.sendSystemNotif("⚡ موقع أحمد", "أهلاً بك! رح يوصلك إشعار لأي جديد.");
      return true;
    }
    return false;
  };

  // 2) إشعار منبثق أنيق (Toast) داخل الصفحة
  window.showToast = function (msg, type = "info", duration = 4000) {
    const colors = {
      info: "#3b82f6",
      success: "#10b981",
      warning: "#f59e0b",
      error: "#ef4444",
      pink: "#ec4899",
      purple: "#8b5cf6"
    };
    const color = colors[type] || colors.info;

    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.style.cssText = `
        position: fixed;
        top: 70px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 999999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        align-items: center;
        pointer-events: none;
        width: 90%;
        max-width: 400px;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.style.cssText = `
      background: ${color};
      color: #fff;
      padding: 14px 20px;
      border-radius: 14px;
      font-weight: 700;
      font-size: 0.92rem;
      box-shadow: 0 8px 25px rgba(0,0,0,0.4);
      direction: rtl;
      text-align: right;
      width: 100%;
      animation: toastSlide 0.3s ease;
      pointer-events: auto;
      cursor: pointer;
    `;
    toast.innerText = msg;

    // نضيف الأنيميشن
    if (!document.getElementById("toast-style")) {
      const st = document.createElement("style");
      st.id = "toast-style";
      st.innerText = `
        @keyframes toastSlide {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `;
      document.head.appendChild(st);
    }

    toast.onclick = () => toast.remove();
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = "opacity 0.4s";
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 400);
    }, duration);
  };

  // 3) إشعار المتصفح الحقيقي (يظهر فوق الشاشة)
  window.sendSystemNotif = function (title, body, icon = "⚡") {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    try {
      const n = new Notification(title, {
        body: body,
        icon: "https://ahmad0.github.io/icon-512.png",
        badge: "https://ahmad0.github.io/icon-512.png",
        dir: "rtl",
        lang: "ar",
        tag: "ahmad-site-" + Date.now()
      });
      n.onclick = () => {
        window.focus();
        n.close();
      };
      setTimeout(() => n.close(), 8000);
    } catch (e) {
      console.warn("System notif failed:", e);
    }
  };

  // 4) زر تفعيل الإشعارات بالهيدر (يظهر تلقائياً)
  window.addEventListener("load", () => {
    setTimeout(() => {
      const header = document.querySelector("header");
      if (!header) return;
      if (document.getElementById("notif-perm-btn")) return;

      const btn = document.createElement("button");
      btn.id = "notif-perm-btn";
      btn.className = "home-btn";
      btn.style.cssText = "display:inline-block;padding:5px 8px;font-size:0.78rem;border-color:#8b5cf6;color:#a78bfa;";
      
      const updateBtn = () => {
        if (!("Notification" in window)) {
          btn.innerText = "🔕";
          btn.title = "متصفحك ما بيدعم الإشعارات";
          return;
        }
        if (Notification.permission === "granted") {
          btn.innerText = "🔔";
          btn.title = "الإشعارات مفعلة ✅";
          btn.style.borderColor = "#10b981";
          btn.style.color = "#34d399";
        } else if (Notification.permission === "denied") {
          btn.innerText = "🔕";
          btn.title = "الإشعارات محظورة";
          btn.style.borderColor = "#ef4444";
          btn.style.color = "#ef4444";
        } else {
          btn.innerText = "🔔";
          btn.title = "اضغط لتفعيل الإشعارات";
        }
      };
      updateBtn();

      btn.onclick = async () => {
        await window.requestNotifPermission();
        updateBtn();
      };

      header.querySelector("div:last-child").appendChild(btn);
    }, 1500);
  });

  console.log("✅ notifications.js loaded");
})();

/* ===== ربط الإشعارات بأحداث الموقع ===== */
window.addEventListener("load", () => {
  // 1) مراقبة رسائل صارحني الجديدة
  setTimeout(() => {
    if (typeof window.loadMessages === "function") {
      const origLoadMessages = window.loadMessages;
      let lastMsgCount = parseInt(localStorage.getItem("ahmad_last_msg_count") || "0");

      window.loadMessages = async function () {
        await origLoadMessages();
        // بعد التحميل، نحسب عدد الرسائل
        setTimeout(() => {
          const items = document.querySelectorAll("#messages-list .msg-item");
          const currentCount = items.length;
          if (currentCount > lastMsgCount && lastMsgCount > 0) {
            const diff = currentCount - lastMsgCount;
            window.sendSystemNotif(
              "📩 رسالة مجهولة جديدة!",
              "وصلك " + diff + " رسالة جديدة على صارحني"
            );
            window.showToast("📩 وصلك " + diff + " رسالة مجهولة جديدة!", "purple");
          }
          localStorage.setItem("ahmad_last_msg_count", currentCount.toString());
        }, 500);
      };
    }
  }, 3000);
});

// ملاحظة: عند تسجيل الدخول، نخزن العدد الحالي كبداية
window.addEventListener("load", () => {
  setTimeout(() => {
    const items = document.querySelectorAll("#messages-list .msg-item");
    if (items.length > 0 && !localStorage.getItem("ahmad_last_msg_count")) {
      localStorage.setItem("ahmad_last_msg_count", items.length.toString());
    }
  }, 5000);
});

console.log("✅ Notification hooks loaded");

/* ===== إشعار لما توصلك رسالة صارحني جديدة ===== */
window.addEventListener("load", () => {
  setTimeout(() => {
    if (typeof window.loadMessages !== "function") return;
    const orig = window.loadMessages;
    let lastCount = parseInt(localStorage.getItem("ahmad_last_msg_count") || "0");

    window.loadMessages = async function () {
      await orig();
      setTimeout(() => {
        const items = document.querySelectorAll("#messages-list .msg-item");
        const now = items.length;
        if (now > lastCount && lastCount > 0) {
          const diff = now - lastCount;
          if (window.sendSystemNotif) {
            window.sendSystemNotif("📩 رسالة مجهولة جديدة!", "وصلك " + diff + " رسالة على صارحني");
          }
          if (window.showToast) {
            window.showToast("📩 وصلك " + diff + " رسالة مجهولة!", "purple");
          }
        }
        localStorage.setItem("ahmad_last_msg_count", now.toString());
      }, 500);
    };
  }, 3000);
});
