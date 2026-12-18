(function (global) {
  'use strict';
  var D = global.GZ_DATA, GZ = global.GZ, Core = GZ.Core;
  var Store = GZ.Store, pick = Core.pick, M=GZ.Mandate;
  if (typeof document === "undefined") return; // Node 环境下只加载逻辑

  /* ================================================================
   * UI
   * ============================================================== */
  var UI = GZ.UI = {};
  var library=GZ.library({esc,openCard,fmtDate,toast,renderCodex,showStorageNotice,confirmBox});
  // 界面转动、姓名和卡片装饰不推进规则检定的随机序列。
  var rng = Core.seeded(Math.floor(Math.random() * 4294967296));
  var visualRng = Core.seeded(Math.floor(Math.random() * 4294967296));
  var rewardRng = Core.seeded(Math.floor(Math.random() * 4294967296));
  function reducedMotion() {
    return document.body.classList.contains("still") || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(t) {
    var d = new Date(t);
    function z(n) { return n < 10 ? "0" + n : n; }
    return d.getFullYear() + "." + z(d.getMonth() + 1) + "." + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes());
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var CN_NUM = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  function vert(text, cls) { // 竖排：逐字堆叠，不依赖浏览器的竖排支持
    return '<span class="vt ' + (cls || "") + '">' + String(text).split("").map(function (c) {
      return c === "·" ? '<i class="dot">·</i>' : "<i>" + esc(c) + "</i>";
    }).join("") + "</span>";
  }

  var FONT = '"GZKai","LXGW WenKai","STKaiti","KaiTi","Kaiti SC","楷体",serif';
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([document.fonts.load('24px "GZKai"').catch(function () {}), sleep(1500)]);
  }

  /* ---------- 彩蛋：橙色小蛊（像素风小家伙） ---------- */
  var MASCOT_PIX = [ // [x, y, w, h]，22×15 的像素格
    [4, 0, 16, 12], [0, 2, 4, 4, "ear"], [20, 6, 3, 3, "arm"], [20, 9, 2, 1, "arm"],
    [4, 12, 2, 3, "l1"], [8, 12, 2, 3, "l2"], [14, 12, 2, 3, "l1"], [18, 12, 2, 3, "l2"]
  ];
  var MASCOT_EYES = [[6, 5, 3, 1], [16, 4, 2, 2]]; // 一只眯眼，一只睁眼
  var MASCOT_HAPPY = [[6, 5, 1, 1], [7, 4, 1, 1], [8, 5, 1, 1], [15, 5, 1, 1], [16, 4, 2, 1], [18, 5, 1, 1]]; // 笑眼 ^ ^
  var MASCOT_BLUSH = [[5, 7, 2, 1], [17, 7, 2, 1]];
  function mascotSVG(cls) {
    function rects(list, base) {
      return list.map(function (p) {
        var c = [base, p[4]].filter(Boolean).join(" ");
        return '<rect x="' + p[0] + '" y="' + p[1] + '" width="' + p[2] + '" height="' + p[3] + '"' + (c ? ' class="' + c + '"' : "") + "/>";
      }).join("");
    }
    return '<svg class="mascot ' + (cls || "") + '" viewBox="0 0 23 15" shape-rendering="crispEdges" aria-hidden="true">' +
      '<g fill="#cd7b5f">' + rects(MASCOT_PIX) + '</g><g fill="#e8a089" class="blush">' + rects(MASCOT_BLUSH) + '</g>' +
      '<g fill="#1a1410" class="eyes">' + rects(MASCOT_EYES, "eye") + '</g><g fill="#1a1410" class="happy">' + rects(MASCOT_HAPPY) + "</g></svg>";
  }
  function drawMascot(ctx, x, y, unit) {
    ctx.save();
    ctx.fillStyle = "#cd7b5f";
    MASCOT_PIX.forEach(function (p) { ctx.fillRect(x + p[0] * unit, y + p[1] * unit, p[2] * unit, p[3] * unit); });
    ctx.fillStyle = "#1a1410";
    MASCOT_EYES.forEach(function (p) { ctx.fillRect(x + p[0] * unit, y + p[1] * unit, p[2] * unit, p[3] * unit); });
    ctx.restore();
  }
  var MASCOT_LINES = [
    "被你发现啦。",
    "这个转盘，是我一格一格搭起来的。",
    "九转很难的。不过我相信你。",
    "嘘——别告诉方源。",
    "春秋蝉用完了？我也没有多的了。",
    "写这么多旁白，手都酸了。"
  ];
  var MASCOT_POKED = ["别戳啦，痒。", "再戳就把你写进旁白。", "嘿嘿。", "我、我只是路过的。"];
  var MASCOT_TRIP = ["……刚才什么都没发生。", "地上有块像素没铺平。"];
  // 演出、戳碰和台词不消耗抽卡、自动姓名或卡片评语的随机数。
  const mascotRng = Core.seeded(Date.now());
  const sealWindow = 7000;
  let stopMascot = null;
  /* 小家伙的一场小剧场：入场、停下张望、说话、随机一个小动作、离场。
   * 位置用 transform 走像素步，身体另有上下颠动，所以走路不是平移。点它会有反应。 */
  function mascotWalk() {
    if (stopMascot) return;
    if (reducedMotion()) { toast(pick(MASCOT_LINES, mascotRng), "mascot"); return; }
    var w = el("div", "mascot-walk",
      '<button type="button" class="m-pos" aria-label="戳戳橙色小蛊"><span class="m-body">' +
      mascotSVG("walking") + '</span><span class="m-shadow"></span>' +
      '<span class="m-fx" aria-hidden="true"></span><span class="bubble" role="status"></span></button>');
    document.body.appendChild(w);
    var pos = w.querySelector(".m-pos"), body = w.querySelector(".m-body"), svg = w.querySelector("svg");
    var bubble = w.querySelector(".bubble"), fx = w.querySelector(".m-fx");
    var x = -90, gone = false, pokes = 0, extra = 0;
    var chance = function (p) { return mascotRng() < p; };
    // 本场独有的停顿和动画。第六叩、换页或收起时立即结束，不影响下一场。
    const timers = new Set(), interrupted = Symbol('收场');
    let resume;
    function later(fn,ms) {
      if (gone) return;
      const id=setTimeout(() => { timers.delete(id); fn(); },ms);
      timers.add(id);
    }
    async function wait(ms) {
      if (gone) throw interrupted;
      await new Promise(resolve => { resume=resolve; later(resolve,ms); });
      resume=null;
      if (gone) throw interrupted;
    }
    function finishPokes() {
      // 只有焦点还在小蛊身上时才归还。读者已移到别处就不打断。
      if (document.activeElement===pos && !$('dialog[open]')) {
        const back={home:'#home-seal',codex:'#codex-mascot',ending:'#btn-card'}[state.screen];
        if (back) $(back).focus({preventScroll:true});
      }
      pos.disabled=true;
    }
    function stop() {
      if (gone) return;
      gone=true;
      finishPokes();
      timers.forEach(id => clearTimeout(id));
      timers.clear();
      if (resume) resume();
      w.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
      w.remove();
      if (stopMascot===stop) stopMascot=null;
    }
    stopMascot=stop;
    function place(nx) { x = nx; pos.style.transform = "translateX(" + Math.round(x) + "px)"; }
    async function anim(node, frames, opt) {
      if (gone || !node.animate) return;
      const motion=node.animate(frames,opt);
      try { await motion.finished; }
      catch (err) { if (err.name!=='AbortError') throw err; }
      finally { motion.cancel(); }
    }
    function face(dir) { svg.classList.toggle("back", dir < 0); }
    function mood(m) { w.dataset.mood = m || ""; }
    async function travel(to, duration, easing) {
      await anim(pos, [{ transform: "translateX(" + x + "px)" }, { transform: "translateX(" + to + "px)" }],
        { duration, easing, fill: "forwards" });
      if (gone) throw interrupted;
      place(to);
    }
    async function move(to, ms, run) {
      var from = x, steps = Math.max(4, Math.round(Math.abs(to - from) / (run ? 14 : 9)));
      face(to >= from ? 1 : -1);
      w.classList.add(run ? "running" : "walking");
      await travel(to, ms, "steps(" + steps + ")");
      w.classList.remove("running", "walking");
    }
    function hop(h, ms) {
      h = h || 18; ms = ms || 520;
      return anim(body, [
        { transform: "translateY(0) scale(1,1)" },
        { transform: "translateY(2px) scale(1.12,.84)", offset: .18 },
        { transform: "translateY(-" + h + "px) scale(.92,1.1)", offset: .5 },
        { transform: "translateY(1px) scale(1.1,.88)", offset: .84 },
        { transform: "translateY(0) scale(1,1)" }
      ], { duration: ms, easing: "ease-out" });
    }
    async function hopTo(to, n) {
      var from = x;
      face(to >= from ? 1 : -1);
      for (var i = 1; i <= n; i++) {
        var nx = from + (to - from) * i / n;
        await Promise.all([travel(nx,420,"ease-in-out"),hop(16,440)]);
        if (gone) throw interrupted;
      }
    }
    function emote(ch, cls) {
      var e = el("span", "m-emote " + (cls || ""), esc(ch));
      fx.appendChild(e);
      later(function () { e.remove(); }, 1300);
    }
    function say(text) { bubble.textContent = text; w.classList.add("talk"); }
    function hush() { w.classList.remove("talk"); }
    async function wave(n) { w.classList.add("waving"); await wait(n || 900); w.classList.remove("waving"); }
    function dust() { for (var i = 0; i < 3; i++) emote("·", "dust d" + i); }

    // 点它：蹦一下、冒个心，多留一会儿
    pos.addEventListener("click", function () {
      if (gone) return;
      pokes++; extra += 900;
      mood("happy"); emote(pokes > 2 ? "♥♥" : "♥", "heart"); hop(14, 420);
      say(pokes > 3 ? "好啦好啦，我记住你了。" : pick(MASCOT_POKED, mascotRng));
      later(function () { mood(""); }, 900);
    });

    (async function () {
      try {
        var restX = Math.min(48, document.documentElement.clientWidth * 0.12);
        // 入场
        if (chance(0.5)) { place(-80); await hopTo(restX, 3); }
        else { place(-90); await move(restX, 1500); }
        emote("!", "alert"); await hop(10, 380);
        // 张望
        await wait(250); face(-1); await wait(420); face(1); await wait(260);
        mood("happy"); say(pick(MASCOT_LINES, mascotRng)); await wave(1000); mood("");
        await wait(900);
        // 随机一个小动作
        var r = mascotRng();
        if (r < 0.25) { // 开心地原地蹦两下
          hush(); mood("happy"); await hop(16); await hop(22); emote("♪", "note"); await wait(500); mood("");
        } else if (r < 0.5) { // 走两步，绊一跤，假装没事
          hush(); await move(x + 40, 600);
          w.classList.add("tripped"); emote("?", "q"); await wait(900);
          w.classList.remove("tripped"); await hop(6, 300); say(pick(MASCOT_TRIP, mascotRng)); await wait(1300);
        } else if (r < 0.75) { // 坐下打个盹
          hush(); w.classList.add("sitting"); mood("sleep");
          emote("z", "zz"); await wait(600); emote("z", "zz b"); await wait(900);
          mood(""); emote("!", "alert"); w.classList.remove("sitting"); await hop(12, 380);
        } else { // 转个圈
          hush(); for (var i = 0; i < 4; i++) { face(i % 2 ? 1 : -1); await wait(140); }
          face(1); mood("happy"); emote("✦", "spark"); await wait(700); mood("");
        }
        if (extra) await wait(Math.min(extra, 2700));
        // 离场
        hush(); finishPokes();
        const W = document.documentElement.clientWidth;
        var leave = mascotRng();
        if (leave < 0.4) { // 一溜烟跑掉
          emote("!", "alert"); await wait(200); dust(); await move(W + 40, 900, true);
        } else if (leave < 0.7) { // 回头挥挥手，往回走
          face(-1); await wave(800); await move(-100, Math.max(1200, (x + 100) * 9));
        } else { // 蹦蹦跳跳走掉
          await hopTo(Math.min(W - 40, x + W * 0.4), 3); await move(W + 40, 1100, true);
        }
        w.classList.add("bye");
        await wait(300);
      } catch (err) {
        if (err!==interrupted) throw err;
      } finally {
        stop();
      }
    })();
  }
  UI.mascot = mascotWalk;
  try {
    console.log("%c  ▄▄▄▄▄▄▄▄\n▄▄█ ▀▀  ▀ █▄\n  █▄▄▄▄▄▄█▀\n  ▀ ▀  ▀ ▀\n%c蛊真人 · 仙尊大转盘 —— 由一只橙色小蛊一格一格搭成。",
      "color:#cd7b5f;font-family:monospace;line-height:1", "color:#b3261e");
  } catch (e) { /* ignore */ }

  var state = {
    screen: "home",
    picks: {}, drawIdx: 0, cicadas: 0, spinning: false, name: "",
    run: null, snap: null, token: 0, importRequest: 0
  };

  let keyboard=false;
  function focusAction(button) {
    if(keyboard && button && !$('dialog[open]')) button.focus({preventScroll:true});
  }
  function clearSceneEffects() {
    if (stopMascot) stopMascot();
    const hint=$('#toast.low, #toast.mascot-line');
    if (hint) {
      clearTimeout(toastTimer);
      hint.classList.remove('show','low','mascot-line');
    }
  }
  function show(id) {
    clearSceneEffects();
    state.importRequest++;
    state.screen = id;
    var notice = $("#save-notice");
    if (id === "life") $("#life-sticky").appendChild(notice);
    else document.body.prepend(notice);
    document.body.setAttribute("data-screen", id);
    $$(".screen").forEach(function (s) { s.classList.toggle("active", s.id === "scr-" + id); });
    window.scrollTo(0, 0);
    if(id==='home')focusAction($('#btn-start'));
  }

  /* ---------- 首页 ---------- */
  function renderHome() {
    var s = Store.load();
    showStorageNotice();
    library.home(s);
    var total = D.endings.length, got = Object.keys(s.codex).length;
    $("#home-progress").innerHTML = "图鉴 <b>" + got + "</b> / " + total + "　·　已历 <b>" + s.totalRuns + "</b> 世";
    var soulEl = $("#home-souls");
    if (s.souls > 0) {
      var bonus = Math.round(Math.min(s.souls, D.balance.soul.maxSouls) * D.balance.soul.luckPerSoul * 10) / 10;
      soulEl.textContent = "残魂 " + s.souls + " 缕未散 · 下一世气运 +" + bonus;
      soulEl.style.display = "";
    } else soulEl.style.display = "none";
  }

  /* ---------- 抽取 ---------- */
  function startDraw() {
    state.picks = {}; state.drawIdx = 0; state.cicadas = D.balance.springCicadas; state.name = "";
    state.omens=[];state.body=null;
    state.rerollKey = null; state.nameEdited = false; state.spinning = false;
    state.pendingPick = state.run = state.snap = null;
    state.token++;
    var token = state.token;
    $("#stage").innerHTML = $("#draw-actions").innerHTML = $("#result").innerHTML = "";
    $("#btn-odds").disabled = true;
    $("#draw-main").style.display = "";
    $("#summary").style.display = "none";
    show("draw");
    renderBook();
    fontsReady().then(function () { if (token === state.token && state.screen === "draw") prepareWheel(D.wheels[0]); });
  }

  function renderCicadas() {
    var box = $("#cicadas"); box.innerHTML = "";
    for (var i = 0; i < D.balance.springCicadas; i++) {
      box.appendChild(el("span", "cicada" + (i < state.cicadas ? "" : " used"), "蝉"));
    }
  }

  function pickLabel(p) { return p ? (p.sub ? p.name + "·" + p.sub : p.name) : ""; }
  function pickShort(key, p) { // 命书上竖排显示用：十绝体直接显示具体体质
    if (!p) return "";
    if (key === "aptitude" && p.sub) return p.sub;
    return p.name;
  }
  function allDrawn() { return D.wheels.every(function (w) { return !!state.picks[w.key]; }); }

  // 命书：七列竖排，从右往左
  function renderBook() {
    renderCicadas();
    var box = $("#book"); box.innerHTML = "";
    var done = allDrawn();
    $("#book-note").textContent=done?"轻点已定的任意一卷，可消耗春秋蝉重抽。新签会替代原签。":"七卷依次定下。每世三次重抽机会，换签不可反悔。";
    D.wheels.forEach(function (w, i) {
      var p = state.picks[w.key];
      var cur = !done && i === state.drawIdx && !state.rerollKey || state.rerollKey === w.key;
      var col = el("button", "col" + (p ? " done" : "") + (cur ? " cur" : "") + (done ? " can" : ""));
      col.type = "button";
      var o = p && Core.option(w.key, p.id);
      var rare = o && isRare(w, o);
      if(o) col.dataset.rarity=M.rarity(w,o);
      col.innerHTML = '<span class="col-k">' + vert(w.label) + "</span>" +
        '<span class="col-v' + (rare ? " rare" : "") + '">' + (p ? vert(pickShort(w.key, p)) : '<i class="q">？</i>') + "</span>";
      if (done && !state.rerollKey) col.addEventListener("click", function () { askReroll(w.key); });
      else col.disabled = true;
      box.appendChild(col);
    });
  }
  function isRare(w, o) {
    return M.rarity(w,o)>=3;
  }

  /* ----- 转盘 ----- */
  function displayAngles(options) {
    var minDeg = D.minSectorDeg || 0;
    var n = options.length;
    if (minDeg * n > 360) minDeg = 360 / n;
    var deg = options.map(function (o) { return o.weight; });
    var fixed = deg.map(function () { return false; });
    for (var iter = 0; iter <= n; iter++) {
      var fixedSum = 0, freeW = 0;
      fixed.forEach(function (f, i) { if (f) fixedSum += minDeg; else freeW += options[i].weight; });
      deg = deg.map(function (d, i) { return fixed[i] ? minDeg : (360 - fixedSum) * options[i].weight / freeW; });
      var changed = false;
      deg.forEach(function (d, i) { if (!fixed[i] && d < minDeg) { fixed[i] = true; changed = true; } });
      if (!changed) break;
    }
    return deg;
  }
  UI._displayAngles = displayAngles;

  var wheelState = { rot: 0, sectors: null, wheel: null };
  var finishSpin = null;

  function prepareWheel(w) {
    library.chances(w);
    wheelState.wheel = w;
    $("#btn-odds").disabled = false;
    var stage = $("#stage");
    stage.innerHTML = "";
    $("#draw-title").innerHTML = esc(w.label);
    $("#draw-hint").textContent = (library.showOdds && w.oddsHint) || w.hint || "";
    $("#draw-step").textContent = w.key==="body" ? "专属" : state.rerollKey ? "重抽" : "其" + CN_NUM[D.wheels.indexOf(w) + 1] + " / " + CN_NUM[D.wheels.length];
    $("#result").innerHTML = '<div class="result-empty">轻触转盘或下方按钮，看天意如何</div>';
    var mode = w.mode || (w.options.length > 8 ? "scroll" : "wheel");
    wheelState.mode = mode;
    if (mode === "wheel") buildWheel(stage, w); else buildReel(stage, w);
    setDrawButtons("spin");
  }

  function buildWheel(stage, w) {
    var wrap = el("div", "wheel-wrap");
    var cv = el("canvas", "wheel");
    var top = stage.getBoundingClientRect().top + (window.scrollY || 0);
    var size = Math.floor(Math.min(300, window.innerWidth - 56, window.innerHeight - top - 170));
    size = Math.max(180, size);
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = size * dpr; cv.height = size * dpr;
    cv.style.width = size + "px"; cv.style.height = size + "px";
    wrap.style.width = size + "px"; wrap.style.height = size + "px";
    wrap.appendChild(cv);
    wrap.appendChild(el("div", "wheel-pointer", '<svg viewBox="0 0 24 34"><path d="M12 34 C7 22 1 17 1 11 A11 11 0 0 1 23 11 C23 17 17 22 12 34Z" fill="#b3261e"/><circle cx="12" cy="11" r="4" fill="#f2ead8"/></svg>'));
    wrap.appendChild(el("div", "wheel-hub", "命"));
    stage.appendChild(wrap);
    var degs = displayAngles(w.options);
    var sectors = [], a = 0;
    degs.forEach(function (d, i) { sectors.push({ a0: a, a1: a + d, opt: w.options[i] }); a += d; });
    wheelState.sectors = sectors;
    wheelState.rot = 0;
    cv.style.transform = "rotate(0deg)";
    var ctx = cv.getContext("2d",{willReadFrequently:true});
    ctx.scale(dpr, dpr);
    var c = size / 2, R = c - 2, ring = Math.max(10, size * 0.055), Ri = R - ring;
    // 外圈：墨色罗盘环 + 刻度
    ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fillStyle = "#2a211a"; ctx.fill();
    ctx.strokeStyle = "rgba(242,234,216,.55)"; ctx.lineWidth = 1;
    for (var t = 0; t < 72; t++) {
      var an = t / 72 * Math.PI * 2, len = t % 6 === 0 ? ring * 0.55 : ring * 0.28;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(an) * (R - 2), c + Math.sin(an) * (R - 2));
      ctx.lineTo(c + Math.cos(an) * (R - 2 - len), c + Math.sin(an) * (R - 2 - len));
      ctx.stroke();
    }
    var tones = ["#f3ebda", "#e9dec5"];
    sectors.forEach(function (s, i) {
      var st = (s.a0 - 90) * Math.PI / 180, en = (s.a1 - 90) * Math.PI / 180;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, Ri, st, en); ctx.closePath();
      var rare = isRare(w, s.opt);
      var g = ctx.createRadialGradient(c, c, Ri * 0.2, c, c, Ri);
      g.addColorStop(0, rare ? "#f6e3da" : tones[i % 2]);
      g.addColorStop(1, rare ? "#ecc9bc" : (i % 2 ? "#ddd0b2" : "#e8dcc2"));
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(42,33,26,.45)"; ctx.lineWidth = 0.8; ctx.stroke();
      var mid = ((s.a0 + s.a1) / 2 - 90) * Math.PI / 180;
      var span = s.a1 - s.a0;
      var fs = Math.max(11, Math.min(size / 15, (span / 360) * 2 * Math.PI * Ri * 0.62 * 0.8));
      ctx.save();
      ctx.translate(c, c); ctx.rotate(mid + Math.PI / 2);
      ctx.fillStyle = rare ? "#9e2018" : "#2a211a";
      ctx.font = fs + "px " + FONT;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      var startR = Ri - fs * 0.95;
      var maxChars = Math.max(1, Math.floor((Ri * 0.6) / (fs * 1.04)));
      var chars = s.opt.name.split("").slice(0, maxChars);
      chars.forEach(function (ch, k) { ctx.fillText(ch, 0, -(startR - k * fs * 1.04)); });
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(c, c, Ri, 0, Math.PI * 2);
    ctx.strokeStyle = "#2a211a"; ctx.lineWidth = 1.5; ctx.stroke();
    wheelState.canvas = cv;
  }

  function animateSpin(node, transform, duration, curve, hit) {
    return new Promise(function (resolve) {
      var dur = reducedMotion() ? 0 : speed === "skip" ? 450 : duration;
      void node.offsetWidth;
      node.style.transition = "transform " + dur + "ms cubic-bezier(" + curve + ")";
      node.style.transform = transform;
      function end() {
        if (finishSpin !== end) return;
        finishSpin = null;
        clearTimeout(timer);
        node.style.transition = "none";
        node.style.transform = transform;
        if (hit) hit.classList.add("hit");
        resolve();
      }
      finishSpin = end;
      var timer = setTimeout(end, dur ? dur + 60 : 0);
    });
  }

  function spinWheelTo(id) {
    var s = wheelState.sectors.find(function (x) { return x.opt.id === id; });
    var target = s.a0 + (s.a1 - s.a0) * (0.2 + visualRng() * 0.6);
    var cur = wheelState.rot;
    var delta = ((360 - target - cur) % 360 + 360) % 360;
    wheelState.rot = cur + 360 * (4 + Math.floor(visualRng() * 2)) + delta;
    return animateSpin(wheelState.canvas, "rotate(" + wheelState.rot + "deg)", 3400, ".13,.7,.1,1");
  }

  function buildReel(stage, w) {
    var wrap = el("div", "reel");
    var list = el("div", "reel-list");
    wrap.appendChild(list);
    wrap.appendChild(el("div", "reel-mark"));
    stage.appendChild(wrap);
    wheelState.reel = list;
    fillReel(list, w, null);
  }
  function fillReel(list, w, targetId) {
    list.innerHTML = "";
    list.style.transition = "none";
    var seq = [], i;
    if (!targetId) { for (i = 0; i < 3; i++) seq.push(w.options[(i * 5) % w.options.length]); }
    else {
      for (i = 0; i < 36; i++) seq.push(w.options[Math.floor(visualRng() * w.options.length)]);
      w.options.forEach(function (o) { if (o.id === targetId) seq.push(o); });
      seq.push(w.options[Math.floor(visualRng() * w.options.length)]);
    }
    seq.forEach(function (o) {
      var it = el("div", "reel-item" + (isRare(w, o) ? " rare" : ""), esc(o.name));
      list.appendChild(it);
    });
    list.style.transform = "translateY(0px)";
    return seq.length;
  }
  function spinReelTo(id) {
    var list = wheelState.reel;
    var targetIdx = fillReel(list, wheelState.wheel, id) - 2;
    var rowHeight = list.firstElementChild.getBoundingClientRect().height;
    var y = -(targetIdx - 1) * rowHeight;
    return animateSpin(list, "translateY(" + y + "px)", 3000, ".15,.72,.1,1", list.children[targetIdx]);
  }

  function setDrawButtons(mode) {
    var bar = $("#draw-actions"); bar.innerHTML = "";
    function btn(txt, cls, fn, dis) {
      var b = el("button", "btn " + (cls || ""), txt); b.type = "button";
      if (dis) b.disabled = true; else b.addEventListener("click", fn);
      bar.appendChild(b); return b;
    }
    if (mode === "spin") {
      btn("转 动", "ink spin-btn", doSpin);
    } else if (mode === "spinning") {
      btn("跳过动画", "ink skip-spin", function () { if (finishSpin) finishSpin(); });
    } else if (mode === "result") {
      btn('<span class="cicada sm">蝉</span>重抽', "line", doReroll, state.cicadas <= 0);
      btn(state.pendingPick?.id==='tenjue'?"揭晓体质":state.rerollKey?"换新签":"定 下", "ink", confirmPick);
    }
    if(!$("#scr-draw").contains(document.activeElement) || bar.contains(document.activeElement)) {
      focusAction(bar.querySelector('.ink'));
    }
  }

  function doSpin() {
    if (state.spinning || state.screen !== "draw") return;
    var w = wheelState.wheel;
    var res = Core.rollWheel(w.key,rng,true);
    state.pendingPick = res;
    state.spinning = true;
    setDrawButtons("spinning");
    $("#result").innerHTML = '<div class="result-empty">……</div>';
    var p = wheelState.mode === "wheel" ? spinWheelTo(res.id) : spinReelTo(res.id);
    p.then(function () {
      state.spinning = false;
      showResult(w, res);
      setDrawButtons("result");
      // 只在说明会把确认键挤出首屏时收起正文，保留招式名与余次。
      const skill=$("#result .sign-note");
      if (skill && $("#draw-actions").getBoundingClientRect().bottom+window.scrollY>window.innerHeight-4) skill.open=false;
    });
  }

  function showResult(w, res) {
    var o=w.options.find(x=>x.id===res.id);
    var rare=isRare(w,o);
    var note=w.key==='body'?'重抽会重置整项资质。':w.key==='gu'?library.powerText(o.id):'';
    var result=$("#result");
    const sign=GZ.Sign.of(w.key,o.id);
    result.dataset.rarity=M.rarity(w,o);
    result.innerHTML='<div class="result-name'+(rare?' rare':'')+'">'+esc(res.name)+library.seal(w,o)+'</div>'+
      '<div class="result-desc">'+esc(w.key==='gu'?note:o.desc||'')+'</div>'+
      (w.key==='body'?'<div class="result-note">'+esc(note)+'</div>':'')+
      (sign?'<details open class="result-note sign-note"><summary>命书技 · '+esc(sign.move)+
        '　普通 '+sign.charges+' 次 · 专属不耗</summary>'+esc(sign.desc)+'</details>':'');
    if(rare && !reducedMotion() && speed!=='skip') {
      var flourish=el("div","rare-wash");
      $("#stage").appendChild(flourish);
      flourish.addEventListener("animationend",()=>flourish.remove(),{once:true});
    }
  }

  function consumeCicada() {
    state.cicadas--;
    renderCicadas();
    var omen=M.rerollOmen(rewardRng,visualRng);
    if (omen) state.omens.push(omen);
    toast(omen||"春秋蝉振翅 · 光阴倒流");
  }

  function doReroll() {
    if (state.cicadas <= 0 || state.spinning) return;
    consumeCicada();
    if (wheelState.wheel.key==='body') { state.body=null; prepareWheel(Core.wheel("aptitude")); }
    doSpin();
  }

  function confirmPick() {
    if (state.spinning || !state.pendingPick) return;
    var w = wheelState.wheel;
    if (w.key==='aptitude' && state.pendingPick.id==='tenjue') {
      state.body=state.pendingPick;state.pendingPick=null;
      prepareWheel(M.bodyWheel);
      return;
    }
    if(w.key==='body') {
      state.pendingPick={...state.body,sub:state.pendingPick.name};
      state.body=null;
      w=Core.wheel('aptitude');
    }
    state.picks[w.key] = state.pendingPick;
    state.pendingPick = null;
    if (w.key === "region" && !state.nameEdited) state.name = Core.randomName(state.picks.region.id, visualRng);
    if (state.rerollKey) { state.rerollKey = null; showSummary(); return; }
    state.drawIdx++;
    renderBook();
    if (state.drawIdx < D.wheels.length) prepareWheel(D.wheels[state.drawIdx]);
    else showSummary();
  }

  function askReroll(key) {
    if (state.spinning || state.rerollKey) return;
    if (state.cicadas <= 0) { toast("春秋蝉已用尽 · 命数已定"); return; }
    var w = Core.wheel(key);
    confirmBox("耗一只春秋蝉，重抽「" + w.label + "」？新签将替换原签，无法选回。", function () {
      consumeCicada();
      state.rerollKey = key;
      $("#draw-main").style.display = "";
      $("#summary").style.display = "none";
      renderBook();
      prepareWheel(w);
      doSpin();
    });
  }

  function showSummary() {
    renderBook();
    $("#draw-main").style.display = "none";
    var sm = $("#summary"); sm.style.display = "";
    if (!state.name) state.name = Core.randomName(state.picks.region.id, visualRng);
    $("#name-input").value = state.name;
    library.reading(state.picks);
    $("#summary-tip").textContent = state.cicadas > 0 ?
      "点命书中任意一项可重抽（余 " + state.cicadas + " 只）" : "春秋蝉已尽。命数已定，落子无悔。";
    focusAction($("#btn-begin"));
  }

  /* ---------- 人生路 ---------- */
  var speed = "normal";
  function speedSetting() { return speed; }
  function renderSpeed(sp) {
    speed = sp;
    $$(".speed-btn").forEach(function (b) {
      b.classList.toggle("on", b.dataset.speed === sp);
      b.setAttribute("aria-pressed", String(b.dataset.speed === sp));
    });
  }
  function setSpeed(sp) {
    if (sp === speed) return;
    renderSpeed(sp);
    var s = Store.load();
    s.settings.speed = sp;
    Store.save(s);
    showStorageNotice();
  }
  function delay() {
    var sp = speedSetting();
    return sp === "skip" ? 0 : sp === "fast" ? 170 : 780;
  }
  // 每条日志读完再停多久：平常事稍快，抉择与生死停得久一些。快进时按比例缩短。
  function pauseFor(e) {
    var base = delay(); if (!base) return 0;
    var k = e.major ? 2.4 : e.type === "seclude" ? 1.9 : e.type === "realm" ? 1.3 :
      e.type === "narr" ? 0.65 : e.type === "chosen" || e.type === "choice" ? 1.1 :
      e.type === "event" ? (e.tone === "dead" ? 2 : 0.85 + Math.min(0.5, String(e.text || "").length / 120)) : 1;
    return base * k;
  }
  // 本批日志里属性变了多少，挂在最后一条事件或抉择结果上。只读快照，不碰规则。
  var STAT_LABEL = { zz: "根基", luck: "气运", atk: "战力", mind: "心性", res: "底蕴", life: "寿元" };
  function statDelta(before, after) {
    var out = [];
    Object.keys(STAT_LABEL).forEach(function (k) {
      var d = Math.round((after[k] || 0) - (before[k] || 0));
      if (d) out.push({ text: STAT_LABEL[k] + (d > 0 ? " +" : " −") + Math.abs(d), up: d > 0 });
    });
    var a = Math.round((after.align || 0) - (before.align || 0));
    if (a) out.push({ text: (a > 0 ? "正 +" : "魔 +") + Math.abs(a), up: null });
    return out;
  }
  function chipsHTML(list) {
    return '<div class="le-d">' + list.map(function (c) {
      return '<span class="' + (c.up === null ? "al" : c.up ? "up" : "down") + '">' + esc(c.text) + "</span>";
    }).join("") + "</div>";
  }
  function stageEntries(run, entries, before, realmBefore) {
    if (entries.some(function (e) { return e.type === "revive"; })) return entries;
    var bt = entries.find(function (e) { return e.type === "bt"; });
    // 冲关前先铺一行闭关，让玩家知道这一下在赌什么
    if (bt && realmBefore < 9 && !/^还没来得及/.test(bt.text)) {
      var next = D.realms[realmBefore + 1];
      var line = realmBefore === 5 ? "你封了洞府，开始冲击仙窍。五转升仙，九死一生。" :
        realmBefore === 8 ? "你独坐天地之间，准备迈出最后一步。" :
        "你封了洞府，开始冲击" + next.name + "。";
      entries = entries.slice();
      entries.splice(entries.indexOf(bt), 0, { type: "seclude", text: line });
    }
    entries.forEach(function (e) {
      if ((e.type === "bt" || e.type === "result") && e.tone === "dead") e.major = "dead";
      if (e.type === "bt" && e.tone === "good" && (realmBefore === 5 || realmBefore === 8)) e.major = realmBefore === 5 ? "ascend" : "nine";
    });
    if (!bt && !run.done) {
      var chips = statDelta(before, run.stats);
      var host = entries.slice().reverse().find(function (e) {
        return (e.type === "event" && e.result) || e.type === "result" || e.type === "chosen";
      });
      if (host && chips.length) host.delta = chips;
    }
    return entries;
  }
  function ascendShow(kind) {
    if (reducedMotion() || speedSetting() === "skip") return;
    var o = el("div", "ascend-ov " + kind, '<div class="ascend-ink"></div><div class="ascend-word">' +
      vert(kind === "nine" ? "天地失声" : "仙窍洞开") + "</div>");
    document.body.appendChild(o);
    setTimeout(function () { o.remove(); }, 2300);
  }

  function startLife() {
    var nm = ($("#name-input").value || "").replace(/\s+/g, "").slice(0, 8);
    if (!allDrawn() || state.screen !== "draw" || state.spinning) return;
    state.name = nm || Core.randomName(state.picks.region.id, visualRng);
    var save = Store.load();
    var run = Core.newRun(state.picks, {
      name: state.name, souls: save.souls, voice:save.settings.voice, recent:save.recent, omens:state.omens,
      cicadasLeft: state.cicadas, cicadasMax: D.balance.springCicadas
    }, rng);
    state.run = run;
    state.snap = null;
    state.token++;
    show("life");
    $("#life-log").innerHTML = "";
    $("#choice-panel").classList.remove("open");
    $("#life-foot").classList.remove("show");
    updateLifeHead();
    var head = el("div", "log-opening");
    head.innerHTML = '<div class="op-name">' + esc(run.name) + "</div>" +
      '<div class="op-picks">' + D.wheels.map(function (w) {
        return "<span><em>" + esc(w.label) + "</em>" + esc(pickLabel(run.picks[w.key])) + "</span>";
      }).join("") + "</div>";
    $("#life-log").appendChild(head);
    requestAnimationFrame(function () { head.classList.add("in"); });
    readOpening(Core.openingLines(run),state.token);
  }

  async function readOpening(entries,token) {
    for (const entry of entries) {
      if (token!==state.token) return;
      const node=appendEntry(entry);
      if (entry.prologue && speedSetting()!=='skip') {
        await readPrologue(node,entry.text.length,token);
        if (token!==state.token) return;
        if ($('dialog[open]')) await waitForReading(token);
      }
    }
    if (token===state.token) playLoop(token);
  }

  // 只累计可阅读的时间。途中切速沿用已读比例，返回首页则废弃本世的续播。
  function readPrologue(node,length,token) {
    const normal=Math.min(30000,Math.max(6000,1200+length*105));
    const button=el('button','link prologue-next','轻点继续 ›');
    button.type='button';
    node.querySelector('.le-t').appendChild(button);
    node.classList.add('reading-now');
    focusAction(button);
    const top=$('#life-sticky').getBoundingClientRect().bottom+12;
    const rect=node.getBoundingClientRect();
    window.scrollBy({top:Math.max(0,Math.min(rect.top-top,rect.bottom+20-window.innerHeight)),behavior:'instant'});
    return new Promise(resolve=>{
      let frame, last=performance.now(), progress=0;
      function resetClock() { last=performance.now(); }
      function finish() {
        cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange',resetClock);
        node.removeEventListener('click',tap);
        node.classList.remove('reading-now');
        button.remove();
        resolve();
      }
      function tap(event) {
        if (event.target===button || window.getSelection()?.isCollapsed!==false) finish();
      }
      function tick(now) {
        if (token!==state.token || speedSetting()==='skip') return finish();
        const ms=Math.max(0,Math.min(100,now-last));
        last=now;
        if (!document.hidden && !$('dialog[open]')) progress+=ms/(speedSetting()==='fast'?normal/8:normal);
        if (progress>=1) return finish();
        frame=requestAnimationFrame(tick);
      }
      node.addEventListener('click',tap);
      document.addEventListener('visibilitychange',resetClock);
      frame=requestAnimationFrame(tick);
    });
  }

  function updateLifeHead() {
    var run = state.run; if (!run) return;
    var R = D.realms[Math.min(run.realm, 9)];
    library.sides(run);
    $("#life-name").textContent = run.name;
    $("#life-realm").textContent = R.name;
    $("#life-age").textContent = Math.floor(run.age) + " 岁";
  }

  function appendEntry(e) {
    if (!e) return;
    var box = $("#life-log");
    const text=esc(library.withOdds(e.text,e.oddsText));
    var d;
    switch (e.type) {
      case "realm":
        d = el("div", "log-realm",
          '<div class="lr-n">第' + CN_NUM[e.realm] + "转</div>" +
          '<div class="lr-s">' + esc(e.sub) + "　·　" + e.age + " 岁</div>");
        break;
      case "event":
        if (e.prologue) {
          d=el('div','log-event prologue','<div class="le-t">'+esc(e.title)+'</div>');
          const body=el('div','le-x');
          for (let i=0;i<e.prologue.length;i+=2) {
            const paragraph=el('p');
            paragraph.textContent=e.prologue.slice(i,i+2).join('');
            body.appendChild(paragraph);
          }
          d.appendChild(body);
          break;
        }
        d = el("div", "log-event " + (e.tone || "") + (e.mascot ? " egg" : ""),
          '<div class="le-t">' + (e.mascot ? mascotSVG("inline") : "") + esc(e.title) + (e.great ? '<span class="great">大成</span>' : "") + "</div>" +
          '<div class="le-x">' + text + "</div>" +
          (e.result ? '<div class="le-r">' + esc(e.result) + "</div>" : "") + (e.delta ? chipsHTML(e.delta) : ""));
        break;
      case "narr":
        d = el("div", "log-narr", "<span>旁白</span>" + text);
        break;
      case "bt":
      case "result":
        d = el("div", "log-bt " + (e.tone || "") + (e.major ? " major " + e.major : "") + (e.delta ? " has-d" : ""),
          e.delta ? '<span class="bt-x">' + text + "</span>" + chipsHTML(e.delta) : text);
        break;
      case "seclude":
        d = el("div", "log-seclude", "<span>闭关</span>" + esc(e.text));
        break;
      case "revive":
        d = el("div", "log-revive", '<span class="cicada">蝉</span>' + esc(e.text));
        break;
      case "choice":
        d = el("div", "log-choice", '<div class="lc-k">抉 择</div><div class="le-t">' + esc(e.title) + '</div><div class="le-x">' + text + "</div>");
        break;
      case "chosen":
        d = el("div", "log-chosen" + (e.sign !== undefined ? " sign" : ""), "<b>" + esc(e.label) + "</b>" + esc(e.text) + (e.delta ? chipsHTML(e.delta) : ""));
        if (e.sign !== undefined) d.dataset.rarity = e.sign;
        break;
      case "end":
        d = el("div", "log-end" + (e.nine ? " nine" : ""), '<span>' + (e.nine ? "大道已成" : "命数已尽") + "</span>" + esc(e.name));
        break;
      default:
        return;
    }
    if (e.rewound) d.classList.add("rewound");
    box.appendChild(d);
    requestAnimationFrame(function () { d.classList.add("in"); });
    if (!e.prologue && speedSetting() !== "skip") d.scrollIntoView({ block: "end", behavior: reducedMotion() ? "auto" : "smooth" });
    return d;
  }

  async function waitForReading(token) {
    while(token===state.token) {
      const dialog=$("dialog[open]");
      if(!dialog)break;
      await new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
    }
  }
  async function playLoop(token) {
    var run = state.run;
    var rec;
    while (token === state.token && !run.done) {
      if ($("dialog[open]")) { await waitForReading(token); continue; }
      var entries;
      var before = Object.assign({}, run.stats), realmBefore = run.realm;
      if (run.pending) {
        var idx = await askChoice(run, token);
        if (token !== state.token || idx === null) return;
        before = Object.assign({}, run.stats);
        entries = Core.choose(run, idx, rng);
      } else {
        entries = Core.advance(run, rng);
      }
      entries = stageEntries(run, entries, before, realmBefore);
      // 终局与写档在同一个任务内完成。日志、按钮和演出只负责展示。
      if (run.done) {
        run.title = Core.makeTitle(run, visualRng);
        state.snap = Core.snapshot(run, visualRng);
        rec = Store.record(run, state.snap);
        showStorageNotice();
      }
      for (var i = 0; i < entries.length; i++) {
        if ($("dialog[open]")) await waitForReading(token);
        if (token !== state.token) return;
        if (entries[i].type === "revive") {
          var nodes = $$("#life-log > div");
          for (var j = nodes.length - 1; j >= 0; j--) {
            nodes[j].classList.add("rewound");
            if (nodes[j].classList.contains("log-realm")) break;
          }
        }
        if (entries[i].major === "ascend") ascendShow("ascend");
        appendEntry(entries[i]);
        updateLifeHead();
        var dl = pauseFor(entries[i]);
        if (dl) await sleep(dl);
      }
    }
    if (token !== state.token) return;
    onRunDone(run, state.snap, rec, token);
    setTimeout(function () {
      if (token !== state.token || state.screen !== "life") return;
      var sc = document.scrollingElement || document.documentElement;
      sc.scrollTop = sc.scrollHeight;
    }, 30);
  }

  function askChoice(run, token) {
    return new Promise(function (resolve) {
      var c = run.pending;
      var panel = $("#choice-panel");
      $("#choice-title").textContent = c.title;
      $(".choice-k").textContent = c.danger?"生 死 有 险":c.more?"听 天 由 命":c.extra?"意 外 之 缘":"如 何 抉 择";
      var box = $("#choice-opts"); box.innerHTML = "";
      function settle(idx) {
        if (state.finishChoice !== settle) return;
        state.finishChoice = null;
        panel.classList.remove("open");
        panel.inert = true;
        $("#scr-life").classList.remove("choosing");
        resolve(idx);
      }
      state.finishChoice = settle;
      c.options.forEach(function (o, i) {
        var b=el("button","btn choice-btn"+(o.listen?" listen":"")+(o.sign?" sign":""),
          '<span>'+esc(o.label)+'</span>'+(o.hint?'<small>'+esc(library.withOdds(o.hint,o.oddsText))+'</small>':''));
        b.type="button";
        if(o.sign) b.dataset.rarity=o.tier;
        b.addEventListener("click", function () { settle(i); });
        box.appendChild(b);
      });
      panel.inert = false;
      panel.classList.add("open");
      $("#scr-life").classList.add("choosing");
      box.firstElementChild.focus({ preventScroll: true });
      function alignQuestion() {
        if (token !== state.token || state.finishChoice !== settle) return;
        var last = $("#life-log").lastElementChild;
        if (!last) return;
        var gap = last.getBoundingClientRect().bottom - (window.innerHeight - panel.offsetHeight) + 14;
        if (gap > 0) window.scrollBy({top:gap,behavior:"auto"});
      }
      alignQuestion();
      requestAnimationFrame(alignQuestion);
    });
  }

  function onRunDone(run, snap, rec, token) {
    var btn = $("#life-end-btn");
    $("#life-foot").classList.add("show");
    var used = false;
    btn.onclick = async function () {
      if (used || token !== state.token || state.screen !== "life") return;
      used = true;
      if (run.cause === "nine" && !reducedMotion() && speed!=="skip") await playNine(snap);
      if (token === state.token) showEnding(snap, rec);
    };
    const nine=run.cause==="nine";
    btn.textContent=nine?"天 地 异 象":"盖 棺 定 论";
    function finishWhenReady() {
      if(used || token!==state.token || state.screen!=="life") return;
      const dialog=$("dialog[open]");
      if(dialog) {
        dialog.addEventListener("close",finishWhenReady,{once:true});
        return;
      }
      btn.focus({preventScroll:true});
      if(nine)btn.click();
    }
    if(nine) setTimeout(finishWhenReady,speed==="skip"?300:1400);
    else finishWhenReady();
  }

  /* ---------- 九转演出 ---------- */
  function playNine(snap) {
    return new Promise(function (resolve) {
      var ov = $("#nine");
      var en = Core.ending(snap.ending);
      var isMo = snap.ending === "nine_mo" || (snap.title || "").indexOf("魔尊") >= 0;
      ov.className = "nine-ov " + (isMo ? "mo" : "xian");
      ov.innerHTML = '<div class="nine-ink"></div><div class="nine-ink b"></div>' +
        '<div class="nine-rays"></div>' +
        '<div class="nine-words">' + "九转成尊".split("").map(function (c, i) {
          return '<span style="animation-delay:' + (0.9 + i * 0.5) + 's">' + c + "</span>";
        }).join("") + "</div>" +
        '<div class="nine-title">' + esc(snap.title) + "</div>" +
        '<div class="nine-ending">' + esc(en.name) + "</div>" +
        '<div class="nine-seal">' + sealHTML(snap.seal) + "</div>" +
        '<button type="button" class="nine-tap">轻触继续</button>';
      ov.showModal();
      requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add("play"); }); });
      var ready = false, closing = false;
      var timer = setTimeout(function () { ready = true; }, 4200);
      function leave() {
        if (closing) return;
        closing = true;
        clearTimeout(timer);
        ov.classList.add("out");
        setTimeout(function () {
          ov.close(); ov.onclick = ov.oncancel = null;
          ov.className = "nine-ov"; ov.innerHTML = ""; resolve();
        }, 600);
      }
      ov.oncancel = function (e) { e.preventDefault(); leave(); };
      ov.onclick = function (e) {
        if (!ready && e.detail !== 0) { ov.classList.add("fastfwd"); ready = true; return; }
        leave();
      };
    });
  }

  function sealHTML(text) {
    var t = (text || "命格").slice(0, 4);
    return '<div class="seal s' + t.length + '">' + t.split("").map(function (c) { return "<i>" + esc(c) + "</i>"; }).join("") + "</div>";
  }

  /* ---------- 结局页 ---------- */
  function showEnding(snap, rec) {
    show("ending");
    var en = Core.ending(snap.ending);
    $("#end-tag").textContent = (rec && rec.newEnding ? "新 · " : "") + (en.hidden ? "隐藏结局" : "结局");
    $("#end-name").textContent = en.name;
    $("#end-name").classList.toggle("long", en.name.length > 7);
    $("#end-seal").innerHTML = sealHTML(snap.seal);
    $("#end-who").innerHTML = "<b>" + esc(snap.name) + "</b>　号「" + esc(snap.title) + "」";
    $("#end-meta").innerHTML = "<span>" + esc(D.realms[Math.min(snap.realm, 9)].name) + "</span><span>" + esc(Core.ageLabel(snap)) + "</span><span>评 · " + esc(snap.rank) + "</span>";
    $("#end-text").textContent = snap.endText;
    $("#end-comment").textContent = snap.comment;
    var s = rec ? rec.save : Store.load();
    $("#end-progress").textContent = "图鉴 " + Object.keys(s.codex).length + " / " + D.endings.length +
      (s.souls > 0 ? "　·　残魂 " + s.souls + " 缕" : "");
    var token = state.token;
    function whileHere(fn, ms) {
      setTimeout(function () {
        if (token === state.token && state.screen === "ending" && state.snap === snap) fn();
      }, ms);
    }
    library.ending(snap,rec);
    $("#end-name").tabIndex=-1;
    $("#end-name").focus({preventScroll:true});
    // 成就提示放到屏幕下方、晚一点出现，不压结局名。完整清单在「此生拾遗」。
    if (rec.newAch.length) whileHere(function () {
      toast(rec.newAch.length > 1 ? "新得成就 " + rec.newAch.length + " 项 · 见此生拾遗" : "成就 · " + rec.newAch[0].name, "low");
    }, snap.mascot && reducedMotion() ? 3700 : 1800);
    if (snap.mascot) whileHere(mascotWalk, 1500);
  }

  /* ---------- 命格卡 ---------- */
  function wrapText(ctx, text, maxW) {
    var lines = [], line = "";
    Array.from(String(text || "")).forEach(function (ch) {
      if (ch === "\n") { lines.push(line); line = ""; return; }
      var t = line + ch;
      if (ctx.measureText(t).width > maxW && line) {
        if ("，。、；：！？」』）”".indexOf(ch) >= 0) { line = t; return; } // 标点不放行首
        lines.push(line); line = ch;
      } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawSeal(ctx, x, y, size, text, rot) {
    var t = (text || "命格").slice(0, 4).split("");
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = "#b3261e";
    var r = size * 0.07, h = size / 2;
    ctx.beginPath();
    ctx.moveTo(-h + r, -h);
    ctx.arcTo(h, -h, h, h, r); ctx.arcTo(h, h, -h, h, r);
    ctx.arcTo(-h, h, -h, -h, r); ctx.arcTo(-h, -h, h, -h, r);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f6efe2"; ctx.lineWidth = size * 0.03;
    ctx.strokeRect(-h + size * 0.07, -h + size * 0.07, size * 0.86, size * 0.86);
    ctx.fillStyle = "#f6efe2";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (t.length <= 2) {
      ctx.font = (size * 0.38) + "px " + FONT;
      if (t.length === 1) ctx.fillText(t[0], 0, 0);
      else { ctx.fillText(t[0], 0, -size * 0.2); ctx.fillText(t[1], 0, size * 0.2); }
    } else {
      ctx.font = (size * 0.31) + "px " + FONT;
      // 印文从右往左竖读：右列 t0 t1，左列 t2 t3
      var pos = [[0.2, -0.2], [0.2, 0.2], [-0.2, -0.2], [-0.2, 0.2]];
      if (t.length === 3) { pos = [[0.2, 0], [-0.2, -0.2], [-0.2, 0.2]]; }
      t.forEach(function (c, i) {
        if (t.length === 3 && i === 0) {
          ctx.save(); ctx.translate(pos[0][0] * size, 0); ctx.scale(1, 1.9); ctx.fillText(c, 0, 0); ctx.restore();
        } else ctx.fillText(c, pos[i][0] * size, pos[i][1] * size);
      });
    }
    ctx.globalCompositeOperation = "destination-out";
    var seed = Core.seeded(t.join("").charCodeAt(0) * 31 + t.length);
    for (var i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.2 + seed() * 0.6;
      ctx.beginPath();
      ctx.arc((seed() - 0.5) * size, (seed() - 0.5) * size, seed() * size * 0.022 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function cardNotes(snap) {
    const s=snap.story;
    if(!s) return snap.highlights;
    const lines=['天命 · '+M.destinies.find(x=>x.id===s.destiny).name+(s.defied?'（已逆命）':'')];
    if(s.changes.length) lines.push(...s.changes);
    if(s.chords.length) lines.push('共鸣 · '+s.chords.map(id=>M.chords.find(c=>c.id===id).name).join('、'));
    for(const bond of s.bonds) lines.push('故人 · '+bond.split('（')[0]);
    for(const choice of s.choices) lines.push('抉择 · '+choice);
    if(!s.choices.length && snap.highlights.length) lines.push(snap.highlights.at(-1));
    for(const echo of s.echoes) lines.push(echo.split('　')[0]);
    if(s.rolls) lines.push('听天由命 '+s.rolls+' 次，最高 '+s.best+' 连');
    lines.push('副评 · '+s.reviews.join(' · '));
    return lines;
  }
  function drawCard(snap,legendary) {
    var W = 1080;
    // 先量一遍文字行数，按内容决定卡片高度，避免文字挤到页脚和印章上
    var mctx = document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    var hlAll=cardNotes(snap);
    if (!hlAll.length) hlAll=['平平淡淡，无甚可记'];
    // 限制异常导入文本的画布大小，完整原文在展开命书内保留。
    if(hlAll.length>92) hlAll=hlAll.slice(0,91).concat('余事详见完整命书');
    const aura=GZ.Legends.auras.find(a=>a.id===snap.story?.aura);
    const honor=GZ.Legends.titles.find(t=>t.id===snap.story?.title);
    mctx.font = "33px " + FONT;
    var hlLines = 0;
    hlAll.forEach(function (h) { hlLines += Math.min(2, wrapText(mctx, h, W - 300).length); });
    mctx.font = "32px " + FONT;
    var bodyN = Math.min(8, wrapText(mctx, snap.endText, W - 260).length);
    mctx.font = "31px " + FONT;
    var comN = Math.min(2, wrapText(mctx, snap.comment, W - 340).length);
    var H = Math.max(1600, 942 + hlLines * 48 + 12 + 68 + 100 + 54 + 78 + bodyN * 48 + 14 + comN * 46 + 200);
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d",{willReadFrequently:true});
    var INK = "#231c16", SOFT = "#6b5d4f", FAINT = "#9b8b76", RED = "#b3261e";
    if(legendary) {
      INK='#32291d';
      RED=({ink:'#714317',bamboo:'#256455',moon:'#375980',fire:'#ad2716'})[aura?.id]||'#8e5017';
    }
    ctx.fillStyle = legendary?"#f4e5be":"#f2ead8"; ctx.fillRect(0, 0, W, H);
    if(legendary) {
      ctx.fillStyle='#2c241e';ctx.fillRect(0,0,W,58);ctx.fillRect(0,H-58,W,58);
      ctx.fillRect(0,0,58,H);ctx.fillRect(W-58,0,58,H);
      ctx.save();ctx.strokeStyle=RED;ctx.globalAlpha=0.2;
      for(var radius=192;radius<290;radius+=12) {
        ctx.beginPath();ctx.arc(W/2,320,radius,Math.PI*1.2,Math.PI*1.8);ctx.stroke();
      }
      ctx.restore();
      drawSeal(ctx,176,178,110,aura?.seal||'传奇',-0.06);
      drawSeal(ctx,W-176,178,110,'天命',0.06);
    }
    var seed = Core.seeded(parseInt(String(snap.id).slice(-6), 36) || 7);
    for (var i = 0; i < 6000; i++) {
      ctx.fillStyle = "rgba(110,85,50," + (seed() * 0.05) + ")";
      ctx.fillRect(seed() * W, seed() * H, seed() * 2.4, seed() * 2.4);
    }
    for (i = 0; i < 40; i++) { // 纸纤维
      ctx.strokeStyle = "rgba(120,95,60," + (0.03 + seed() * 0.04) + ")"; ctx.lineWidth = 1;
      var fx = seed() * W, fy = seed() * H;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + seed() * 40 - 20, fy + seed() * 40 - 20, fx + seed() * 60 - 30, fy + seed() * 60 - 30); ctx.stroke();
    }
    var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(120,88,48,.2)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 底部远山
    ctx.fillStyle = "rgba(35,28,22,.05)";
    ctx.beginPath(); ctx.moveTo(0, H - 300);
    ctx.bezierCurveTo(180, H - 420, 300, H - 280, 460, H - 360);
    ctx.bezierCurveTo(620, H - 450, 760, H - 300, 1080, H - 400);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.fillStyle = "rgba(35,28,22,.04)";
    ctx.beginPath(); ctx.moveTo(0, H - 220);
    ctx.bezierCurveTo(240, H - 300, 420, H - 200, 640, H - 260);
    ctx.bezierCurveTo(820, H - 310, 960, H - 220, 1080, H - 250);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    // 双线边框 + 角花
    ctx.strokeStyle = legendary?"#b58f52":INK; ctx.lineWidth = 5; ctx.strokeRect(50, 50, W - 100, H - 100);
    ctx.lineWidth = 1.5; ctx.strokeRect(66, 66, W - 132, H - 132);
    [[66, 66, 1, 1], [W - 66, 66, -1, 1], [66, H - 66, 1, -1], [W - 66, H - 66, -1, -1]].forEach(function (k) {
      ctx.beginPath(); ctx.moveTo(k[0] + k[2] * 36, k[1]); ctx.lineTo(k[0] + k[2] * 36, k[1] + k[3] * 36); ctx.lineTo(k[0], k[1] + k[3] * 36);
      ctx.lineWidth = 1.5; ctx.stroke();
    });

    ctx.textBaseline = "alphabetic"; ctx.textAlign = "center";
    ctx.fillStyle = RED; ctx.font = "32px " + FONT;
    ctx.fillText(legendary?"传 奇 · 命 格":"命　　格", W / 2, 150);
    ctx.fillStyle = INK; ctx.font = "104px " + FONT;
    ctx.fillText(snap.name, W / 2, 272,legendary?740:845);
    ctx.fillStyle = SOFT; ctx.font = "40px " + FONT;
    ctx.fillText("号　" + snap.title + (honor?"　·　"+honor.name:""), W / 2, 336,835);

    function rule(y, mid) {
      ctx.strokeStyle = "rgba(35,28,22,.4)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(116, y); ctx.lineTo(W - 116, y); ctx.stroke();
      if (mid) { ctx.save(); ctx.fillStyle = RED; ctx.translate(W / 2, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); }
    }
    function heading(txt, y) {
      ctx.textAlign = "left"; ctx.fillStyle = RED; ctx.font = "34px " + FONT;
      ctx.fillText("〔 " + txt + " 〕", 112, y);
    }
    rule(384, true);
    heading("开 局", 452);
    ctx.font = "36px " + FONT;
    var y = 516;
    D.wheels.forEach(function (w, i) {
      var p = snap.picks[w.key]; if (!p) return;
      var original=snap.story&&Core.option(w.key,snap.story.initial[w.key]);
      var col = i % 2, row = Math.floor(i / 2);
      var x = col ? 590 : 130, yy = y + row * 62;
      ctx.fillStyle = FAINT; ctx.font = "28px " + FONT; ctx.textAlign = "left";
      ctx.fillText(p.label, x, yy);
      ctx.fillStyle = INK; ctx.font = "36px " + FONT;
      var v = p.sub ? (p.from ? p.from + "→" + p.name : p.name + "·" + p.sub) : p.name;
      if(original) v=w.key==='aptitude' && snap.story.body?snap.story.body:original.name;
      var lx = x + 30 * p.label.length + 18;
      var maxW = (col ? W - 120 : 560) - lx;
      ctx.fillText(v,lx,yy,Math.max(100,maxW));
    });
    y += Math.ceil(D.wheels.length / 2) * 62;
    ctx.fillStyle = SOFT; ctx.font = "28px " + FONT; ctx.textAlign = "left";
    ctx.fillText("春秋蝉余 " + snap.cicadasLeft + "/" + snap.cicadasMax + "　　正魔 " + (snap.align > 0 ? "+" : "") + snap.align + "　　" + Core.ageLabel(snap), 130, y);
    y += 46;
    rule(y, true); y += 68;
    heading("经 历", y); y += 64;
    ctx.font = "33px " + FONT; ctx.fillStyle = INK;
    hlAll.forEach(function (h) {
      wrapText(ctx, h, W - 300).slice(0, 2).forEach(function (ln, k) {
        if (!k) { ctx.save(); ctx.fillStyle = RED; ctx.translate(140, y - 11); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
        ctx.fillStyle = INK; ctx.fillText(ln, 166, y); y += 48;
      });
    });
    y += 12; rule(y, true); y += 68;
    heading("结 局", y);
    y += 100;
    // 结局名（左）+ 印章（右）
    ctx.textAlign = "left"; ctx.fillStyle = INK;
    var fsz = 74; ctx.font = fsz + "px " + FONT;
    while (ctx.measureText(snap.endingName).width > W - 130 - 330 && fsz > 40) { fsz -= 4; ctx.font = fsz + "px " + FONT; }
    ctx.fillText(snap.endingName, 130, y,630);
    drawSeal(ctx, W - 230, y - 40, 170, snap.seal, -0.08);
    y += 54;
    ctx.font = "30px " + FONT; ctx.fillStyle = RED;
    ctx.fillText(D.realms[snap.realm].name+"　评 · " + snap.rank, 132, y,610);
    y += 78;
    ctx.fillStyle = INK; ctx.font = "32px " + FONT;
    var bodyLines = wrapText(ctx, snap.endText, W - 260);
    var room = bodyN;
    if (bodyLines.length > room) { bodyLines = bodyLines.slice(0, room); bodyLines[room - 1] = bodyLines[room - 1].slice(0, -1) + "……"; }
    bodyLines.forEach(function (ln) { ctx.fillText(ln, 130, y); y += 48; });
    y += 14;
    ctx.fillStyle = SOFT; ctx.font = "31px " + FONT; ctx.textAlign = "right";
    wrapText(ctx, snap.comment, W - 340).slice(0, 2).forEach(function (ln, k, arr) {
      ctx.fillText((k === 0 ? "「" : "") + ln + (k === arr.length - 1 ? "」" : ""), W - 130, y); y += 46;
    });
    // 页脚：书名 + 日期 + 小彩蛋
    ctx.textAlign = "left"; ctx.fillStyle = FAINT; ctx.font = "27px " + FONT;
    ctx.fillText("蛊真人 · 仙尊大转盘", 112, H - 120);
    ctx.fillText(fmtDate(snap.date), 112, H - 82);
    ctx.textAlign = "right"; ctx.fillStyle = FAINT; ctx.font = "24px " + FONT;
    ctx.fillText("橙色小蛊监制", W - 200, H - 82);
    drawMascot(ctx, W - 188, H - 114, 2.6);
    return cv;
  }
  UI._drawCard = drawCard;

  var cardRequest = 0;
  function openCard(snap,alternate) {
    var m=$("#card-modal");
    const legendary=alternate===undefined?!!snap.story?.legendary:!!alternate;
    const style=$("#card-style");
    style.hidden=!snap.story;
    style.textContent=legendary?"切换至素纸":"切换至传奇";
    style.onclick=()=>openCard(snap,!legendary);
    library.favorite(snap,$('#card-favorite'));
    $("#story-fold").open=false;
    $("#card-story").innerHTML=library.story(snap);
    if(!m.open) m.showModal();
    $(".card-box").scrollTop=0;
    $("#card-img").removeAttribute("src");
    $("#card-dl").removeAttribute("href");
    var cardToken = ++cardRequest;
    fontsReady().then(function () {
      if (!m.open || cardToken !== cardRequest) return;
      var url;
      try { url = drawCard(snap,legendary).toDataURL("image/png"); } catch (e) { m.close(); toast("命格卡生成失败"); return; }
      $("#card-img").src = url;
      var a = $("#card-dl");
      a.href = url;
      a.setAttribute("download", (legendary?"传奇命格卡-":"命格卡-") + snap.name + "-" + snap.endingName.replace(/\s/g, "") + ".png");
    });
  }

  /* ---------- 图鉴 ---------- */
  function renderCodex(tab) {
    tab = tab || "endings";
    $$(".tab").forEach(function (t) {
      t.classList.toggle("on", t.dataset.tab === tab);
      t.setAttribute('aria-pressed',String(t.dataset.tab===tab));
    });
    var s = Store.load();
    showStorageNotice();
    var box = $("#codex-body"); box.innerHTML = "";
    var got = Object.keys(s.codex).length;
    $("#codex-count").innerHTML = "<b>" + got + "</b><small>/ " + D.endings.length + "</small>";
    $("#codex-sub").textContent = "已收集 " + got + "/" + D.endings.length + "　·　成就 " + Object.keys(s.ach).length + "/" + D.achievements.length + "　·　已历 " + s.totalRuns + " 世";
    $("#codex-bar").style.width = (got / D.endings.length * 100) + "%";
    if (tab === "endings") {
      var grid = el("div", "codex-grid");
      D.endings.forEach(function (en, idx) {
        var c = s.codex[en.id];
        var it = el("button", "slip" + (c ? " lit" : "") + (en.hidden ? " hidden" : ""));
        it.type = "button";
        var no = '<span class="slip-no">' + (idx + 1 < 10 ? "0" : "") + (idx + 1) + "</span>";
        if (c) {
          it.innerHTML = no + '<span class="slip-seal">' + sealHTML(en.seal) + "</span>" +
            '<span class="slip-name">' + esc(en.name) + "</span>" +
            '<span class="slip-date">' + fmtDate(c.first) + (c.count > 1 ? "　×" + c.count : "") + "</span>";
          it.addEventListener("click", function () { if (c.card) openCard(c.card); else toast("这条记录的命格卡已损坏"); });
        } else {
          it.innerHTML = no + '<span class="slip-q">？？？</span>' + (en.hidden ? '<span class="slip-hint">' + esc(en.hint || "隐藏结局") + "</span>" : "");
          it.disabled = true;
        }
        grid.appendChild(it);
      });
      box.appendChild(grid);
    } else library.tab(tab,box,s);
  }

  /* ---------- 小工具 ---------- */
  var toastTimer = null;
  function toast(msg, kind) {
    var t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    t.classList.toggle("low", kind === "low");
    t.classList.toggle("mascot-line", kind === "mascot");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, kind === "low" ? 2600 : 1900);
  }
  function confirmBox(msg, onYes) {
    var m = $("#confirm");
    $("#confirm-msg").textContent = msg;
    $("#confirm-yes").onclick = function () { m.close(); onYes(); };
    $("#confirm-no").onclick = function () { m.close(); };
    m.showModal();
    $("#confirm-no").focus();
  }

  function showStorageNotice() {
    var status = Store.status();
    var bar = $("#save-notice");
    bar.hidden = !status.notice;
    bar.textContent = status.notice;
    $("#btn-original").hidden = !status.damaged;
  }

  function downloadSave(raw, name) {
    var link = document.createElement("a");
    var url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
    link.href = url;
    link.download = name + "-" + Date.now() + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }

  async function importFile(file) {
    const request=++state.importRequest;
    const current=()=>request===state.importRequest && state.screen==="codex";
    if (!file) return;
    if (file.size > 16 * 1024 * 1024) { toast("存档文件过大，请选择 16 MB 以内的备份"); return; }
    var raw, backup;
    try {
      raw = await file.text();
      if (!current() || $("dialog[open]")) return;
      backup = Store.parseBackup(raw);
    } catch (e) { if(current()) toast("文件损坏或版本不符，未改动存档"); return; }
    var warning = Store.status().damaged ? "将替换异常原文，建议先导出原文。" : "将覆盖当前存档，请先备份。";
    confirmBox("导入 " + backup.totalRuns + " 世、" + Object.keys(backup.codex).length + " 个结局？" + warning, function () {
      if (!current()) return;
      if (!Store.importBackup(raw)) { toast("写入失败，已保留当前存档"); return; }
      renderSpeed(backup.settings.speed);
      library.applyStyle(backup.settings);
      renderCodex("endings");
      toast("存档已导入");
    });
  }

  function openOdds() {
    var w = wheelState.wheel;
    if (!w || !library.showOdds) return;
    $("#odds-title").textContent = w.label + " · 抽取概率";
    var list = $("#odds-list");
    list.innerHTML = "";
    w.options.forEach(function (o) {
      var row = el("div", "odds-row");
      var value = el("span");
      row.textContent = o.name;
      value.textContent = library.wheelPercent(w,o);
      row.appendChild(value);
      list.appendChild(row);
    });
    $("#odds-modal").showModal();
    $(".odds-box").scrollTop = 0;
  }

  /* ---------- 卷外落款。只有这次打开期间的水纹和题字。 ---------- */
  function tapWater(lake, event) {
    if (reducedMotion()) return;
    const box = lake.getBoundingClientRect();
    const ring = el('span', 'water-ring');
    ring.style.left = (event.detail ? event.clientX - box.left : box.width / 2) + 'px';
    ring.style.top = (event.detail ? event.clientY - box.top : box.height * .38) + 'px';
    ring.addEventListener('animationend', () => ring.remove(), {once:true});
    lake.appendChild(ring);
  }

  function bindNightScroll() {
    const seal = $('#home-seal'), scroll = $('#night-scroll'), lake = $('#night-lake');
    const verse = $$('[data-verse-step]', scroll);
    const stars = $$('.night-star', scroll), status = $('.night-status', scroll);
    const points = $('.night-sky polyline', scroll).points;
    const letters = stars.map(star => star.textContent).join('、');
    stars.forEach((star,i) => {
      star.style.left = points[i].x + '%';
      star.style.top = points[i].y + '%';
      star.style.setProperty('--i',i);
    });
    let taps = 0, timer;
    function resetSeal() {
      taps = 0;
      clearTimeout(timer);
      seal.classList.remove('star-glint');
      seal.removeAttribute('aria-description');
    }
    function resetLake() {
      scroll.dataset.tide = '0';
      verse.forEach(part => { part.hidden = true; });
      status.textContent = '';
      $$('.water-ring', lake).forEach(ring => ring.remove());
    }
    seal.addEventListener('click', () => {
      clearTimeout(timer);
      seal.classList.remove('thump'); void seal.offsetWidth; seal.classList.add('thump');
      taps++;
      if (taps === 6) {
        resetSeal();
        clearSceneEffects();
        resetLake();
        scroll.showModal();
        return;
      }
      if (taps === 5) {
        mascotWalk();
        seal.classList.add('star-glint');
        seal.setAttribute('aria-description','印角还有一点星光');
      }
      // 保留原先的五连叩。第五下后，可看完小蛊的台词再继续。
      timer = setTimeout(resetSeal, taps === 5 ? sealWindow : 1200);
    });
    document.addEventListener('click', e => {
      if (taps && !seal.contains(e.target) && !e.target.closest('.mascot-walk')) resetSeal();
    }, true);
    document.addEventListener('visibilitychange', resetSeal);
    lake.addEventListener('click', e => {
      tapWater(lake, e);
      const n = Number(scroll.dataset.tide);
      if (n >= verse.length) return;
      verse[n].hidden = false;
      scroll.dataset.tide = String(n+1);
      status.textContent = verse[n].innerText + (n === verse.length-1
        ? '五颗星依次写着 ' + letters + '，旁有小印六·三。'
        : '第' + CN_NUM[n+1] + '道水纹。');
    });
    for (const button of [seal,lake]) {
      button.addEventListener('keydown', e => {
        if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
      });
    }
    scroll.addEventListener('close', () => {
      if (scroll.open) return;
      resetLake();
      if (state.screen === 'home' && !$('dialog[open]')) seal.focus({preventScroll:true});
    });
  }

  /* ---------- 绑定 ---------- */
  function goHome() {
    if (state.screen === "life" && state.run && !state.run.done) {
      confirmBox("此世尚未走完，就此放弃？（不会记录）", function () {
        state.token++;
        if (state.finishChoice) state.finishChoice(null);
        show("home"); renderHome();
      });
      return;
    }
    if (state.screen === "draw" && state.spinning) return;
    state.token++;
    show("home"); renderHome();
  }
  function init() {
    document.addEventListener("keydown",e=>{
      if (["Tab","Enter"," "].includes(e.key)) keyboard=true;
    },true);
    document.addEventListener("pointerdown",()=>{keyboard=false;},true);
    library.settings({show,renderSpeed});
    $('#settings-btn').addEventListener('click', clearSceneEffects);
    window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change', e => {
      if (e.matches) stopMascot?.();
    });
    $("#btn-start").addEventListener("click", startDraw);
    $("#btn-codex").addEventListener("click", function () { show("codex"); renderCodex("endings"); });
    $$(".tab").forEach(function (t) { t.addEventListener("click", function () { renderCodex(t.dataset.tab); }); });
    $$(".go-home").forEach(function (b) { b.addEventListener("click", goHome); });
    $("#btn-begin").addEventListener("click", startLife);
    $("#name-input").addEventListener("input", function () {
      state.name = this.value;
      state.nameEdited = true;
    });
    $("#btn-rename").addEventListener("click", function () {
      state.name = Core.randomName(state.picks.region.id, visualRng);
      $("#name-input").value = state.name; state.nameEdited = false;
    });
    $("#stage").addEventListener("click", function () {
      if (state.spinning && finishSpin) finishSpin();
      else if ($("#draw-actions .spin-btn")) doSpin();
    });
    $$(".speed-btn").forEach(function (b) { b.addEventListener("click", function () { setSpeed(b.dataset.speed); }); });
    renderSpeed(Store.load().settings.speed);
    $("#btn-card").addEventListener("click", function () { if (state.snap) openCard(state.snap); });
    $("#btn-again").addEventListener("click", startDraw);
    $("#btn-end-codex").addEventListener("click", function () { show("codex"); renderCodex("endings"); });
    $("#card-close").addEventListener("click", function () { $("#card-modal").close(); });
    $("#btn-odds").addEventListener("click", openOdds);
    $("#odds-close").addEventListener("click", function () { $("#odds-modal").close(); });
    $$(".modal").forEach(function (m) {
      m.addEventListener("click", function (e) { if (e.target === m) m.close(); });
    });
    $("#btn-export").addEventListener("click", function () {
      downloadSave(JSON.stringify(Store.load()), "仙尊大转盘-V2-存档");
    });
    $("#btn-original").addEventListener("click", function () {
      if (Store.original() !== null) downloadSave(Store.original(), "仙尊大转盘-异常原文");
    });
    $("#btn-import").addEventListener("click", function () { $("#save-file").click(); });
    $("#save-file").addEventListener("change", function () {
      var file = this.files[0];
      this.value = "";
      importFile(file);
    });
    $("#btn-reset").addEventListener("click", function () {
      state.importRequest++;
      confirmBox("清空 V2 的往世、珍藏、图鉴、成就、装扮、生涯和残魂？稳定版会保留。此举不可撤销。", function () {
        if (!Store.clear()) { toast("清空失败，原存档仍保留"); return; }
        renderSpeed("normal"); library.applyStyle(Store.load().settings); renderCodex("endings"); toast("前尘尽散");
      });
    });
    bindNightScroll();
    $("#codex-mascot").innerHTML = mascotSVG("sleepy");
    $("#codex-mascot").addEventListener("click", mascotWalk);
    renderHome();
    show("home");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof window !== "undefined" ? window : globalThis);
