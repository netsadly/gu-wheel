/* =====================================================================
 * 蛊真人 · 仙尊大转盘 —— 游戏逻辑
 *   回合与检定核心。存档、界面和各玩法规则在同目录的独立脚本中。
 * ===================================================================== */
(function (global) {
  'use strict';
  var D = global.GZ_DATA;
  var GZ = global.GZ = global.GZ || {};

  /* ================================================================
   * Core
   * ============================================================== */
  var Core = GZ.Core = {};

  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
  function pickWeighted(list, rng, wf) {
    wf = wf || function (o) { return o.weight; };
    var total = 0, i;
    for (i = 0; i < list.length; i++) total += Math.max(0, wf(list[i]) || 0);
    if (total <= 0) return list.length ? list[0] : null;
    var r = rng() * total;
    for (i = 0; i < list.length; i++) {
      r -= Math.max(0, wf(list[i]) || 0);
      if (r < 0) return list[i];
    }
    return list[list.length - 1];
  }
  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  Core.clamp = clamp; Core.pick = pick; Core.pickWeighted = pickWeighted;

  // 可复现的随机数（测试用）
  Core.seeded = function (seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  Core.wheel = function (key) {
    for (var i = 0; i < D.wheels.length; i++) if (D.wheels[i].key === key) return D.wheels[i];
    return null;
  };
  Core.option = function (key, id) {
    var w = Core.wheel(key); if (!w) return null;
    for (var i = 0; i < w.options.length; i++) if (w.options[i].id === id) return w.options[i];
    return null;
  };
  Core.ending = function (id) {
    for (var i = 0; i < D.endings.length; i++) if (D.endings[i].id === id) return D.endings[i];
    return null;
  };

  /** 抽一个转盘，返回 {id, name, sub?} */
  Core.rollWheel = function (key, rng, deferBody) {
    var w = key==='body' ? GZ.Mandate.bodyWheel : Core.wheel(key);
    var o = pickWeighted(w.options, rng);
    var res = { id: o.id, name: o.name };
    if (!deferBody && o.sub && o.sub.length) res.sub = pick(o.sub, rng);
    return res;
  };

  Core.randomName = function (regionId, rng) {
    var N = D.names;
    var sur = (N.surnames[regionId] && N.surnames[regionId].length) ? N.surnames[regionId] : ["无名"];
    var g = pick(N.given1, rng);
    if (rng() < 0.65) g += pick(N.given2, rng);
    return pick(sur, rng) + g;
  };

  // ---------- 条件判断 ----------
  var PICK_KEYS = ["region", "gender", "aptitude", "identity", "path", "gu", "fate"];
  function cond(run, when) {
    if (!when) return true;
    for (var i = 0; i < PICK_KEYS.length; i++) {
      var k = PICK_KEYS[i];
      if (when[k] && (!run.picks[k] || when[k].indexOf(run.picks[k].id) < 0)) return false;
    }
    if (when.flag && !run.flags[when.flag]) return false;
    if (when.notFlag && run.flags[when.notFlag]) return false;
    if (when.alignMax !== undefined && run.stats.align > when.alignMax) return false;
    if (when.alignMin !== undefined && run.stats.align < when.alignMin) return false;
    return true;
  }
  Core.cond = cond;

  function inRealm(r, range) { return !range || (r >= range[0] && r <= range[1]); }

  function applyFx(run, fx, flags) {
    if (fx) for (var k in fx) {
      if (!fx.hasOwnProperty(k)) continue;
      if (run.stats[k] === undefined) run.stats[k] = 0;
      run.stats[k] += fx[k];
    }
    run.stats.guard = clamp(run.stats.guard, 0, 0.6);
    run.stats.align = clamp(run.stats.align, -100, 100);
    if (flags) for (var i = 0; i < flags.length; i++) run.flags[flags[i]] = true;
  }

  Core.applyFx = applyFx;
  Core.fill = fill;
  function fill(run, str, context) {
    var rng = run.textRng;
    context = context || {};
    if (!str) return "";
    var region = run.picks.region.id;
    return str.replace(/\{(\w+)\}/g, function (m, k) {
      switch (k) {
        case "name": return run.name;
        case "region": return run.picks.region.name;
        case "path": return run.picks.path.name;
        case "gu": return run.picks.gu.name;
        case "age": return String(Math.floor(run.age));
        case "person": return context.person || (context.person = Core.randomName(region, rng));
        case "foe": return context.foe || (context.foe = pick(D.names.foes, rng));
        case "place":
          var places = D.names.scenePlaces[context.scene] || D.names.places;
          return context.place || (context.place = pick(places[region] || ["某地"], rng));
        default: return m;
      }
    });
  }

  function narr(run, tag, force) {
    var rng = run.inkRng;
    var pool = GZ.Story.voice(run, tag);
    if (!pool || !pool.length) return null;
    if (!force && rng() > D.balance.narrationChance) return null;
    // 尽量不和本局最近用过的句子重复
    var tries = 0, s;
    do { s = pick(pool, rng); tries++; } while (run.usedNarr[s] && tries < 6);
    run.usedNarr[s] = true;
    return { type: "narr", text: s };
  }

  // ---------- 新的一局 ----------
  /**
   * picks: {region:{id,name}, gender:..., aptitude:{id,name,sub?}, identity, path, gu, fate}
   * opts:  {name, souls, cicadasLeft, cicadasMax}
   */
  Core.newRun = function (picks, opts, rng) {
    opts = opts || {};
    var B = D.balance;
    var stats = {};
    for (var k in D.statBase) stats[k] = D.statBase[k];
    stats.zz = 0; // 资质由资质转盘直接给出
    // 每局只取一次文本种子。之后增删旁白、占位符都不会改变检定序列。
    var textRng = Core.seeded(Math.floor(rng() * 4294967296));
    var run = {
      textRng: textRng,
      picks: Object.assign({}, picks), name: opts.name || Core.randomName(picks.region.id, textRng),
      stats: stats, flags: {}, realm: 1, age: B.startAge,
      log: [], highlights: [], usedOnce: {}, usedChoice: {}, usedNarr: {},
      choiceAt: {}, choices: [], plan: null, pending: null,
      done: false, ending: null, cause: null, endText: "",
      reviveLeft: 0, revived: false,
      souls: opts.souls || 0,
      cicadasLeft: opts.cicadasLeft === undefined ? B.springCicadas : opts.cicadasLeft,
      cicadasMax: opts.cicadasMax === undefined ? B.springCicadas : opts.cicadasMax,
      maxRealm: 1
    };
    for (var i = 0; i < PICK_KEYS.length; i++) {
      var key = PICK_KEYS[i];
      var o = Core.option(key, picks[key].id);
      if (!o) continue;
      applyFx(run, o.stats, o.flags);
    }
    if (run.flags.revive) run.reviveLeft = 1;
    // 体质与流派相合（如北冥冰魄体 + 冰雪道）
    var apt = Core.option("aptitude", picks.aptitude.id);
    var sb = apt && apt.subBonus && picks.aptitude.sub && apt.subBonus[picks.aptitude.sub];
    if (sb && (!sb.path || sb.path === picks.path.id)) {
      applyFx(run, sb.stats, sb.flags);
      run.subBonusText = sb.text || "";
    }
    // 残魂加成
    var S = B.soul;
    var soulBonus = Math.min(run.souls, S.maxSouls) * S.luckPerSoul;
    run.stats.luck += soulBonus;
    run.soulBonus = soulBonus;

    GZ.Mandate.init(run,opts,rng);
    run.initialStats=Object.assign({},stats);
    B.choiceRates.forEach(function (p,i) { run.choiceAt[i+1]=rng()<p; });
    if (!run.choiceAt[1]) run.choiceAt[2]=true;
    return run;
  };

  /** 开局点评（给 UI 用） */
  Core.openingLines = function (run) {
    var out = [], a = run.picks.aptitude.id;
    var tag = a === "tenjue" ? "start_tenjue" : a === "jia" ? "start_jia" : a === "ding" ? "start_ding" : "start_mid";
    out.push(narr(run, tag, true));
    if (run.picks.identity.id === "modao") out.push(narr(run, "start_demon", true));
    if (["chunqiu", "xiwang"].indexOf(run.picks.gu.id) >= 0) out.push(narr(run, "start_rare_gu", true));
    if (run.subBonusText) out.push({ type: "narr", text: run.subBonusText });
    if (run.soulBonus > 0) out.push(narr(run, "start_soul", true));
    return out.filter(Boolean).concat(run.life.opening);
  };

  // ---------- 推进 ----------
  function realmLimit(run) { return D.realms[run.realm].lifespan + run.stats.life; }

  function planRealm(run, rng) {
    var r = run.realm, R = D.realms[r], B = D.balance;
    var entries = [{ type: "realm", realm: r, title: R.name, sub: R.essence, age: Math.floor(run.age) }];
    if (run.replayPlan) {
      run.plan = { list: run.replayPlan, i: 0 };
      run.replayPlan = null;
      return entries;
    }
    // 每转的同一事件只有一份场景信息。春秋蝉回溯后仍是原来的人和地点。
    run.scenes = Object.create(null);
    var S=GZ.Story, prelude=S.startRealm(run,rng);
    // 本转序幕先宣布局势，抽候选时就采用新局势。真正播出时才入账，便于整转回溯。
    const world=prelude.find(item=>item.world)?.world || S.world(run);
    const eligible=item=>S.eligible(run,item,world?.id);
    const weight=item=>S.weight(run,item,world);
    var list = [], pool = [];
    D.events.forEach(function (ev) {
      if (!inRealm(r, ev.realms) || !eligible(ev)) return;
      if (ev.once && run.usedOnce[ev.id]) return;
      if (ev.forced) list.push(ev); else pool.push(ev);
    });
    var n = pickWeighted(B.eventsPerRealm, rng, function (x) { return x[1]; })[0];
    for (var i = 0; i < n && pool.length; i++) {
      var ev = pickWeighted(pool, rng, weight);
      list.push(ev);
      pool.splice(pool.indexOf(ev), 1);
    }
    shuffle(list, rng);
    if (run.choiceAt[r]) {
      var cands = D.choices.filter(function (c) {
        return !c.special && inRealm(r, c.realms) && !run.usedChoice[c.id] && eligible(c);
      });
      if (cands.length) {
        var c = pickWeighted(cands, rng, weight);
        var pos = Math.floor(rng() * (list.length + 1));
        list.splice(pos, 0, { choice: c });
      }
      run.choiceAt[r] = false; // 回溯时复用原计划，不额外抽题
    }
    // 特殊选择节点（如阴阳转生）：不占普通名额，按几率插入
    D.choices.forEach(function (c) {
      if (!c.special || run.usedChoice[c.id] || !inRealm(r, c.realms) || !cond(run, c.when)) return;
      if (rng() < (c.specialChance === undefined ? 1 : c.specialChance)) {
        list.splice(Math.floor(rng() * (list.length + 1)), 0, { choice: c });
      }
    });
    list = prelude.concat(list);
    run.plan = { list: list, i: 0 };
    // 计划中的事件定义只读。回溯复用题目与顺序，重新检定结果。
    if (run.reviveLeft > 0) {
      run.checkpoint = {
        list: list, age: run.age, life:JSON.parse(JSON.stringify(run.life)),
        subBonusText:run.subBonusText, picks: Object.assign({}, run.picks),
        stats: Object.assign({}, run.stats), flags: Object.assign({}, run.flags),
        usedOnce: Object.assign({}, run.usedOnce), usedChoice: Object.assign({}, run.usedChoice),
        usedNarr: Object.assign({}, run.usedNarr), choices: run.choices.length,
        highlights: run.highlights.length, log: run.log.length
      };
    }
    return entries;
  }

  function score(run, check, pathBonus) {
    var sum = 0, w = 0;
    for (var k in check) { if (!check.hasOwnProperty(k)) continue; sum += (run.stats[k] || 0) * check[k]; w += check[k]; }
    var s = w > 0 ? sum / w : 0;
    if (pathBonus && pathBonus[run.picks.path.id]) s += pathBonus[run.picks.path.id];
    return s;
  }
  function successP(run, check, diff, pathBonus) {
    var B = D.balance;
    var p = 1 / (1 + Math.exp(-(score(run, check, pathBonus) - diff) / B.checkSpread));
    return clamp(p, B.successClamp[0], B.successClamp[1]);
  }
  function deathP(run, base) {
    var B = D.balance;
    var p = base * (B.realmDanger[run.realm] || 1) * (1 - (run.stats.luck - D.statBase.luck) * B.luckSave) * (1 - run.stats.guard);
    return clamp(p, 0, 0.9);
  }
  Core._successP = successP; Core._deathP = deathP;

  // 同一事件在不同转数可以换一段结果文案（byRealm），只影响文字。
  function resText(run, o) { return (o.byRealm && o.byRealm[run.realm]) || o.text; }
  function resolveEvent(run, ev, rng) {
    var R = D.realms[run.realm];
    run.usedOnce[ev.id] = true;
    var S=GZ.Story, context=S.context(run,ev);
    S.seen(run,ev);
    var diff = ev.diff + (ev.scales ? (run.realm-1)*(ev.tag==='fight'?5:ev.tag==='road'?3:1.5) : 0);
    var check={ev, p:ev.mascot ? 1 : successP(run,ev.check,diff,ev.pathBonus),roll:rng(),death:ev.death?.rate||0};
    var e={type:"event",id:ev.id,title:ev.title,text:S.sceneText(run,ev,context),realm:run.realm,mascot:!!ev.mascot};
    var out=[e];
    GZ.Mandate.atEvent(run,check,rng,out);
    var p=check.p, roll=check.roll;
    if (roll < p) {
      var great = ev.great && (check.great || roll < p * 0.3);
      var res = great ? ev.great : ev.ok;
      applyFx(run, res.fx, res.flags);
      e.result = fill(run, resText(run, res), context); e.tone = "good";
      if (great) { e.great = true; run.highlights.push(R.name + " · " + ev.title + "，大获全胜"); }
      else if (ev.mascot) run.highlights.push(R.name + " · 遇见一只橙色小蛊");
      else if (ev.flagsHighlight) run.highlights.push(R.name + " · " + ev.title);
      S.afterEvent(run,ev,e,out,rng);
      var n = narr(run, great ? "great" : "ok"); if (n) out.push(n);
      return out;
    }
    var fx=ev.fail.fx;
    if (check.protect) fx=Object.assign({},fx,{atk:Math.max(0,fx?.atk||0),res:Math.max(0,fx?.res||0)});
    applyFx(run, fx, ev.fail.flags);
    e.result = fill(run, resText(run, ev.fail), context); e.tone = "bad";
    if (ev.death) {
      if (rng() < deathP(run, check.death)) {
        // 护身之力发生在判死前，不能接在死亡日志后。
        out.push(out.shift());
        e.tone = "dead";
        e.result = fill(run, ev.death.text, context);
        return out.concat(die(run, "death", ev.death.ending, R.name + " · " + ev.title));
      }
      if (run.textRng() < 0.35) {
        var nd = narr(run, "neardeath", true); if (nd) out.push(nd);
        run.highlights.push(R.name + " · " + ev.title + "，九死一生");
        return out;
      }
    }
    var nf = narr(run, "fail"); if (nf) out.push(nf);
    return out;
  }

  function die(run, cause, endingId, where) {
    var out = [];
    if (cause !== "old" && run.reviveLeft > 0) {
      var saved = run.checkpoint;
      run.reviveLeft--; run.revived = true;
      run.age = saved.age;
      run.picks = saved.picks;
      run.life = saved.life;
      run.life.powers.push('chunqiu');
      run.subBonusText = saved.subBonusText;
      run.stats = saved.stats;
      run.flags = saved.flags;
      run.usedOnce = saved.usedOnce;
      run.usedChoice = saved.usedChoice;
      run.usedNarr = saved.usedNarr;
      run.choices.length = saved.choices;
      run.highlights.length = saved.highlights;
      run.replayPlan = saved.list;
      run.checkpoint = null;
      for (var j = saved.log; j < run.log.length; j++) run.log[j].rewound = true;
      run.highlights.push((where || "") + "，春秋蝉重生");
      out.push({ type: "revive", text: "春秋蝉振翅而鸣。光阴倒流，你回到了" + D.realms[run.realm].name + "之初（" + Math.floor(run.age) + " 岁）。此前这一转已回溯，所得与损失一并撤销。" });
      var n = narr(run, "revive", true); if (n) out.push(n);
      run.plan = null;
      return out;
    }
    run.deathId=endingId || cause;
    if (where) run.highlights.push(where + (cause === "old" ? "" : "，身死道消"));
    out.push(finish(run, cause, endingId));
    return out;
  }

  Core.die=die;
  function matchEnding(run, cause) {
    var legend=GZ.Legends.ending(run,cause);
    if(legend) return legend;
    for (var i = 0; i < D.endings.length; i++) {
      var en = D.endings[i], m = en.match;
      if (!m) continue;
      var causes = typeof m.cause === "string" ? [m.cause] : m.cause;
      if (causes.indexOf(cause) < 0) continue;
      if (m.realms && !inRealm(run.realm, m.realms)) continue;
      if (m.when && !cond(run, m.when)) continue;
      return en;
    }
    // 兜底：按境界找一个同类结局
    return Core.ending(cause === "old" ? "r" + Math.min(run.realm, 8) + "_old" : "r1_die") || D.endings[D.endings.length - 1];
  }

  function finish(run, cause, endingId) {
    var en = (endingId && Core.ending(endingId)) || matchEnding(run, cause);
    if (en.id==='martyr') run.deathId='martyr';
    run.done = true; run.cause = cause; run.ending = en.id;
    run.endText = fill(run, en.text);
    run.finalNotes=[];
    if (cause==='nine') GZ.Mandate.awaken(run,run.finalNotes);
    GZ.Mandate.reveal(run,run.finalNotes,true);
    run.reviews=GZ.Legends.reviews(run);
    return { type: "end", ending: en.id, name: en.name, nine: cause === "nine" };
  }

  function breakthrough(run, rng) {
    var r = run.realm, R = D.realms[r], B = D.balance;
    var out = [];
    run.age += R.years * (1.4 - run.stats.zz * 0.008) * (0.8 + rng() * 0.4);
    if (run.age > realmLimit(run)) {
      run.age = Math.max(D.balance.startAge, realmLimit(run));
      out.push({ type: "bt", tone: "bad", text: "还没来得及冲关，寿元就到了尽头。享年 " + Math.floor(run.age) + " 岁。" });
      return out.concat(die(run, "old", null, R.name + " · 寿元耗尽"));
    }
    var g = D.btRefGrowth || {}, SB = {};
    for (var sk in D.statBase) SB[sk] = D.statBase[sk] + (g[sk] || 0) * (r - 1);
    var bt = R.bt;
    var fails = 0;
    var pathChance=(r===5 && run.life.route==='bridge') ? 0.21 :
      (r===8 && run.life.route==='stair') ? 0.09 : 0;
    for (var t = 0; t < bt.maxTry+(pathChance?1:0); t++) {
      var p = bt.base + bt.zz * (run.stats.zz - SB.zz) + bt.luck * (run.stats.luck - SB.luck) +
        bt.res * (run.stats.res - SB.res) + bt.mind * (run.stats.mind - SB.mind);
      p = clamp(p, 0.05, 0.95) * (B.gateScale[r] || 1);
      if(t===bt.maxTry) {
        p=pathChance;
        out.push({type:'narr',text:(r===5?'跨窍之桥':'天外一阶')+'重现。这是最后一次机会。',oddsText:'成功率 '+Math.round(p*100)+'%。'});
      }
      if (rng() < p) {
        if (t===bt.maxTry) {
          run.life.routeWon=run.life.route;
          run.life.rare.push('route');
          out.push({type:'result',tone:'good',text:r===5?'桥印接通天地两气，你踏过了跨窍之桥。':'最后一阶落在脚下，你循天外异路登顶。'});
        }
        var next = r + 1;
        var txt = (fails ? "闭关" + (fails + 1) + "次，" : "") +
          (r === 5 ? "仙窍洞开，你升仙了！从此是六转蛊仙。" :
           r === 8 ? "天地失声。你踏出了那一步。" :
           "冲关成功，晋升" + D.realms[next].name + "。");
        out.push({ type: "bt", tone: "good", text: txt });
        applyFx(run, R.gain);
        run.realm = next; run.maxRealm = Math.max(run.maxRealm, next); run.plan = null;
        if (next === 6) run.highlights.push("五转升仙，成为蛊仙");
        if (next === 8) run.highlights.push("晋升八转，一方霸主");
        if (next === 9) {
          run.highlights.push("九转成尊");
          out.push(finish(run, "nine", null));
          return out;
        }
        var tag = next === 6 ? "ascend" : next === 8 ? "eight" : "bt_ok";
        var n = narr(run, tag, next >= 6); if (n) out.push(n);
        return out;
      }
      fails++;
      if (rng() < deathP(run, bt.failDeath) / (B.realmDanger[r] || 1)) {
        out.push({ type: "bt", tone: "dead", text: r === 5 ? "升仙失败。天地之力倒灌空窍。" : r === 8 ? "冲击九转失败，大道反噬。" : "冲关失败，空窍崩裂。" });
        return out.concat(die(run, "btdeath", null, R.name + " · 冲关"));
      }
      run.age += bt.retry * (0.8 + rng() * 0.4);
      if (run.age > realmLimit(run)) {
        run.age = Math.max(D.balance.startAge, realmLimit(run));
        out.push({ type: "bt", tone: "bad", text: "冲关" + fails + "次未果，寿元已尽。享年 " + Math.floor(run.age) + " 岁。" });
        return out.concat(die(run, "old", null, "止步" + R.name));
      }
    }
    run.age = Math.max(run.age, realmLimit(run));
    out.push({ type: "bt", tone: "bad", text: "冲关" + fails + "次未果。你明白，这辈子就到这里了。此后余生，再无寸进，享年 " + Math.floor(run.age) + " 岁。" });
    return out.concat(die(run, "old", null, "止步" + R.name));
  }

  function logEntries(run, out) {
    if (run.replayPlan) {
      for (var i = 0; i < out.length && out[i].type !== "revive"; i++) out[i].rewound = true;
    }
    if (!run.replayPlan && !run.done) {
      GZ.Mandate.awaken(run,out);
      GZ.Mandate.reveal(run,out);
    } else if (run.finalNotes) {
      out.splice(Math.max(0,out.length-1),0,...run.finalNotes);
      run.finalNotes=null;
    }
    // 结算中的共鸣和天命先写完，正在等待回答的题面紧挨选项。
    if(run.pending && out.at(-1)?.type!=='choice') {
      const i=out.findIndex(e=>e.type==='choice');
      if(i>=0) out.push(...out.splice(i,1));
    }
    run.log.push.apply(run.log, out);
    return out;
  }

  /**
   * 推进一步。返回新产生的日志条目数组。
   * 如果遇到选择节点，run.pending 会被设置，需要调用 Core.choose 之后才能继续。
   */
  Core.advance = function (run, rng) {
    if (run.done || run.pending) return [];
    var out;
    if (!run.plan) out = planRealm(run, rng);
    else if (run.plan.i < run.plan.list.length) {
      var item = run.plan.list[run.plan.i++];
      if (item.world) out=GZ.Story.turnWorld(run,item.world);
      else if (item.echo) out=GZ.Story.echo(run,item.echo,rng);
      else if (!GZ.Story.eligible(run,item.choice||item)) return [];
      else if (item.choice) {
        var c=item.choice;
        run.usedChoice[c.id]=true;
        GZ.Story.seen(run,c);
        out=GZ.Fortune.ask(run,c);
      } else out=resolveEvent(run,item,rng);
    } else out = breakthrough(run, rng);
    return logEntries(run, out);
  };

  Core.flip=function(run,out) {
    var g=run.picks.gender, other=g.id==="male"?"female":"male";
    var go=Core.option('gender',other);
    run.picks.gender={id:go.id,name:go.name,sub:'阴阳转生',from:g.name};
    run.flags.yinyang=true;
    run.life.changed.gender=true;
    run.life.changes.push("阴阳转生 · "+g.name+" → "+go.name);
    run.highlights.push(D.realms[run.realm].name+" · 服下阴阳转生蛊，"+g.name+"身转"+go.name+"身");
    var ny=narr(run,'yinyang',true); if(ny) out.push(ny);
  };

  Core.choose = function (run, idx, rng) {
    var c = run.pending; if (!c) return [];
    var o = c.options[idx] || c.options[0];
    run.pending = null;
    if (o.sign) return logEntries(run, GZ.Sign.choose(run, c, o, rng));
    if (o.listen || c.more || c.extra) return logEntries(run,GZ.Fortune.choose(run,c,o,rng));
    var R = D.realms[run.realm];
    var before = run.stats.align;
    run.choices.push({ id: c.id, title: c.title, label: o.label });
    run.highlights.push(R.name + " · " + c.title + "：" + o.label);
    var out = [{ type: "chosen", label: o.label, text: fill(run, o.text) }];
    var success=true;
    if (o.ending) {
      out.push(finish(run, "choice", o.ending));
    } else if (o.risk) {
      var rk = o.risk;
      if (rng() < successP(run, rk.check, rk.diff, rk.pathBonus)) {
        applyFx(run, rk.okFx, rk.okFlags);
        out.push({ type: "result", tone: "good", text: fill(run, rk.okText) });
        if (rk.flipGender) Core.flip(run,out);
      } else {
        success=false;
        applyFx(run, rk.fx);
        if (rk.deathRate && rng() < deathP(run, rk.deathRate)) {
          out.push({ type: "result", tone: "dead", text: fill(run, rk.deathText || rk.failText) });
          out = out.concat(die(run, "death", rk.ending, R.name + " · " + c.title));
        } else out.push({ type: "result", tone: "bad", text: fill(run, rk.failText) });
      }
    } else {
      applyFx(run, o.fx, o.flags);
    }
    if (!run.done && !run.replayPlan) {
      if (o.risk && o.flags) applyFx(run, null, o.flags); // 有 risk 的选项也打上标记
      if(success) GZ.Story.act(run,c,o,out,rng);
      var d = run.stats.align - before;
      var n = narr(run, d <= -8 ? "choice_demon" : d >= 8 ? "choice_good" : "choice_neutral");
      if (n) out.push(n);
    }
    return logEntries(run, out);
  };

  /** 一口气跑完一局（模拟/测试用），chooser(run, choice) 返回选项下标 */
  Core.runToEnd = function (run, rng, chooser) {
    var guard = 0;
    while (!run.done && guard++ < 2000) {
      if (run.pending) Core.choose(run, chooser ? chooser(run, run.pending) : Math.floor(rng() * run.pending.options.length), rng);
      else Core.advance(run, rng);
    }
    if (!run.done) throw new Error("run did not finish");
    return run;
  };

  Core.rollAll = function (rng) {
    var picks = {};
    D.wheels.forEach(function (w) { picks[w.key] = Core.rollWheel(w.key, rng); });
    return picks;
  };

  /** 名号 */
  Core.makeTitle = function (run, rng) {
    var N = D.names, en = Core.ending(run.ending), r = run.realm;
    var path = Core.option("path", run.picks.path.id);
    var short = (path && path.short) || "";
    var suf;
    if (r >= 9) suf = en && en.id === "nine_mo" ? "魔尊" : (run.stats.align < 0 ? "魔尊" : "仙尊");
    else if (r >= 6) suf = pick(N.titleSuffix.high, rng);
    else if (r >= 3) suf = pick(N.titleSuffix.mid, rng);
    else suf = pick(N.titleSuffix.low, rng);
    return pick(N.titlePrefix, rng) + short + suf;
  };

  Core.ageLabel = function (snap) {
    return (snap.ending === "retire" ? "退隐时 " : snap.realm === 9 ? "成尊时 " : "享年 ") + snap.age + " 岁";
  };

  /** 结局时生成快照（存档、命格卡用） */
  Core.snapshot = function (run, rng) {
    var en = Core.ending(run.ending);
    var picks = {};
    D.wheels.forEach(function (w) {
      var p = run.picks[w.key];
      picks[w.key] = { id: p.id, name: p.name, sub: p.sub || null, from: p.from || null, label: w.label };
    });
    var hl = run.highlights.slice();
    if (hl.length > 6) hl = hl.slice(0, 2).concat(hl.slice(-4));
    return {
      id: Date.now().toString(36) + Math.floor(rng() * 1e6).toString(36),
      date: Date.now(),
      name: run.name,
      title: run.title || Core.makeTitle(run, rng),
      picks: picks,
      highlights: hl,
      ending: en.id, endingName: en.name, endText: run.endText,
      comment: pick(en.comments || [""], rng),
      seal: en.seal || "命格", rank: en.rank || "",
      realm: Math.min(run.realm, 9), age: Math.floor(run.age),
      align: Math.round(run.stats.align),
      revived: run.revived, cicadasLeft: run.cicadasLeft, cicadasMax: run.cicadasMax,
      mascot: !!run.flags.mascot,
      story: GZ.Legends.summary(run)
    };
  };

  /** 本局结束后残魂怎么变 */
  Core.soulsAfter = function (souls, run) {
    var S = D.balance.soul;
    if (run.cause === "nine") return S.resetOnNine ? 0 : souls;
    if (run.cause === "death" || run.cause === "btdeath") return Math.min(S.maxSouls, souls + S.perDeath);
    if (run.cause === "old") return Math.min(S.maxSouls, souls + S.perOldAge);
    return souls;
  };

})(typeof window !== "undefined" ? window : globalThis);
