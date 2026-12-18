/* 存档格式 V2 的字段校验、迁移与生涯计数。所有数组和嵌套对象都重新构造。 */
(function(global) {
  'use strict';
  const D=global.GZ_DATA, G=global.GZ, C=G.Core, L=G.Legends, M=G.Mandate;
  const A=G.Archive={};
  const max=Number.MAX_SAFE_INTEGER;
  const obj=x=>!!x && typeof x==='object' && !Array.isArray(x);
  const int=(x,a=0,b=max)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
  const str=(x,n=160)=>typeof x==='string'&&x.length<=n;
  const known=(options,id)=>typeof id==='string'&&options.some(x=>x.id===id);
  const list=(a,n,check)=>Array.isArray(a)&&a.length<=n&&a.every(check);
  const textList=(a,n)=>list(a,n,x=>str(x)&&x.trim());
  const strings=['changes','reviews','choices','bonds','echoes','omens','chords','worlds'];
  const defaults=()=>({speed:'normal',voice:'origin',title:'',aura:'',reduce:false,showOdds:false});
  function stats() {
    return {runs:0,six:0,nine:0,longest:0,shortest:0,rolls:0,best:0,rerolls:0,revivals:0,
      righteous:0,demonic:0,neutral:0,aptitude:{},identity:{},deaths:{}};
  }
  A.blank=()=>({v:2,totalRuns:0,souls:0,lives:[],codex:{},ach:{},settings:defaults(),
    stats:stats(),recent:[],favorites:[],chords:{},titles:{},auras:{}});
  A.validStory=function(x) {
    if(!obj(x)||!obj(x.initial)||!D.wheels.every(w=>C.option(w.key,x.initial[w.key]))) return false;
    if(x.initial.aptitude==='tenjue'?!C.option('aptitude','tenjue').sub.includes(x.body):x.body!=='') return false;
    // 开发期的命书可能还没有回响列表。缺失时留空，不据旧选择重建剧情。
    if(Object.hasOwn(x,'echoes') && !textList(x.echoes,40)) return false;
    if(Object.hasOwn(x,'growth')&&(!obj(x.growth)||!Object.keys(D.statBase).every(k=>{
      const pair=x.growth[k];
      return list(pair,2,n=>Number.isFinite(n)&&Math.abs(n)<=100000)&&pair.length===2;
    })))return false;
    return known(M.destinies,x.destiny)&&known(M.destinies,x.born)&&str(x.defied)&&
      textList(x.changes,50)&&textList(x.reviews,5)&&x.reviews.length>=3&&textList(x.choices,32)&&
      textList(x.bonds,40)&&textList(x.omens,3)&&list(x.worlds,8,i=>known(D.worlds,i))&&
      list(x.chords,M.chords.length,i=>known(M.chords,i))&&new Set(x.chords).size===x.chords.length&&
      int(x.rolls,0,256)&&int(x.best,0,Math.min(x.rolls,G.Fortune.rates.length))&&
      (x.title===''||known(L.titles,x.title))&&(x.aura===''||known(L.auras,x.aura))&&
      typeof x.legendary==='boolean';
  };
  A.copyStory=function(x) {
    const s={initial:{},body:x.body,destiny:x.destiny,born:x.born,defied:x.defied,
      rolls:x.rolls,best:x.best,title:x.title,aura:x.aura,legendary:x.legendary};
    D.wheels.forEach(w=>{s.initial[w.key]=x.initial[w.key];});
    for(const k of strings) s[k]=(x[k]||[]).slice();
    if(x.growth)s.growth=Object.fromEntries(Object.keys(D.statBase).map(k=>[k,x.growth[k].slice()]));
    return s;
  };
  const recentIds=new Set([...D.events,...D.choices].map(x=>x.id));
  const deathIds=new Set(['death','btdeath','martyr',
    ...D.events.map(e=>e.death?.ending),...D.choices.flatMap(c=>c.options.map(o=>o.risk?.ending))].filter(Boolean));
  function countMap(x,destination,limit,check,total) {
    if(!obj(x)) return false;
    let n=0;
    for (const [id,v] of Object.entries(x)) {
      if(!check(id)||!int(v,1,limit)) return false;
      destination[id]=v;
      n+=v;
    }
    return total?n===limit:n<=limit;
  }
  function readStats(x,total) {
    const b=stats();
    if(!obj(x)||!int(x.runs,0,total)) return null;
    for(const k of Object.keys(b)) {
      if(typeof b[k]!=='number') continue;
      if(!int(x[k])) return null;
      b[k]=x[k];
    }
    const n=x.runs;
    if(x.nine>x.six||x.six>n||x.righteous+x.demonic+x.neutral!==n||
       x.longest>100000||x.shortest>x.longest||(!n&&x.longest)||(n&&!x.shortest)||
       x.revivals>n||x.rerolls>n*3||x.rolls>n*256||x.best>Math.min(G.Fortune.rates.length,x.rolls)||
       !countMap(x.aptitude,b.aptitude,n,k=>C.option('aptitude',k),true)||
       !countMap(x.identity,b.identity,n,k=>C.option('identity',k),true)||
       !countMap(x.deaths,b.deaths,n,k=>deathIds.has(k),false)) return null;
    return b;
  }
  A.inspect=function(s,b,validCard,copyCard) {
    if(s.v===1) return !['stats','recent','favorites','titles','auras','chords'].some(k=>Object.hasOwn(s,k))
      && !b.lives.some(x=>x.story||x.ending.startsWith("v_")) && !Object.values(b.codex).some(x=>x.card?.story)
      && !Object.keys(b.ach).some(id=>id.startsWith('v_')) && !Object.keys(b.codex).some(id=>id.startsWith('v_'));
    let valid=true;
    const stat=readStats(s.stats,b.totalRuns);
    if(stat) b.stats=stat; else valid=false;
    if(list(s.recent,3,row=>list(row,100,id=>recentIds.has(id)))) b.recent=s.recent.map(x=>x.slice());
    else valid=false;
    if(Array.isArray(s.favorites)) {
      const ids=new Set();
      for(const card of s.favorites) {
        if(!validCard(card)||ids.has(card.id)) {valid=false;continue;}
        ids.add(card.id); b.favorites.push(copyCard(card));
      }
      if(ids.size>b.totalRuns) valid=false;
    } else valid=false;
    for(const [key,source] of [['titles',L.titles],['auras',L.auras],['chords',M.chords]]) {
      if(!obj(s[key])) {valid=false;continue;}
      for(const [k,v] of Object.entries(s[key])) {
        if(known(source,k)&&int(v,1,8640000000000000)) b[key][k]=v;
        else valid=false;
      }
    }
    const p=s.settings;
    if(!obj(p)) return false;
    if(['origin','sober','sharp'].includes(p.voice)) b.settings.voice=p.voice; else valid=false;
    if(typeof p.reduce==='boolean') b.settings.reduce=p.reduce; else valid=false;
    // 早期 V2 存档没有这一项。缺省沿用沉浸模式，显式配置须为布尔值。
    if(Object.hasOwn(p,'showOdds')) {
      if(typeof p.showOdds==='boolean') b.settings.showOdds=p.showOdds;
      else valid=false;
    }
    for(const key of ['aura','title']) {
      if(p[key]===''||typeof p[key]==='string'&&Object.hasOwn(b[key+'s'],p[key])) b.settings[key]=p[key];
      else valid=false;
    }
    return valid;
  };
  function counter(o,k,amount=1) {o[k]=Math.min(max,(o[k]||0)+amount);}
  function tally(s,r,card) {
    const b=s.stats,age=card.age,t=r.life.dice;
    if(b.runs===max) return;
    counter(b,'runs');
    if(r.realm>=6) counter(b,'six');
    if(r.realm>=9) counter(b,'nine');
    if(r.revived) counter(b,'revivals');
    counter(b,'rerolls',r.cicadasMax-r.cicadasLeft);
    counter(b,'rolls',t.total); b.best=Math.max(b.best,t.best);
    b.longest=Math.max(b.longest,age);
    b.shortest=b.shortest?Math.min(b.shortest,age):age;
    counter(b,r.stats.align>0?'righteous':r.stats.align<0?'demonic':'neutral');
    counter(b.aptitude,r.initial.aptitude.id);
    counter(b.identity,r.initial.identity.id);
    if(r.cause==='death'||r.cause==='btdeath'||r.ending==='martyr') counter(b.deaths,r.deathId||r.cause);
    s.recent.unshift([...new Set(r.life.seen)]);
    s.recent.length=Math.min(3,s.recent.length);
  }
  function record(s,r,snap) {
    const found={titles:[],auras:[],chords:[],saved:false};
    tally(s,r,snap);
    for(const [key,source] of [['titles',L.titles],['auras',L.auras],['chords',M.chords]]) {
      for(const item of source) {
        if(s[key][item.id]) continue;
        if(key==='chords'?!r.life.chords.includes(item.id):!item.test(r)) continue;
        s[key][item.id]=snap.date; found[key].push(item);
      }
    }
    snap.story.title=s.settings.title;
    snap.story.aura=s.settings.aura;
    if(found.auras.length || (r.realm===9&&s.stats.nine===1) || (r.revived&&s.stats.revivals===1)) {
      s.favorites.unshift(snap);found.saved=true;
    }
    return found;
  }
  // 完成一局的唯一入账路径。批量模拟与网页使用相同条件，无需读写 localStorage。
  A.settle=function(s,r,snap) {
    const found=record(s,r,snap), priorSouls=s.souls;
    counter(s,'totalRuns');
    s.souls=C.soulsAfter(s.souls,r);
    s.lives.unshift(snap);
    if(s.lives.length>50)s.lives.length=50;
    const entry=s.codex[snap.ending],newEnding=!entry;
    if (newEnding) s.codex[snap.ending]={first:snap.date,count:1,card:snap};
    else {
      counter(entry,'count');
      if(!entry.card){entry.card=snap;delete entry.missingCard;}
    }
    const newAch=[];
    const info=Object.assign({},r,{align:r.stats.align});
    const reachedNow={
      a_first:s.totalRuns===1,a_ten:s.totalRuns===10,a_hundred:s.totalRuns===100,
      a_souls:priorSouls<D.balance.soul.maxSouls,
      a_half:newEnding&&Object.keys(s.codex).length===Math.ceil(D.endings.length/2),
      v_gallery:newEnding&&Object.keys(s.codex).length===10
    };
    for (const a of D.achievements) {
      if(s.ach[a.id]||reachedNow[a.id]===false)continue;
      if(a.test(info,s)) {s.ach[a.id]=snap.date;newAch.push(a);}
    }
    return {save:s,newEnding,newAch,found};
  };
})(window);
