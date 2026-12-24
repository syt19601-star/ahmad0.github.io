/* ============================================
   لعبة معركة السفن - نسخة جديدة متزامنة (1v1)
   ============================================ */

(function () {
  let curShipCode = null;
  let shipUnsub = null;

  const GRID = 5; // 5x5
  const SHIPS_COUNT = 4;

  // إنشاء غرفة جديدة
  window.createShipRoom = async function () {
    if (!window.currentUser) return alert("سجل دخول أولاً!");
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    const uid = window.getPlayerId ? window.getPlayerId() : currentUser.uid;
    const { doc, setDoc, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");

    await setDoc(doc(window.db, "ship_rooms_v2", code), {
      code: code,
      host: uid,
      phase: "setup",
      turn: uid,
      players: [
        { uid: uid, name: window.getNick ? window.getNick() : "لاعب 1", ships: [], ready: false, shots: [] }
      ],
      messages: [],
      winner: "",
      createdAt: serverTimestamp()
    });

    window.openShipRoom(code);
  };

  // دخول غرفة
  window.joinShipRoom = async function () {
    if (!window.currentUser) return alert("سجل دخول أولاً!");
    const inp = document.getElementById("sh-code-in");
    if (!inp) return;
    const code = inp.value.trim();
    if (!code) return alert("اكتب رمز الغرفة!");

    const { doc, getDoc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const ref = doc(window.db, "ship_rooms_v2", code);
    const snap = await getDoc(ref);
    if (!snap.exists()) return alert("الغرفة غير موجودة!");

    const data = snap.data();
    const uid = window.getPlayerId ? window.getPlayerId() : currentUser.uid;
    if (!data.players.some(p => p.uid === uid)) {
      if (data.players.length >= 2) return alert("الغرفة ممتلئة!");
      await updateDoc(ref, {
        players: [...data.players, { uid: uid, name: window.getNick ? window.getNick() : "لاعب 2", ships: [], ready: false, shots: [] }]
      });
    }
    window.openShipRoom(code);
  };

  // فتح الغرفة ومراقبتها
  window.openShipRoom = function (code) {
    curShipCode = code;
    const lobby = document.getElementById("sh-lobby");
    const roomView = document.getElementById("sh-room-view");
    if (lobby) lobby.style.display = "none";
    if (roomView) roomView.style.display = "block";

    if (shipUnsub) shipUnsub();
    const { doc, onSnapshot } = window.firestoreModule || {};
    // نستخدم dynamic import عشان نضمن
    import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js").then(({ doc, onSnapshot }) => {
      shipUnsub = onSnapshot(doc(window.db, "ship_rooms_v2", code), (snap) => {
        if (snap.exists()) window.renderShipRoom(snap.data());
      });
    });
  };

  // رسم الغرفة
  window.renderShipRoom = function (room) {
    const rv = document.getElementById("sh-room-view");
    if (!rv) return;
    const uid = window.getPlayerId ? window.getPlayerId() : currentUser.uid;
    const me = room.players.find(p => p.uid === uid);
    const enemy = room.players.find(p => p.uid !== uid);
    if (!me) return;

    const otherName = enemy ? enemy.name : "بانتظار الخصم...";

    // مرحلة الإعداد
    if (room.phase === "setup") {
      const myShips = me.ships || [];
      let cells = "";
      for (let i = 0; i < GRID * GRID; i++) {
        const hasShip = myShips.includes(i);
        cells += `<button onclick="window.toggleMyShip(${i})" style="background:${hasShip ? "#3b82f6" : "#1f2937"};color:#fff;border:2px solid #1f2937;border-radius:10px;aspect-ratio:1;font-size:1.2rem;cursor:pointer;">${hasShip ? "🚢" : ""}</button>`;
      }
      rv.innerHTML = `
        <div style="background:var(--bg);padding:15px;border-radius:14px;text-align:center;">
          <h3 style="color:#60a5fa;margin-bottom:8px;">📋 رمز الغرفة: <strong style="color:#fbbf24;">${room.code}</strong></h3>
          <p style="color:#9ca3af;margin-bottom:12px;">أعطِ الرمز لصديقك للدخول...</p>
          <div style="background:#111827;padding:12px;border-radius:12px;margin-bottom:12px;">
            <p style="color:#fbbf24;margin-bottom:10px;">🚢 اختر ${SHIPS_COUNT} سفن (${myShips.length}/${SHIPS_COUNT})</p>
            <div style="display:grid;grid-template-columns:repeat(${GRID},1fr);gap:6px;">${cells}</div>
            <button class="btn btn-green" style="width:100%;margin-top:12px;" onclick="window.confirmMyShips()" ${myShips.length !== SHIPS_COUNT ? "disabled style='opacity:0.5;'" : ""}>✅ تأكيد الأسطول</button>
          </div>
        </div>
      `;
      return;
    }

    // مرحلة اللعب
    if (room.phase === "playing") {
      const myShips = me.ships || [];
      const myShots = me.shots || [];
      const isMyTurn = room.turn === uid;
      let enemyCells = "";
      for (let i = 0; i < GRID * GRID; i++) {
        const shot = myShots.includes(i);
        enemyCells += `<button onclick="${isMyTurn && !shot ? `window.shootCell(${i})` : ""}" style="background:${shot ? "#dc2626" : "#1f2937"};color:#fff;border:2px solid #1f2937;border-radius:10px;aspect-ratio:1;font-size:1.2rem;cursor:${isMyTurn && !shot ? "pointer" : "default"};">${shot ? "🎯" : ""}</button>`;
      }
      let myCells = "";
      for (let i = 0; i < GRID * GRID; i++) {
        const hasShip = myShips.includes(i);
        myCells += `<div style="background:${hasShip ? "#3b82f6" : "#111827"};border:2px solid #1f2937;border-radius:10px;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:1.2rem;">${hasShip ? "🚢" : ""}</div>`;
      }
      rv.innerHTML = `
        <div style="background:var(--bg);padding:15px;border-radius:14px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:0.9rem;">
            <span>🚢 سفنك: ${myShips.length}</span>
            <span>🎯 ضربات: ${myShots.length}</span>
          </div>
          <h3 style="color:${isMyTurn ? "#34d399" : "#fbbf24"};text-align:center;margin-bottom:10px;">
            ${isMyTurn ? "⚔️ دورك الآن!" : "⏳ دور " + otherName + "..."}
          </h3>
          <p style="color:#9ca3af;text-align:center;margin-bottom:8px;font-size:0.85rem;">🎯 شبكة ${otherName}:</p>
          <div style="display:grid;grid-template-columns:repeat(${GRID},1fr);gap:6px;margin-bottom:15px;">${enemyCells}</div>
          <p style="color:#9ca3af;text-align:center;margin-bottom:8px;font-size:0.85rem;">🛡️ شبكتك:</p>
          <div style="display:grid;grid-template-columns:repeat(${GRID},1fr);gap:6px;">${myCells}</div>
        </div>
      `;
      return;
    }

    // مرحلة النهاية
    if (room.phase === "ended") {
      const winner = room.winner;
      const iWon = winner === uid;
      rv.innerHTML = `
        <div style="background:var(--bg);padding:25px;border-radius:14px;text-align:center;">
          <h2 style="color:${iWon ? "#34d399" : "#ef4444"};margin-bottom:15px;">${iWon ? "🎉 فزت!" : "💔 خسرت!"}</h2>
          <button class="btn" onclick="location.reload()">لعبة جديدة 🔄</button>
        </div>
      `;
    }
  };

  // اختيار سفينة
  window.toggleMyShip = async function (idx) {
    if (!curShipCode) return;
    const { doc, getDoc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const ref = doc(window.db, "ship_rooms_v2", curShipCode);
    const snap = await getDoc(ref);
    const room = snap.data();
    const uid = window.getPlayerId ? window.getPlayerId() : currentUser.uid;
    const players = room.players.map(p => {
      if (p.uid !== uid) return p;
      let ships = [...(p.ships || [])];
      if (ships.includes(idx)) ships = ships.filter(s => s !== idx);
      else if (ships.length < SHIPS_COUNT) ships.push(idx);
      return { ...p, ships };
    });
    await updateDoc(ref, { players });
  };

  // تأكيد الأسطول
  window.confirmMyShips = async function () {
    if (!curShipCode) return;
    const { doc, getDoc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const ref = doc(window.db, "ship_rooms_v2", curShipCode);
    const snap = await getDoc(ref);
    const room = snap.data();
    const uid = window.getPlayerId ? window.getPlayerId() : currentUser.uid;
    let players = room.players.map(p => p.uid === uid ? { ...p, ready: true } : p);

    if (players.length === 2 && players.every(p => p.ready)) {
      const starter = Math.random() < 0.5 ? players[0].uid : players[1].uid;
      await updateDoc(ref, { players, phase: "playing", turn: starter });
      return;
    }
    await updateDoc(ref, { players });
    alert("✅ تم تأكيد أسطولك! بانتظار الخصم...");
  };

  // إطلاق صاروخ
  window.shootCell = async function (idx) {
    if (!curShipCode) return;
    const { doc, getDoc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    const ref = doc(window.db, "ship_rooms_v2", curShipCode);
    const snap = await getDoc(ref);
    const room = snap.data();
    const uid = window.getPlayerId ? window.getPlayerId() : currentUser.uid;
    if (room.turn !== uid) return alert("مو دورك!");

    const me = room.players.find(p => p.uid === uid);
    const enemy = room.players.find(p => p.uid !== uid);
    if (!enemy) return;
    if ((me.shots || []).includes(idx)) return alert("ضربت هذا المربع!");

    const newShots = [...(me.shots || []), idx];
    const isHit = (enemy.ships || []).includes(idx);
    const enemyRemaining = (enemy.ships || []).filter(s => !newShots.includes(s));

    const players = room.players.map(p => p.uid === uid ? { ...p, shots: newShots } : p);

    // تحقق من الفوز
    if (enemyRemaining.length === 0) {
      await updateDoc(ref, { players, phase: "ended", winner: uid });
      return;
    }

    await updateDoc(ref, { players, turn: enemy.uid });
    setTimeout(() => window.showToast && window.showToast(isHit ? "💥 إصابة!" : "💧 سبحت!", isHit ? "success" : "info"), 200);
  };

  console.log("✅ ship_new.js loaded");
})();
