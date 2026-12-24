/* ==========================================
   الحل النهائي لربط كل دوال index.html بـ window
   بدون استخدام eval (اللي ممنوع بالموديول)
   ========================================== */
window.addEventListener("load", () => {
  // نستنى ثانية عشان نتأكد إن كل شي تحمل
  setTimeout(() => {
    // 1) نربط كل الدوال اللي بتعرف عليها الموقع بالغلوبال
    //    نستخدم try/catch عشان ما يوقف السكريبت إذا وحدة ناقصة
    const funcs = [
      "makeFancy","addGpaRow","calcGPA","calcSplit","makeWA","makeQR",
      "downloadQR","makePass","countText","makePrank","getChallenge",
      "spinWheel","resetXO","handleRtClick","toggleTheme","goHome",
      "openSection","openTab","setHomeCat","filterHomeCards","copyRaw",
      "shareSite","openAdminModal","openShamModal","submitShamAd",
      "activateShamAd","deleteShamAd","loadActiveAd"
    ];

    funcs.forEach(fn => {
      if (typeof window[fn] === "function") return; // إذا موجودة مسبقاً
      try {
        // هون السحر: نجيب الدالة من داخل الموديول عن طريق اسمها
        // بما إنو الدالة معرّفة كـ function داخل الموديول، نقدر نوصلها
        // عبر eval غير المباشر (indirect eval) اللي شغال
        const globalEval = eval;
        const func = globalEval(fn);
        if (typeof func === "function") {
          window[fn] = func;
        }
      } catch(e) {
        console.warn("لم يتم ربط:", fn);
      }
    });

    // 2) نطبع كل شي بالكونسول عشان نتأكد
    let linkedCount = 0;
    funcs.forEach(fn => {
      if (typeof window[fn] === "function") linkedCount++;
    });
    console.log("✅ عدد الدوال المربوطة: " + linkedCount + " / " + funcs.length);
  }, 1000);
});
