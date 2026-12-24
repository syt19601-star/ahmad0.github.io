// نضيف تحديات وأسئلة للعجلة
window.addEventListener("load", () => {
  // 1) نوسع قائمة عناصر العجلة الافتراضية
  let items = JSON.parse(localStorage.getItem("ahmad_wheel_items") || "null");
  if (!items || items.length <= 10) {
    items = [
      "🎤 غني مقطع أغنية",
      "💃 ارقص 15 ثانية",
      "📱 أرسل رسالة غريبة",
      "🤪 اعمل أضحك وجه",
      "👀 انظر بعيون اللي جنبك",
      "🎭 مثّل شخصية مشهورة",
      "📸 التقط سيلفي غريب",
      "🔤 اذكر 5 أسماء بحرف م",
      "🎬 مثّل مشهد من فيلم",
      "💬 قل شي ما قلته لأحد",
      "🏃 اقفز 10 قفزات",
      "✍️ اكتب اسمك باليد اليسرى",
      "🎵 غني أغنية أطفال بصوت جدي",
      "🤫 ابقَ صامتاً دقيقة",
      "👅 قل (خميس خمسة خمش) 5 مرات",
      "🤝 اقفل عينيك ودع صديقك يقودك",
      "📝 اعترف بشيء محرج",
      "🕺 ارقص أغنية شعبية",
      "❓ شو أكثر شي تخاف منه؟",
      "❓ شو أول انطباع عن الشخص اللي جنبك؟",
      "❓ لو خيروك تعيش بدون إنترنت أو بدون موبايل؟",
      "❓ شو أكثر شي يضحكك؟",
      "❓ شو حلمك لو صرت مليونير؟",
      "❓ مين آخر شخص ضحكت معه؟"
    ];
    localStorage.setItem("ahmad_wheel_items", JSON.stringify(items));
    alert("✅ تم تحديث العجلة بتحديات وأسئلة جديدة!");
  }

  // 2) نعدل spinCustomWheel إذا موجودة
  if (typeof window.spinCustomWheel === "function") {
    const orig = window.spinCustomWheel;
    window.spinCustomWheel = function () {
      const disp = document.getElementById("wh-display");
      if (!disp) return orig();
      let arr = JSON.parse(localStorage.getItem("ahmad_wheel_items") || "null") || items;
      let i = 0;
      const iv = setInterval(() => {
        disp.innerText = "🎡 " + arr[Math.floor(Math.random() * arr.length)];
        if (++i >= 25) {
          clearInterval(iv);
          const w = arr[Math.floor(Math.random() * arr.length)];
          disp.innerText = "🎉 " + w;
          disp.style.transform = "scale(1.1)";
          setTimeout(() => disp.style.transform = "scale(1)", 400);
        }
      }, 80);
    };
  }
});
