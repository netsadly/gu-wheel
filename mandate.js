/* 七抽、命格、天命及本命蛊。全部规则只消费传入的随机源。 */
(function (global) {
  'use strict';
  const D = global.GZ_DATA, GZ = global.GZ, C = GZ.Core;
  const M = GZ.Mandate = {};
  const aptitude = C.option('aptitude', 'tenjue');
  // 体质与流派的呼应为本游戏设定。保留原有四项，再补全六项。
  Object.assign(aptitude.subBonus, {
    炎煌雷泽体: { path: 'lei', stats: { atk: 7, luck: 2 }, text: '雷泽在窍，雷道杀招未落，指间已听得雷音。' },
    万金妙华体: { path: 'jin', stats: { res: 6, atk: 3 }, text: '金道蛊在掌中齐鸣，矿脉纹路清晰可辨。' },
    逍遥智心体: { path: 'zhi', stats: { mind: 9 }, text: '心念一动，智道推演便比旁人多走几步。' },
    宇宙大衍体: { path: 'yu', stats: { mind: 4, luck: 4 }, text: '宇道法门里最难的一重门户，你抬手便推开了。' },
    厚土元央体: { path: 'tu', stats: { guard: 0.05, mind: 4 }, text: '土道真元沉入足底，地动之时仍站得稳。' },
    纯梦求真体: { path: 'hun', stats: { life: 12, mind: 5 }, text: '梦中淬魂，醒来时已参透一页魂道手记。' }
  });
  M.bodyWheel = {
    key: 'body', label: '十绝体质', hint: '十绝其一', oddsHint: '十体各占一成', kind: 'reel',
    options: aptitude.sub.map(function (name) {
      const b = aptitude.subBonus[name];
      return { id: name, name, weight: 1, desc: '天赋极盛，一至五转须渡十绝之劫。若修' +
        C.option('path', b.path).name + '，' + b.text };
    })
  };
  M.tiers = ['凡', '良', '珍', '奇', '绝', '仙', '隐'];
  function odds(w, o) {
    return o.weight / w.options.reduce((n, x) => n + x.weight, 0);
  }
  M.odds = odds;
  M.rarity = function (w, o) {
    if (w.key === 'gender') return -1;
    if (w.key === 'body') return 4;
    if (o.id === 'tianwai') return 6;
    if (['xiwang','chunqiu'].includes(o.id)) return 5;
    const p = odds(w, o);
    return p <= 0.02 ? 4 : p <= 0.04 ? 3 : p <= 0.07 ? 2 : p <= 0.15 ? 1 : 0;
  };
  M.rerollOmen = function (rng,visualRng=rng) {
    return rng() < 0.045 ? C.pick([
      '旧名浮上纸背，又被一滴墨晕开。', '第三声蝉鸣，竟自明日传来。', '纸角多了一只蝉蜕，碰一碰就散了。'
    ], visualRng) : '';
  };

  // 效果只在首次应验时入账，命书再变也保留已经发生的经历。
  const chords = [];
  function chord(id, name, reason, match, fx, kind = '相生') {
    chords.push({ id, name, reason, match, fx, kind });
  }
  function pair(id, name, path, key, value, fx, kind) {
    chord(id, name, C.option('path',path).name + ' · ' + C.option(key,value).name,
      { path:[path], [key]:[value] }, fx, kind);
  }
  pair('stride','拔山之力','li','gu','baishi',{atk:5});
  pair('embers','酒入火中','yan','gu','jiuchong',{zz:2,mind:2});
  pair('frost','月下凝霜','bing','gu','yueguang',{atk:4});
  pair('vanish','追风一剑','feng','gu','jiandun',{guard:0.04});
  pair('sea','海上生明月','shui','region','donghai',{luck:2});
  pair('iron','百炼成身','jin','gu','tongpi',{guard:0.04});
  pair('grove','枯木逢春','mu','gu','shengji',{life:15});
  pair('echo','地脉回声','tu','gu','diyan',{res:5});
  pair('bolt','旷野奔雷','lei','region','beiyuan',{atk:4});
  pair('torch','灯火相传','guang','gu','xiaoguang',{mind:4});
  pair('shadow','暗月无光','an','gu','yuemang',{luck:3});
  pair('blood','血月当空','xue','gu','xueyue',{atk:6,align:-6});
  pair('ghost','一魂两念','hun','fate','elder',{mind:6});
  pair('master','谁主谁奴','nu','identity','gunu',{mind:7,res:-2},'反差');
  pair('thief','监守自盗','tou','identity','shangdui',{res:7,align:-5},'奇趣');
  pair('mind','半纸千机','zhi','fate','recipe',{zz:3});
  pair('far','一步天涯','yu','identity','sanxiu',{luck:4});
  pair('time','逆流之蝉','zhou','gu','chunqiu',{life:25},'隐藏');
  pair('luck','鸿运齐天','yun','fate','qiyun',{luck:6});
  pair('lone','祸兮福倚','yun','fate','gugu',{luck:3,mind:3},'反差');
  pair('icefire','焚天之脉','yan','aptitude','tenjue',{atk:4,mind:-2},'反差');
  pair('war','力破万法','li','fate','kuangman',{atk:6});
  pair('salt','沙里寻泉','shui','region','ximo',{mind:4},'反差');
  pair('wound','血海无涯','xue','fate','xuehai',{atk:5,align:-9});
  pair('chess','镜外之人','zhi','fate','tianwai',{luck:4},'隐藏');
  pair('soul','三更独醒','hun','fate','gugu',{mind:5,life:-3},'孤煞');
  pair('day','灯下有影','guang','identity','modao',{align:5,mind:3},'反差');
  pair('coin','金石为开','jin','region','ximo',{res:5});
  pair('run','长风万里','feng','identity','shangdui',{life:6,luck:1});
  chord('frail','草芥之命','丁等 · 蛊奴',{aptitude:['ding'],identity:['gunu']},{res:-2,mind:5},'孤煞');
  chord('double','正道魔种','宗门弟子 · 血海真传',{identity:['zongmen'],fate:['xuehai']},{mind:4,align:-5},'反差');
  chord('wine','酒仙引路','酒虫 · 花酒行者传承',{gu:['jiuchong'],fate:['huajiu']},{zz:4});
  chord('hope','萤火不灭','丁等 · 希望蛊',{aptitude:['ding'],gu:['xiwang']},{zz:7});
  chord('wealth','财不露白','商队子弟 · 宝黄天横财',{identity:['shangdui'],fate:['baohuang']},{res:6});
  chord('plant','山有灵芽','山野猎户 · 生机叶',{identity:['lieren'],gu:['shengji']},{life:9});
  chord('nameless','白手起家','散修 · 无缘',{identity:['sanxiu'],fate:['none']},{mind:3});
  chord('target','众矢之的','家族嫡系 · 甲等',{identity:['dixi'],aptitude:['jia']},{luck:-2,atk:4},'孤煞');
  chord('hunger','一猪吃两家','黑豕蛊 · 家族旁系',{gu:['heishi'],identity:['pangxi']},{res:-2,atk:4},'奇趣');
  chord('craft','云中炼室','宗门弟子 · 琅琊地灵青睐',{identity:['zongmen'],fate:['langya']},{zz:3});
  chord('cold','天妒有情','十绝体与本命流派相合',r=>!!r.subBonusText,{guard:0.03},'隐藏');
  chord('free','命由我造','挣脱奴契，亲手拿回自己的名字',{flag:'freed'},{zz:4,luck:2},'逆命');
  chord('reborn','第二面镜','熬过阴阳转生',{flag:'yinyang'},{mind:4},'隐藏');
  chord('sworn','生死相托','结交两位愿意相助的故人',r=>r.life.bonds.filter(x=>x.trust>0).length>=2,{guard:0.035});
  chord('thread','线外有路','在同一件事上连续三次听天',r=>r.life.dice.best>=3,{luck:2},'奇趣');
  chord('ash','寸草向阳','丁等开局，后天补全资质',r=>r.initial.aptitude.id==='ding'&&r.picks.aptitude.id!=='ding',{mind:5},'逆命');
  chord('embers2','逆火新生','旧日魔徒为善至深',r=>r.initial.identity.id==='modao'&&r.stats.align>=15,{mind:5},'反差');
  chord('disowned','无师自通','无缘开局，升入仙境',r=>r.initial.fate.id==='none'&&r.realm>=6,{res:3},'逆命');
  chord('comet','蝉过两生','回溯后自己改变天命',r=>r.revived&&r.life.defied,{life:18},'隐藏');
  M.chords = chords;
  const matches = (r,c) => typeof c.match==='function' ? c.match(r) : C.cond(r,c.match);
  M.appraise = function (picks) {
    let probability = 1, grade = 0;
    for (const w of D.wheels) {
      const p=picks[w.key], o=C.option(w.key,p.id);
      probability *= odds(w,o);
      if (p.id==='tenjue' && p.sub) probability /= o.sub.length;
      grade += Math.max(0,M.rarity(w,o));
    }
    const fake = {picks,stats:{align:0},flags:{}};
    const matched = chords.filter(c=>typeof c.match!=='function' && matches(fake,c));
    const fit=aptitude.subBonus[picks.aptitude.sub];
    if (fit && fit.path===picks.path.id) matched.push(chords.find(c=>c.id==='cold'));
    grade+=matched.length;
    const [name,line] = grade>=10 ? ['天纵','几缕罕见的命线撞在一处，连卜者都收起了签。'] :
      grade>=7 ? ['惊鸿','命纸上忽有一笔飞白，此行料有奇遇。'] :
      grade>=4 ? ['藏锋','纸面尚静，细看已有暗流。'] : ['凡尘','寻常人家一盏灯，也能照到很远。'];
    return { probability, name, line, matched };
  };
  function awaken(run, out) {
    const l=run.life;
    for (const c of chords) {
      if (l.chords.includes(c.id) || !matches(run,c)) continue;
      const fx={};
      for (const [k,v] of Object.entries(c.fx)) {
        const key=k+(v>0?'Plus':'Minus'), n=l.stacks[key]||0;
        const scale=1/(1+n);
        fx[k]=k==='guard' ? v*scale : Math.sign(v)*Math.max(1,Math.round(Math.abs(v)*scale));
        l.stacks[key]=n+1;
      }
      C.applyFx(run,fx);
      l.chords.push(c.id);
      out.push({type:'result',tone:c.kind==='孤煞'?'bad':'good',text:'共鸣 · '+c.name+'　'+c.reason+'。'});
    }
  }
  M.awaken=awaken;
  // 天命只改变事件偏好。未揭示的命线到终局再交代。
  M.destinies = [
    {id:'travel', name:'浮萍随水', tag:'road', weight:18, desc:'行旅途中多遇岔路。', reveal:r=>r.realm>=2, clue:'行过两境，行囊里多了一张无字的路引。'},
    {id:'gold', name:'财星入命', tag:'trade', weight:12, desc:'更容易卷入交易与寻宝。', reveal:r=>r.stats.res>=32, clue:'有钱可使鬼推磨，也有人闻着钱味找来。'},
    {id:'debt', name:'因果缠身', tag:'bond', weight:17, desc:'更容易与人结缘。', reveal:r=>r.life.bonds.length>0, clue:'眼前这张脸，像在梦里见过。'},
    {id:'sword', name:'刀口饮雪', tag:'fight', weight:14, desc:'更常碰见争斗，也有立威之机。', reveal:()=>true, clue:'拔刀的那天，鞘里落下一片雪。'},
    {id:'hermit', name:'山中岁长', tag:'craft', weight:15, desc:'闭关、炼蛊的机缘偏多。', reveal:r=>r.realm>=3, clue:'三转才开门，门前一棵树已有碗口粗。'},
    {id:'strange', name:'异星照野', tag:'wonder', weight:9, desc:'奇遇和异象更爱找上门。', reveal:r=>r.life.dice.total>0, clue:'你把答案交给天，天上正好多了一颗星。'},
    {id:'late', name:'暮雪回灯', tag:'wonder', weight:8, desc:'隐秘机缘较多，到最后才显形。', reveal:()=>false, clue:'走完这一世才认出，雪地上的脚印一直在引路。'},
    {id:'river', name:'百川赴海', tag:'road', weight:7, desc:'远行机会较多，登仙时方知缘由。', reveal:r=>r.realm>=6, clue:'登仙一望，万条旧路在此交汇。'},
    {id:'self', name:'不受此签', tag:'craft', weight:0, desc:'改命之后，自己悟道的机会更多。', reveal:()=>true, clue:'你亲手划去签尾，留了一片空白。'}
  ];
  M.destiny = r=>M.destinies.find(x=>x.id===r.life.destiny);
  M.reveal = function (r,out,final=false) {
    const l=r.life, d=M.destiny(r);
    if (l.known || !(final || d.reveal(r))) return;
    l.known=true;
    const clue=d.reveal(r)||d.id==='late'?d.clue:'此生未及显露，合卷时方知这道命数。';
    out.push({type:'narr',text:'天命 · '+d.name+'　'+clue+' '+d.desc});
  };
  M.defy = function (r,out,reason) {
    const l=r.life;
    if (l.defied) return;
    const from=M.destiny(r).name;
    l.defied=reason;
    r.flags.defied=true;
    l.known=true;
    l.destiny='self';
    out.push({type:'result',tone:'good',text:'逆命 · '+from+' → 不受此签。'+reason+'，你亲手改写了卜辞。'});
  };
  M.init = function (r,opts,rng) {
    r.initial=JSON.parse(JSON.stringify(r.picks));
    const destiny=C.pickWeighted(M.destinies,rng).id;
    r.life={
      destiny, bornDestiny:destiny, known:false, defied:'', chords:[], stacks:{}, powers:[],
      omens:(opts.omens||[]).slice(0,3), changed:{}, changes:[], bonds:[], echoes:[], resolved:[], history:[],
      world:'', worlds:[], seen:[], themes:[], rare:[], opening:[], route:'', routeWon:false,
      dice:{total:0, best:0, good:0, bad:0, rare:0, pass:0, extra:0, results:[]}
    };
    r.recent=opts.recent||[];
    r.voice=opts.voice||'origin';
    r.inkRng=C.seeded(Math.floor(rng()*4294967296));
    M.awaken(r,r.life.opening);
    r.openChords=r.life.chords.length;
    M.reveal(r,r.life.opening);
    r.life.opening.push({type:'narr',...powerLine(r.picks.gu.id,'本命 · '+r.picks.gu.name+'　')});
    r.life.opening.push({type:'narr',text:'仙缘 · '+r.picks.fate.name+'　'+D.lines[r.picks.fate.id].intro});
    for (const text of r.life.omens) r.life.opening.push({type:'narr',text:'重抽异象 · '+text});
  };
  // 变更替换原有天赋部分，事件已经获得的加成保留。转生只在游戏核心成功检定时发生。
  M.change = function (r,key,id,out) {
    const prev=r.picks[key], o=C.option(key,id);
    if (!o || prev.id===id || (key==='aptitude' && prev.id==='tenjue')) return false;
    const was=C.option(key,prev.id), delta={};
    for (const [k,v] of Object.entries(was.stats)) delta[k]=-v;
    for (const [k,v] of Object.entries(o.stats)) delta[k]=(delta[k]||0)+v;
    if (key==='path' && r.initial.aptitude.sub) {
      const fit=aptitude.subBonus[r.initial.aptitude.sub];
      if (fit && [prev.id,id].includes(fit.path)) {
        for (const [k,v] of Object.entries(fit.stats)) delta[k]=(delta[k]||0)+(id===fit.path ? v : -v);
        r.subBonusText=id===fit.path?fit.text:'';
      }
    }
    r.picks[key]={id:o.id,name:o.name};
    if(key==='gu' && prev.id==='chunqiu') r.reviveLeft=0;
    for(const f of was.flags||[]) {
      if(!D.wheels.some(w=>(C.option(w.key,r.picks[w.key].id).flags||[]).includes(f))) delete r.flags[f];
    }
    if(key==='identity' && prev.id==='gunu') r.flags.freed=true;
    C.applyFx(r,delta,o.flags);
    const change=C.wheel(key).label+' · '+prev.name+' → '+o.name;
    r.life.changed[key]=true;
    r.life.changes.push(change);
    out.push({type:'result',tone:'good',...(key==='gu'?powerLine(id,change+'。'):{text:change})});
    return true;
  };
  M.improve = function(r,out) {
    const next={ding:'bing',bing:'yi',yi:'jia'}[r.picks.aptitude.id];
    if(next) M.change(r,'aptitude',next,out);
    else {
      C.applyFx(r,{mind:4,life:6});
      out.push({type:'result',tone:'good',text:'资质已至极处，余力化作六载寿元与一分定力。'});
    }
  };
  // 被动能力。每种本命蛊每世最多兑现一次，春秋蝉由核心的整转快照控制。
  const hits=(e,key)=>!!(e.check && e.check[key]);
  const power=(desc,when,act,oddsText='')=>({desc,when,act,oddsText});
  function powerLine(id,prefix) {
    const p=M.powers[id];
    return {text:prefix+p.desc,oddsText:p.oddsText};
  }
  function extra(fx){ return (r,t)=>C.applyFx(r,fx); }
  M.powers={
    yueguang:power('初次以战力应敌，月刃助你抢占先机。',t=>hits(t.ev,'atk'),(r,t)=>{t.p+=0.15;},'成功率至多提高十五个百分点。'),
    jiuchong:power('首次以心性过关，酒虫精炼真元，额外添三点根基。',t=>hits(t.ev,'mind')&&t.roll<t.p,extra({zz:3})),
    baishi:power('初次比力差一点落败时，再发力挽回一局。',t=>hits(t.ev,'atk')&&t.roll>=t.p&&t.roll-t.p<0.24,(r,t)=>{t.p=1;}),
    heishi:power('首次力战取胜，顺手带回战利品。',t=>hits(t.ev,'atk')&&t.roll<t.p,extra({res:6})),
    yupi:power('初次涉险失手，玉皮护住要害。',t=>t.ev.death&&t.roll>=t.p,(r,t)=>{t.death*=0.5;},'该次致死风险减半。'),
    xiaoguang:power('首次遇到靠运气的探寻，照亮暗处，额外寻得元石。',t=>hits(t.ev,'luck'),extra({res:4,luck:1})),
    shengji:power('首次受挫，生机叶化开，添十二载寿元。',t=>t.roll>=t.p,extra({life:12})),
    yuemang:power('第一次力战获胜且有大胜可取时，直接触发大胜。',t=>t.ev.great&&hits(t.ev,'atk')&&t.roll<t.p,(r,t)=>{t.great=true;}),
    xueyue:power('首次涉险，血月换来三分战力，也多一笔血债。',t=>!!t.ev.death,extra({atk:3,align:-6})),
    tongpi:power('首次斗法失手，铜皮挡下损失的元石与战力。',t=>hits(t.ev,'atk')&&t.roll>=t.p&&(t.ev.fail.fx?.res<0||t.ev.fail.fx?.atk<0),(r,t)=>{t.protect=true;}),
    diyan:power('初遇凶险，地听草预警，额外检定一次，取好的一次。',t=>!!t.ev.death,(r,t,rng)=>{t.roll=Math.min(t.roll,rng());}),
    jiandun:power('首次在非必经险境失手，遁出死地，仍承担失利代价。',t=>!t.ev.forced&&t.ev.death&&t.roll>=t.p,(r,t)=>{t.death=0;}),
    xiwang:power('首次失利后，希望蛊令下一次听天更容易得奇遇。',t=>t.roll>=t.p,r=>{r.flags.wish=true;}),
    chunqiu:power('首次非寿尽的意外身死，可回到本转之初重选一次。',()=>false)
  };
  M.atEvent=function(r,t,rng,out) {
    const g=r.picks.gu, p=M.powers[g.id];
    if (r.life.powers.includes(g.id)||!p.when(t)) return;
    p.act(r,t,rng);
    t.p=Math.min(1,t.p);
    r.life.powers.push(g.id);
    out.push({type:'narr',...powerLine(g.id,g.name+'应机 · ')});
  };
})(window);
