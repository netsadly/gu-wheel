/* 事件权重、实际出场记录、局势和有名字的因果。 */
(function(global) {
  'use strict';
  const D=global.GZ_DATA, G=global.GZ, M=G.Mandate, C=G.Core;
  const S=G.Story={};
  S.world=r=>D.worlds.find(w=>w.id===r.life.world);
  S.cooldown=function(recent,id) {
    const n=recent.findIndex(row=>row.includes(id));
    return [0.15,0.3,0.7][n] || 1.5;
  };
  function helper(r,id) {
    if(id==='line_gugu')return r.life.bonds.find(b=>b.role==='道侣');
    if(id==='friendhelp')return r.life.bonds.find(b=>b.trust>0);
    if(id==='repay')return r.life.bonds.find(b=>b.id==='c_spare'&&b.trust>0);
    return null;
  }
  S.eligible=function(r,item,worldId=r.life.world) {
    if (!C.cond(r,item.when)) return false;
    if ((item.id==='friendhelp'||item.id==='repay')&&!helper(r,item.id)) return false;
    if (item.except===r.picks.path.id || item.exceptGu===r.picks.gu.id) return false;
    if (item.single && r.life.bonds.some(x=>x.role==='道侣')) return false;
    if (item.when?.world && !item.when.world.includes(worldId)) return false;
    return true;
  };
  S.weight=function(r,e,world=S.world(r)) {
    const l=r.life;
    const special=e.forced || e.special || e.mascot || e.when?.world || e.when?.flag || e.line&&r.picks.fate.id!=='none';
    let result=e.weight*(special?1:S.cooldown(r.recent,e.id));
    if(e.tag===M.destiny(r).tag) result*=1.55;
    if(world && e.tag===world.tag) result*=1.65;
    if(e.when && !e.when.world) result*=1.8;
    if(e.line) result*=r.realm===1?0.65:1.7;
    if(l.seen.includes(e.id)) result*=0.25;
    if(l.themes.at(-1)===e.tag && !special) result*=0.65;
    return result;
  };
  S.seen=function(r,x) {
    if (!x.forced && !x.special && !x.mascot && !x.when?.world && !x.when?.flag) r.life.seen.push(x.id);
    r.life.themes.push(x.tag);
  };
  S.startRealm=function(r,rng) {
    const list=r.life.echoes.filter(x=>x.due<=r.realm).map(x=>({echo:x}));
    if(rng() < (r.life.world?0.24:0.53)){
      const candidates=D.worlds.filter(x=>!r.life.worlds.includes(x.id));
      if (candidates.length) list.unshift({world:C.pick(candidates,rng)});
    }
    return list;
  };
  S.turnWorld=function(r,w) {
    r.life.world=w.id; r.life.worlds.push(w.id);
    return [{type:'event',title:'局势 · '+w.name,text:w.text}];
  };
  // 同一转重生复用此对象。更换旁白时不重新取地名、人物或变体。
  S.context=function(r,item) {
    const source=helper(r,item.id);
    if (r.scenes[item.id] && !source) return r.scenes[item.id];
    if(source) {
      const info={person:source.name,place:source.place,variant:0};
      if(item.id==='line_gugu') info.reunion=true;
      return info;
    }
    const ctx={scene:item.scene};
    ctx.person=C.randomName(r.picks.region.id,r.textRng);
    if (ctx.person===r.name) ctx.person='过客阿七';
    ctx.place=C.fill(r,'{place}',ctx);
    ctx.foe=C.fill(r,'{foe}',ctx);
    ctx.variant=C.pick([0,1,2],r.textRng);
    r.scenes[item.id]=ctx;
    return ctx;
  };
  const variants={
    feed:['偏逢坊市断供，','粮商临时反悔，'],
    herb:['药铺悬了一张急单。','一位老药农画了张草图。'],
    wolves:['守夜人的梆子停了。','林边最后一盏灯刚刚熄灭。'],
    refine1:['旧炉修好了。','你借到一颗难得的蛊材。'],
    ambush:['路边的茶棚空无一人。','地上的脚印突然消失了。'],
    beasttide:['哨塔上连响三声急号。','山坡上的鸟群一齐飞走了。'],
    market:['市集挪到了河边。','月末最后一场赶集。'],
    friend:['一局残棋落下最后一子。','客店里只余最后一张桌子。'],
    ruins:['山洪冲出一道缺口。','旧图上缺失的一角终于补齐。'],
    c_gamble:['客栈掌柜拿它抵了宿钱。','药铺关张，最后一份私藏落到了你手里。'],
    c_spare:['来路已被山雨冲断。','入夜后，挂在树梢的风灯摇了三下。']
  };
  S.sceneText=function(r,item,ctx) {
    if(ctx.reunion) return C.fill(r,'回到{place}，道侣{person}提起命犯孤星的旧谶。雨又落了，还像从前那样共撑一把伞吗？',ctx);
    const extra=variants[item.id]?.[ctx.variant-1];
    return (extra||'')+C.fill(r,item.text,ctx);
  };
  const roles={friend:['知己',1],ally:['盟友',1],enemy:['仇敌',-1],mentor:['师长',1],student:['弟子',1],partner:['道侣',2]};
  function meet(r,action,c,ctx,out) {
    const [role,trust]=roles[action];
    const partner=action==='partner' && r.life.bonds.find(x=>x.role==='道侣');
    if(partner) return partner;
    const name=c.id==='line_elder'?'戒中前辈':c.id==='line_langya'?'云中地灵':ctx.person;
    const id=c.id;
    if (r.life.bonds.some(b=>b.id===id)) return;
    const b={id,name,role,trust,place:ctx.place,source:c.title,change:'初识'};
    r.life.bonds.push(b);
    out.push({type:'narr',text:'人物 · '+name+'　'+role+'。缘起「'+c.title+'」。'});
    if(trust>0) r.flags.friend=true;
    return b;
  }
  const changeActions={
    free:['identity','sanxiu'], wander:['identity','sanxiu'], sect:['identity','zongmen'],
    blood:['path','xue'],water:['path','shui'],strength:['path','li'],beast:['path','nu'],
    wind:['path','feng'],soul:['path','hun'],wine:['gu','jiuchong'],sword:['gu','jiandun'],
    light:['gu','xiaoguang'],jade:['gu','yupi'],langya:['fate','langya'],qiyun:['fate','qiyun']
  };
  // 改命书时，旧天赋会被移除。以实际去向和净资源代价提示，避免只显示选项本身的扣费。
  S.changeHint=function(r,o) {
    const a=o.action, fx=o.risk?.okFx||o.fx||{};
    if (a==='improve') {
      const canGrow=['ding','bing','yi'].includes(r.picks.aptitude.id);
      return (canGrow?'补全资质':'温养寿元')+(fx.res<0?' · 底蕴↓':'');
    }
    if (a==='defy'&&!r.life.defied) return '改写天命'+(fx.res<0?' · 底蕴↓':'');
    if (a==='bridge'||a==='stair') return (a==='bridge'?'升仙余机':'成尊余机')+' · 底蕴↓';
    if (o.risk?.flipGender) return '转生可解死劫';
    if (!changeActions[a]) return '';
    const [key,id]=changeActions[a], current=C.option(key,r.picks[key].id), next=C.option(key,id);
    if (current.id===id) return '';
    const cost=(fx.res||0)+(next.stats.res||0)-(current.stats.res||0);
    let hint=key==='path'?'改修'+next.name:key==='gu'?'换'+next.name:
      key==='identity'?(a==='free'?'赎身转散修':a==='wander'?'交权转散修':'入宗门'):'改换仙缘';
    if(key==='gu'&&r.reviveLeft)return hint+' · 失重生';
    if(cost<0) return hint+' · 底蕴↓';
    return hint+(o.echo?' · 有后续':'');
  };
  S.act=function(r,c,option,out,rng) {
    const a=option.action, ctx=S.context(r,c);
    let bond;
    if(roles[a]) bond=meet(r,a,c,ctx,out);
    if(changeActions[a]) M.change(r,...changeActions[a],out);
    if(a==='improve') M.improve(r,out);
    if(a==='flip') C.flip(r,out);
    if(a==='defy') M.defy(r,out,c.title);
    if(a==='bridge'||a==='stair') r.life.route=a;
    if(option.echo||bond) {
      const due=r.realm===8?9:Math.min(8,r.realm+(rng()<0.72?1:2));
      r.life.echoes.push({id:c.id,due,place:ctx.place,bondId:bond?.id||'',title:c.title,
        text:option.echo || '意料之外，旧日结下的缘分又有了下文。',kind:option.echo?'plot':'bond'});
    }
  };
  S.echo=function(r,x,rng) {
    const l=r.life;
    if (l.resolved.includes(x.id)) return [];
    l.echoes=l.echoes.filter(e=>e.id!==x.id);
    l.resolved.push(x.id);
    const b=l.bonds.find(b=>b.id===x.bondId);
    let result='你从旧事里悟到一点门道。', fx={mind:2,res:2}, tone='good';
    if(b) {
      const turn=rng();
      if (b.trust<0 && turn<0.42) {
        b.change='释怨'; b.trust=1; b.role='故交';
        result=b.name+'递来一杯酒，旧怨到此为止。'; fx={mind:3,align:5};
      } else if(b.trust<0) {
        b.change='寻仇'; b.trust--;
        result=b.name+'查到了你的落脚处，逼你舍下几件行李。'; fx={res:-4,atk:1}; tone='bad';
      } else if(turn<0.115 && b.role!=='师长') {
        b.change='反目'; b.role='仇敌'; b.trust=-1;
        result='你以为旧情还在，'+b.name+'却把你的行踪卖给了别人。'; fx={res:-3,mind:1}; tone='bad';
      } else {
        b.change='相助'; b.trust++;
        result=b.name+'认出了你，特意为你留下'+(l.world==='war'?'一件护身软甲。':'一份蛊粮。');
        fx=l.world==='war'?{guard:0.025}:{res:4,mind:1};
      }
      r.flags.friend=l.bonds.some(q=>q.trust>0);
    }
    C.applyFx(r,fx);
    l.history.push('已应 · '+x.title+'（'+x.place+'）　'+x.text+(b?result:''));
    return [{type:'event',title:'回响 · '+x.title,text:x.place+'旧事。'+x.text,result,tone}];
  };
  S.afterEvent=function(r,ev,e,out,rng) {
    if(ev.id==='slavemaster' && r.flags.freed) M.change(r,'identity','sanxiu',out);
    if(ev.id==='friend' && e.tone==='good') {
      S.act(r,ev,{action:'friend',echo:'当初相识的那位知己回到了旧地。'},out,rng);
    }
    if(ev.id==='disciple' && e.tone==='good') S.act(r,ev,{action:'student'},out,rng);
  };
  // 定制旁白只使用表现随机流，正经与毒舌均不改变任何规则。
  const sober={
    start_tenjue:'真元满窍，十绝之劫会随境界而来。', start_jia:'甲等资质，起步比同辈更快。',
    start_ding:'资质有限，路还很长。', start_mid:'开窍礼成，修行从今日开始。',
    start_demon:'既入魔道，便要担起这一身因果。', start_rare_gu:'本命异蛊，自有来历。',
    start_soul:'一点未散的执念，化为今生的气运。', ok:'此事暂告一段落。',fail:'这一次，时机尚未成熟。',
    great:'所得远超起初所求。',neardeath:'险境已过，伤痕犹在。',revive:'光阴回返，旧事重来。',
    choice_good:'一念向善，因果已种。',choice_demon:'今日所为，自有后果。',choice_neutral:'落子无悔。',
    bt_ok:'旧境已过，真元重凝。',ascend:'天地交感，自此凡仙有别。',eight:'道痕深厚，已近绝巅。',yinyang:'阴阳互换，十绝之劫已解。'
  };
  const sharp={
    ok:['这回总算没白忙。','运气不是本事，管用就行。'],fail:['吃一堑，可能还吃下一堑。','你又给后人添了一条教训。'],
    great:['旁人苦修十年，刚好没赶上。'],neardeath:['棺材铺的账，暂时挂着。'],
    choice_neutral:['这步棋妙在哪里，得等以后再编。'],bt_ok:['门槛高了，摔起来也更疼。'],
    start_mid:['命书写得平常，好在还剩不少空白。'],start_ding:['族老只看了一眼。省下的时间全归你。'],
    choice_good:['要是行善也发月例就好了。'],choice_demon:['这下仇家可不止一桌了。']
  };
  S.voice=function(r,tag) {
    if(r.voice==='sharp') return sharp[tag]||D.narration[tag];
    if(r.voice==='origin' && r.inkRng()<0.1) return sharp[tag]||D.narration[tag];
    return sober[tag]?[sober[tag]]:null;
  };
})(window);
