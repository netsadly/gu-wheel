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
    c_gamble:['客栈掌柜付不起账，拿一件旧物抵了宿钱。','药铺关张，掌柜把压箱底的私藏塞给了你。'],
    c_spare:['来路已被山雨冲断。','入夜后，挂在树梢的风灯摇了三下。']
  };
  S.sceneText=function(r,item,ctx) {
    if(ctx.reunion) return C.fill(r,'回到{place}，道侣{person}提起命犯孤星的旧谶。雨又落了，还像从前那样共撑一把伞吗？',ctx);
    const extra=variants[item.id]?.[ctx.variant-1];
    return (extra||'')+C.fill(r,(item.textByRealm&&item.textByRealm[r.realm])||item.text,ctx);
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
    return [{type:'event',title:'回响 · '+x.title,text:x.place+'的旧事，又找上门来。'+x.text,result,tone}];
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
    start_tenjue:['空窍满得发烫。往后每上一境，都要先过一道十绝之劫。'], start_jia:['甲等。族里长辈看你的眼神，都和气了几分。'],
    start_ding:['丁等。测窍石只亮了一角，你还是把那一角看了很久。'], start_mid:['开窍礼散了，你攥着第一只蛊，踏上了这条路。'],
    start_demon:['既入魔道，往后每一笔账，都记在你自己名下。'], start_rare_gu:['本命蛊伏在窍中，安静得不像一只寻常的蛊。'],
    start_soul:['前世未散的一点执念，今生化作运气，跟在你身后。'],
    // 以下几类每局会出现多次，每类准备五六句，免得同一局里撞句。
    ok:['你拍掉袖上的灰，继续赶路。','事情办妥了，你没多停，把蛊收回窍中。','这一关算是过了。你记下其中的门道。',
      '天色还早，你又往前走了一程。','你清点了一遍所得，比预想的多一点。','回头看，来路比去时好走了些。'],
    fail:['你把这件事记下，留给下一回。','亏了些东西，人还在，路也还在。','你在路边坐了一会儿，才重新起身。',
      '这一回没成。你把原因想了三遍。','空手而归。窍里的蛊也蔫了几天。','你认了这笔账，没再回头看。'],
    great:['回去的路上，行囊比来时沉了许多。','这一趟收获之丰，连你自己都没想到。','你把东西一件件摆开，看了很久。',
      '消息传开时，你已经走远了。','这份运道，够你说上好几年。'],
    neardeath:['你包好伤口，等手不抖了，才重新站起来。','血止住时，天已经亮了。','你靠着石壁喘了半夜，总算捡回一条命。',
      '那一下再偏半寸，这命书就写完了。','你躺了一个月才下得了床。窗外的树换了一茬叶子。'],
    revive:['蝉声一响，你又站回了当初的路口。'],
    choice_good:['你没有回头。那人记不记得，已经不要紧了。','这件事做完，你心里松了一口气。','没有人看见，你还是这么做了。',
      '你把那点好处让了出去，走得很轻快。','日后会怎样不知道，今晚总算睡得着。'],
    choice_demon:['你擦净了手。今日这一笔，迟早有人来收。','这一步走得干脆，回头路也就断了。','你没有多看那人一眼。',
      '这笔买卖很划算，只是你不太愿意细想。','夜里起了风，你把门关得比平时紧。'],
    choice_neutral:['棋子落下，你没再多想。','你做了决定，剩下的交给日子。','这一步不偏不倚，也不痛不痒。',
      '你把这件事放下，转身去忙别的。','对错难说，至少是你自己选的。'],
    bt_ok:['空窍里的真元换了颜色。你推开洞门，外面已是另一季。','出关那天下着雨，你在檐下站了很久。',
      '窍壁一松，真元如潮水涌进新的空处。','你睁开眼，洞府里的灯早就灭了。','又上一层。回头望去，同辈已少了一半。',
      '破境的那一刻很安静，安静得像什么都没发生。'],
    ascend:['仙窍初开，脚下的山河忽然小了一圈。'], eight:['回头望去，还能并肩说话的人已经不多了。'],
    yinyang:['换了一副身躯，十绝之劫再也认不出你。']
  };
  // 毒舌池覆盖 data.js narration 中的同名标签；未列出的标签仍回落到 narration。
  const sharp={
    ok:['这回总算没白忙。','运气不是本事，管用就行。','稳稳当当。你最近是不是偷偷拜了什么？','成了。就当是老天欠你的。',
      '赢了。不过这世上的账，迟早要还。','干净利落，像个老江湖。','你笑了一下，又很快收住。这世道，笑早了折寿。',
      '过了。坟头草又往后推了几年。','好事。别声张。','还行，没死。','这一手干得漂亮，可惜没人看见。',
      '你又活过了一天。在蛊师这行，这就算成就。','稳。','老天今天心情好。','做得不错。你的仇人们可以先失望一会儿了。',
      '过关了。别得意，后面的更难。','运气不错。不过运气这东西，是会用完的。','不错。你离活过这一转又近了一步。'],
    fail:['吃一堑，可能还吃下一堑。','你又给后人添了一条教训。','输了。好在输的只是东西，不是命。','栽了个跟头。爬起来，拍拍土。',
      '亏了。你默默记下这笔账。','这一回，天不站你这边。','失败乃成功之母。可惜这位母亲儿女太多，轮不到你。',
      '倒霉。不过倒霉的人多半长寿，他们学会了小心。','这次栽了。记住这个滋味。','蛊师的一生，大概就是一次次失败攒起来的。',
      '吃亏是福。你最近福气挺多的。','没关系，下次……如果还有下次的话。','唉。','不太顺。这世上顺的人，大多活不长。大概吧。'],
    great:['旁人苦修十年，刚好没赶上。','这运气，换个人能吹三辈子。','赚到了。你连夜换了个山洞住，免得有人眼红。',
      '大成！今晚可以多吃一碗饭。','你笑出了声，又赶紧捂住了嘴。','这种好事都能撞上，你是不是偷偷换了命格？',
      '连旁白都忍不住想夸你。','天降横财。记得低调。','有些人一辈子等不来的东西，你出门就捡着了。','这一回，袖子都兜不住了。'],
    neardeath:['棺材铺的账，暂时挂着。','你在鬼门关前转了一圈，守门的没让进。','差一口气。你把那口气攥得死死的。',
      '命悬一线。线没断。','这回真的差点没了。后背的冷汗半天没干。','阎王看了你一眼，说：下回吧。',
      '差点就交代在这里了。','命硬，是蛊师最要紧的天赋。','活下来了。代价是一身新伤，和一个不太敢回想的夜晚。'],
    choice_neutral:['这步棋妙在哪里，得等以后再编。','不偏不倚。也不痛不痒。','先这样吧。','你做了选择。对不对，以后才知道。',
      '不好不坏。人生大半的选择都是这样。','稳妥。也许太稳妥了。','两头都没得罪，两头也都没记住你。',
      '谁也不帮，最省事，也最没人情。','你把为难留给了明天的自己。'],
    bt_ok:['门槛高了，摔起来也更疼。','瓶颈应声而破。原来也不过如此。','又进一步。回头看，同辈已经少了一半。',
      '境界上来了，脾气也跟着上来了。','破境了。空窍里的真元换了颜色，你的眼神也是。','又上一层楼。楼上风景好，楼上风也大。',
      '突破成功。你的仇人们开始重新估量你了。','一转之差，天壤之别。','境界松动，水到渠成。'],
    start_mid:['命书写得平常，好在还剩不少空白。','平平无奇的开局。平平无奇的人，有时活得最久。','不好不坏。这世上大多数人都是这样开始的。',
      '中规中矩。剩下的，交给运气吧。','开局一般。不过蛊师这行，开局从来不是最要紧的。','族老点了点头，没多说一个字。这已经算夸奖了。',
      '不起眼也有好处：仇家暂时还不认得你。','资质平平，蛊粮的价钱倒是一文不少。'],
    start_ding:['族老只看了一眼。省下的时间全归你。','丁等。嗯……重在参与。','丁等资质，在族里的待遇大概和蛊粮差不多。',
      '资质差不要紧，要紧的是命硬。你命硬吗？','丁等。不过听说，有个丙等资质的人后来很了不得。','测窍石亮了一下，想了想，又灭了。',
      '领蛊的时候你排在最后。剩下那只蛊看你的眼神，也很勉强。','天赋这条路堵上了，好在命这条路还开着。','丁等也是等。至少榜上有你。'],
    choice_good:['要是行善也发月例就好了。','做好人很亏。可你今晚睡得着。','你放走的那个人，也许会记得你，也许不会。',
      '有些人一辈子只做一件好事。你这件算一件。','这世道不太奖励好人。但你还是这么做了。','善有善报？在这里不一定。但你心里舒坦。',
      '你守住了一点东西。那东西叫什么，你自己知道。','难得。','好人难做，难就难在得一直做下去。'],
    choice_demon:['这下仇家可不止一桌了。','手上沾的血，洗不掉的。不过也没人让你洗。','这一刀下去，你和从前的自己告别了。',
      '魔道就是这样：每一步都很划算，加起来就回不去了。','这一步迈出去，就回不了头了。','魔道的路，越走越宽，也越走越窄。',
      '心狠一点，路就好走一点。代价，以后再说。','你变了。不过在这个世界，不变的人都死了。','你算得很清楚，唯独没算上自己。']
  };
  S.voice=function(r,tag) {
    if(r.voice==='sharp') return sharp[tag]||D.narration[tag];
    if(r.voice==='origin' && r.inkRng()<0.1) return sharp[tag]||D.narration[tag];
    return sober[tag]||null;
  };
})(window);
