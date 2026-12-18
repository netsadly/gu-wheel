(function (global) {
  'use strict';
  var D = global.GZ_DATA, GZ = global.GZ, Core = GZ.Core;
  /* ================================================================
   * Store：localStorage 存档
   * ============================================================== */
  var KEY = "gzr_save_v2";
  var Archive = GZ.Archive;
  var records = new WeakMap();
  var Store = GZ.Store = {};
  var temporary = null, damaged = null, readFailed = false;
  var notice = "", lastRead;
  var MAX_COUNT = Number.MAX_SAFE_INTEGER;
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  var blank = Archive.blank;
  Store.blank = blank;

  function object(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function integer(x, min, max) { return Number.isSafeInteger(x) && x >= min && x <= max; }
  function dateOK(x) { return integer(x, 1, 8640000000000000); }
  function shortText(x, limit) { return typeof x === "string" && x.length <= limit; }
  function validCard(x) {
    if (!object(x) || !object(x.picks) || !integer(x.realm, 1, 9) || !integer(x.age, 0, 100000) ||
        typeof x.mascot !== "boolean" || typeof x.revived !== "boolean" ||
        !dateOK(x.date) || !Core.ending(x.ending) || !shortText(x.id, 100) || !shortText(x.name, 32) ||
        !shortText(x.title, 80) || !shortText(x.endingName, 80) || !shortText(x.endText, 2048) ||
        !shortText(x.comment, 512) || !shortText(x.seal, 8) || !shortText(x.rank, 20) ||
        !integer(x.align, -100, 100) || !integer(x.cicadasMax, 0, 1000) ||
        !integer(x.cicadasLeft, 0, x.cicadasMax) || !Array.isArray(x.highlights) ||
        x.highlights.length > 6 || !x.highlights.every(function (h) { return shortText(h, 256); })) return false;
    const en=Core.ending(x.ending), range=en.match?.realms;
    if ((x.realm===9) !== (en.match?.cause==='nine' || en.finishCause==='nine')) return false;
    // 灾劫也可由八转的普通遭遇直接判定，其余按境界区间核对。
    if (range && !integer(x.realm,range[0],en.id==='tribulation'?8:range[1])) return false;
    if (Object.hasOwn(x,'story') && !Archive.validStory(x.story)) return false;
    if (!x.story && en.id.startsWith('v_')) return false;
    if (x.story && ((x.picks.aptitude?.sub||'')!==x.story.body ||
        x.story.initial.region!==x.picks.region?.id ||
        (x.story.initial.gender!==x.picks.gender?.id)!==(x.picks.gender?.sub==='阴阳转生') ||
        (x.story.growth && Math.round(x.story.growth.align[1])!==x.align))) return false;
    if (!x.name.trim() || !x.endingName.trim() || !x.id.trim()) return false;
    return D.wheels.every(function (w) {
      var p = x.picks[w.key];
      if (!object(p) || !Core.option(w.key,p.id) || !shortText(p.label,24) || !p.label.trim() ||
          !shortText(p.name,48) || !p.name.trim()) return false;
      if (w.key==='aptitude' && p.id==='tenjue') return Core.option(w.key,p.id).sub.includes(p.sub) && p.from==null;
      if (w.key==='gender' && p.sub==='阴阳转生') return p.from===(p.id==='male'?'女':'男');
      return p.sub==null && p.from==null;
    });
  }

  // 只复制已验证的标量和列表，避免将导入文件中的任意嵌套对象带入下一次写档。
  function copyCard(x) {
    var card = { picks: {}, highlights: x.highlights.slice() };
    ["id", "date", "name", "title", "ending", "endingName", "endText", "comment", "seal",
     "rank", "realm", "age", "align", "revived", "cicadasLeft", "cicadasMax", "mascot"].forEach(function (k) {
      card[k] = x[k];
    });
    D.wheels.forEach(function (w) {
      var p = x.picks[w.key];
      card.picks[w.key] = { id: p.id, name: p.name, sub: p.sub || null, from: p.from || null, label: p.label };
    });
    if (x.story) card.story = Archive.copyStory(x.story);
    return card;
  }

  // v1 数据在内存中迁移，确认后仅写入 v2。读取时按条保全，导入时要求整份有效。
  function inspectSave(s) {
    var b = blank(), valid = true;
    if (!object(s) || (s.v !== b.v && s.v !== 1)) return { save: b, valid: false };
    if (integer(s.totalRuns, 0, MAX_COUNT)) b.totalRuns = s.totalRuns; else valid = false;
    if (integer(s.souls, 0, D.balance.soul.maxSouls)) b.souls = s.souls; else valid = false;
    if (Array.isArray(s.lives)) {
      var ids=new Set();
      b.lives = s.lives.slice(0,50).filter(x=>{
        if(!validCard(x) || ids.has(x.id)) return false;
        ids.add(x.id);return true;
      }).map(copyCard);
      if (b.lives.length !== s.lives.length || b.lives.length > b.totalRuns) valid = false;
      b.totalRuns = Math.max(b.totalRuns, b.lives.length);
    } else valid = false;
    if (object(s.codex)) {
      Object.keys(s.codex).forEach(function (id) {
        var e = s.codex[id];
        if (!Core.ending(id) || !object(e) || !dateOK(e.first) || !integer(e.count, 1, b.totalRuns)) {
          valid = false;
          return;
        }
        var card = e.card;
        if (!validCard(card) || card.ending !== id) {
          if (!(e.missingCard === true && card === null)) valid = false;
          card = b.lives.find(function (x) { return x.ending === id; }) || null;
        }
        b.codex[id] = { first: e.first, count: e.count, card: card && copyCard(card) };
        if (!card) b.codex[id].missingCard = true;
      });
    } else valid = false;
    if (object(s.ach)) {
      Object.keys(s.ach).forEach(function (id) {
        if (dateOK(s.ach[id]) && D.achievements.some(function (a) { return a.id === id; })) b.ach[id] = s.ach[id];
        else valid = false;
      });
    } else valid = false;
    if (object(s.settings) && ["normal", "fast", "skip"].indexOf(s.settings.speed) >= 0) b.settings.speed = s.settings.speed;
    else valid = false;
    if (!Archive.inspect(s,b,validCard,copyCard)) valid=false;
    // 同一局只能有一张命书。坏档优先保全往世，其次珍藏，最后补全图鉴。
    const index=new Map(), floor=new Map();
    function remember(card) {
      const other=index.get(card.id);
      if(other) {
        if(JSON.stringify(other)!==JSON.stringify(card)) valid=false;
        return other;
      }
      index.set(card.id,card);
      floor.set(card.ending,(floor.get(card.ending)||0)+1);
      return card;
    }
    b.lives.forEach(remember);
    b.favorites=b.favorites.map(remember);
    for (const [id,entry] of Object.entries(b.codex)) {
      if(!entry.card) continue;
      const card=remember(entry.card);
      if(card.ending===id) entry.card=card;
      else {entry.card=null;entry.missingCard=true;valid=false;}
    }
    for(const card of index.values()) {
      let entry=b.codex[card.ending];
      if(!entry) {
        valid=false;
        entry=b.codex[card.ending]={first:card.date,count:floor.get(card.ending),card};
      }
      if(!entry.card) {entry.card=card;delete entry.missingCard;}
      if(entry.count<floor.get(card.ending)) {valid=false;entry.count=floor.get(card.ending);}
    }
    const endings=Object.keys(b.codex);
    const count=endings.reduce((n,id)=>Math.min(MAX_COUNT,n+b.codex[id].count),0);
    if(count>b.totalRuns) {
      valid=false;
      let minimum=0;
      for(const id of endings) {
        b.codex[id].count=floor.get(id)||1;
        minimum+=b.codex[id].count;
      }
      b.totalRuns=Math.max(minimum,b.totalRuns);
    }
    return { save: b, valid: valid };
  }
  Store.sanitize = function (s) { return inspectSave(s).save; };
  Store.parseBackup = function (raw) {
    var result = inspectSave(JSON.parse(raw));
    if (!result.valid) throw Error("存档格式或版本不匹配");
    return result.save;
  };
  Store.status = function () {
    return { notice: notice, temporary: temporary !== null, damaged: damaged !== null };
  };
  Store.original = function () { return damaged; };

  function useTemporary(s, reason) {
    temporary = clone(s);
    notice = reason + " 当前进度仅保留在本页，请在关闭前到图鉴导出。";
    return false;
  }
  Store.load = function () {
    if (temporary) return clone(temporary);
    var raw;
    try {
      raw = global.localStorage.getItem(KEY);
    } catch (e) {
      // 无法读取时不能确定磁盘上是否有旧档，禁止自动写回。
      readFailed = true;
      useTemporary(blank(), "无法读取本地存档。");
      return blank();
    }
    lastRead = raw;
    if (raw === null) return blank();
    var result;
    try { result = inspectSave(JSON.parse(raw)); }
    catch (e) { result = { valid: false, save: blank() }; }
    if (!result.valid) {
      damaged = raw;
      const recovered=inspectSave(result.save);
      result.save=recovered.valid?recovered.save:blank();
      useTemporary(result.save, "存档异常，原文已保留。");
    }
    return result.save;
  };

  function persist(s, allowTrim) {
    var candidate = s, trimmed = false;
    while (true) {
      try {
        var serialized = JSON.stringify(candidate);
        global.localStorage.setItem(KEY, serialized);
        lastRead = serialized;
        break;
      } catch (e) {
        if (!allowTrim || e.name !== "QuotaExceededError" || candidate.lives.length <= 5) return false;
        if (!trimmed) candidate = Object.assign({}, s, { lives: s.lives.slice() });
        candidate.lives.pop();
        trimmed = true;
      }
    }
    damaged = temporary = null;
    readFailed = false;
    notice = trimmed ? "空间不足，已保留图鉴和最近 " + candidate.lives.length + " 条往世。" : "";
    return true;
  }
  // 仅新一世结算可按配额策略缩减往世。改设置、佩戴、珍藏不得挤掉旧命书。
  Store.save = function (s, {allowTrim=false}={}) {
    var inspected=inspectSave(s);
    if (!inspected.valid) {
      notice="进度校验未通过，未覆盖存档。请先导出备份。";
      return false;
    }
    s=inspected.save;
    if (readFailed || damaged !== null) {
      return useTemporary(s,readFailed?"无法读取本地存档。":"存档异常，原文已保留。");
    }
    if (lastRead!==undefined || temporary) {
      try {
        if (global.localStorage.getItem(KEY) !== lastRead) {
          return useTemporary(s, "其他页面已更改存档，未覆盖。");
        }
      } catch (e) { return useTemporary(s, "无法核对磁盘存档，未覆盖。"); }
    }
    return persist(s, allowTrim) || useTemporary(s, "写入本地存档失败。");
  };
  // 只在玩家明确确认后替换。导入必须完整写入，失败不更改当前会话或旧档。
  Store.importBackup = function (raw) {
    var s = Store.parseBackup(raw);
    return persist(s, false);
  };

  /** 记录一局：返回 {save, newEnding, newAch:[...]} */
  Store.record = function (run, snap) {
    if(records.has(run)) return records.get(run);
    if(!run.done || !validCard(snap) || !snap.story || run.ending!==snap.ending) throw Error('本局尚未完整结算');
    var s = Store.load();
    var seen=s.lives.some(x=>x.id===snap.id)||s.favorites.some(x=>x.id===snap.id)||
      Object.values(s.codex).some(e=>e.card?.id===snap.id);
    if(seen) return {save:s,newEnding:false,newAch:[],found:{titles:[],auras:[],chords:[],saved:false},persisted:!temporary};
    var result=Archive.settle(s,run,snap);
    result.persisted=Store.save(s,{allowTrim:true});
    records.set(run,result);
    return result;
  };

  Store.favorite = function (card) {
    if (!validCard(card)) throw Error('无法珍藏无效命书');
    var s=Store.load(), index=s.favorites.findIndex(x=>x.id===card.id);
    if(index<0) s.favorites.unshift(copyCard(card)); else s.favorites.splice(index,1);
    return {active:index<0,persisted:Store.save(s)};
  };
  Store.equip = function (key,id) {
    var s=Store.load();
    if(!['title','aura'].includes(key) || id && !Object.hasOwn(s[key+'s'],id)) return false;
    s.settings[key]=id;
    return Store.save(s);
  };
  Store.clear = function () {
    try { global.localStorage.removeItem(KEY); }
    catch (e) { return false; }
    damaged = temporary = lastRead = null;
    readFailed = false;
    notice = "";
    return true;
  };

})(typeof window !== "undefined" ? window : globalThis);
