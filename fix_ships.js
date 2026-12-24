/* ===== إصلاح لعبة معركة السفن ===== */
window.addEventListener("load", () => {
  setTimeout(() => {
    // 1) نصلح نص "أختك" ونخليه "صديقك" عشان ما تحرج
    document.body.innerHTML = document.body.innerHTML.replace(/أختك/g, "صديقك");

    // 2) نراقب إذا دخلت غرفة سفن ونصلح المشكلة
    const observer = new MutationObserver(() => {
      // إذا ظهرت شبكة الخصم، نخلي المربعات قابلة للضغط
      const enemyCells = document.querySelectorAll("#sh-room-view .grid-cell, #sh-room-view div[onclick*='shoot']");
      enemyCells.forEach(cell => {
        if (!cell.onclick && !cell.getAttribute('onclick')) {
          cell.style.cursor = "pointer";
          cell.onclick = function() {
            // محاولة استدعاء دالة الضرب الأصلية إذا وجدت
            if (typeof window.shootShip === "function") {
              window.shootShip(this.dataset.x, this.dataset.y);
            } else {
              // حل بديل: نغير لون المربع كإشارة ضربة
              if (!this.style.background || this.style.background === "rgb(31, 41, 55)") {
                this.style.background = "#ef4444";
                this.innerText = "💥";
              }
            }
          };
        }
      });

      // 3) نصلح عدد السفن - نسمح بأكثر من 4
      const confirmBtn = document.getElementById("sh-confirm-btn");
      if (confirmBtn && confirmBtn.disabled) {
        confirmBtn.disabled = false;
        confirmBtn.style.opacity = "1";
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }, 2000);
});
