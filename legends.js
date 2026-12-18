/* 一生定评。永久外观只在入账和展示时读取，永不进入事件与检定。 */
(function(global) {
  'use strict';
  const G=global.GZ,D=global.GZ_DATA,C=G.Core,M=G.Mandate;
  const L=G.Legends={};
  const finales=[];
  const BROAD_OLD=['v_feast','v_gold','v_school','v_nameless'];
  function end(cause,id,name,seal,test,text,comment,hidden=false) {
    const item={id:'v_'+id,name,seal,finishCause:cause,rank:cause==='nine'?'无上':hidden?'奇命':cause==='old'?'有成':'未竟',
      hidden,text,comments:[comment],hint:hidden?'命纸未开。':'人生的另一种收笔。'};
    D.endings.push(item);
    finales.push({cause,item,test});
  }
  const role=(r,name)=>r.life.bonds.some(b=>b.role===name);
  const changes=(r,name)=>r.life.bonds.some(b=>b.change===name);
  const first=(r,id)=>r.initial.aptitude.id===id;
  const was=(r,id)=>r.initial.identity.id===id;
  const open=(r,id)=>r.initial.fate.id===id;
  const has=(r,id)=>r.life.chords.includes(id);
  const reached=(r,id)=>r.life.resolved.includes(id);
  end('nine','steps','无阶登天','天阶',r=>r.life.routeWon==='stair',
    '八转路尽，你押下的那一阶石梯从天外垂落。你回头记下它的位置，后来者却再也找不到第二阶。','你走过的地方，才有了路。',true);
  end('nine','free','无主之尊','自立',r=>was(r,'gunu')&&r.flags.freed,
    '你翻遍五域，只为找到当年那本奴契。成尊后写下的第一道令，是让它从此再无下一页。','世上最后能替你签名的人，只有你自己。',true);
  end('nine','rise','尘埃摘星','摘星',r=>first(r,'ding')&&has(r,'ash'),
    '开窍时说你根骨平庸的人早已入土。你在原来的测窍石旁种了一棵树，供来日落选的人乘凉。','第一眼看错你的人，何止一位。',true);
  end('nine','against','逆命执笔人','逆命',r=>r.life.defied&&r.life.chords.length>=2,
    '天命落款处只剩一道空白。你不肯添上尊号，转身在空白处写下凡人时用的名字。','落笔的手没有交给天。',true);
  end('nine','chance','天地一掷','掷天',r=>r.life.dice.best>=4,
    '最后一枚铜钱在掌中立住了。你跨过九转的界限，它还没决定该往哪边倒。','最会掷骰子的人，最终成了庄家。',true);
  end('nine','travel','过客留灯','人间',r=>r.life.bonds.filter(b=>b.trust>=2).length>=2,
    '成尊那日，山门没有鼓乐。只有几位故人各提一盏旧灯，把你从云端接回了人间。','有人记得尊号，也有人还喊你的小名。',true);
  end('death','betray','断弦有声','旧怨',r=>changes(r,'反目'),
    '气息断绝之前，你忽然想明白了那一次背叛。答案来得迟了些，你终于松开了紧握的手。','一把刀留下的痕迹，有时比一道誓约长久。');
  end('death','paper','未寄出的信','未寄',r=>role(r,'道侣'),
    '你倒下时，行囊最里面缝着一封没有写完的信。数年后故人将它收起，在落款处画了一柄伞。','原定的归期，成了年年祭酒的日子。');
  end('death','throw','好运用尽','空掷',r=>r.life.dice.best>=4,
    '你曾在同一桩事上接连听见天意。这一次你等了许久，耳边只剩风声。','再试一次的念头，比呼吸多留了一瞬。');
  end('death','torn','半截命签','断签',r=>r.life.defied,
    '你早已改过一次命签，却没来得及把这一页写完。后人捡到残纸，仍能认清你用力划去的那一笔。','改过的命，也是真活过的命。');
  end('death','wrong','天才迟暮前','早霜',r=>first(r,'jia')&&r.realm<=2,
    '最好的蒲团还为你留在学堂前排。开春收徒时，有人将它轻轻挪回了墙边。','高处的第一步，也可能踏空。');
  end('death','wilderness','归途无碑','山野',r=>was(r,'lieren')&&r.realm<=4,
    '荒草盖住了最后一串脚印。没有墓碑，只有远方村子的老人还记得，有一个猎户曾走出深山。','生于山野，终归山野。');
  end('death','hunger','玉碎金空','金空',r=>r.stats.res>=45,
    '多年后，拾荒者在你倒下的地方发现了一批封得很好的蛊材。你攒了半生，终于有人用上了。','最后一袋元石没能换来明天。');
  end('death','eclipse','蝉声已尽','蝉寂',r=>r.revived,
    '同样的寂静你曾经历过一次。这一回没有蝉鸣，光阴只肯向前走。','重来一回，已经多走了许多路。',true);
  end('btdeath','shore','离岸三寸','渡桥',r=>r.life.route==='bridge'&&r.realm===5,
    '升仙那刻，桥影已近在咫尺。真元却先一步涣散，水面替你合上了那条未走的路。','有桥，也得来得及踏上去。');
  end('btdeath','alone','独叩天门','独叩',r=>open(r,'gugu')&&r.realm>=5&&!r.life.bonds.length,
    '冲关之夜，无人替你护法。天亮时洞门依旧紧闭，山口的灯已冷了。','最后一关，只有风听过你的名字。');
  end('btdeath','soul','一梦两空','梦断',r=>r.picks.path.id==='hun'&&r.realm>=3,
    '窍壁崩裂，魂魄仍误以为身在梦中。你朝梦外走了许久，也没有再醒来。','残梦不知身是客。');
  end('btdeath','old','此门不收天才','门闭',r=>first(r,'jia')&&r.realm===5,
    '每次考校你都在最前面。升仙这一关却没有榜单，只有一尺一尺熄灭的灯。','人人以为你能过去。');
  // 花酒与灯火的条件较窄，排在宽泛的「故人」类结局之前，免得总被截走。
  end('old','brew','酒尽花开','花酒',r=>reached(r,'line_huajiu'),
    '临终前你把酒窖封在山腹。百年后有人循香而来，石门前开满了不知名的小花。','上一段传承的终点，是下一段的起点。');
  end('old','lantern','人间灯火','灯明',r=>r.stats.align>=28,
    '你未能多留一日，沿途受过照拂的人却每年为你点灯。灯连成一条通往故乡的路。','有人愿意记得，便已多活几年。');
  end('old','school','衣钵有人','传薪',r=>role(r,'弟子')&&r.realm>=4,
    '你在最后一次讲学时把座位让给了弟子。春去秋来，山上那间小屋始终传出翻书声。','道未尽处，自有后来人。');
  end('old','umbrella','春山共老','共老',r=>role(r,'道侣'),
    '你把两个人的足迹画成一轴长卷。墨尽时，窗外山色入画，窗内茶水尚温。','长生难求，有人同看白头也好。');
  end('old','feast','旧友满堂','故人',r=>has(r,'sworn'),
    '暮年最后一个生辰，旧友或亲至，或托来一坛酒。你数了数席上的杯子，比想象中多。','满堂来客里，没有一个是为修为而来。');
  end('old','nameless','自撰命书','亲书',r=>reached(r,'line_none'),
    '那根空签的故事，你讲给了许多人。晚年有人问起卜者算得准不准，你只让他自己拿起刻刀。','空白处，写得下一生。');
  end('old','black','恶名长生','留恶',r=>r.stats.align<=-45,
    '你在仇家找上门之前先走完了寿数。此后许多年，小孩子仍能从大人的警告里听见你的名字。','名字比你活得久，只是名声不太好。');
  end('old','gold','一城之富','藏金',r=>r.stats.res>=50,
    '你留下一串仓门钥匙和半部账册。清点的人一辈子也没理清，哪一笔才是你最看重的买卖。','最后一笔账，记的是寿数。');
  end('old','liberation','此生归我','无契',r=>was(r,'gunu')&&r.flags.freed,
    '有人问你这辈子最开心的是哪一天。你摸了摸手腕，说是自己决定何时醒来的那个早晨。','一张薄纸烧尽，才有后来的岁月。');
  end('old','hermit','空山有客','归山',r=>r.picks.identity.id==='sanxiu'&&r.realm>=5&&!r.life.bonds.length,
    '你把洞府留给了下一个路过的人。门楣上刻着一句话，进来避雨，不必拜师。','独来独往，也曾替后来人撑伞。');
  end('old','new','改命而终','新篇',r=>r.life.defied,
    '一生写到最后，你把当年的旧签放回筒中。若再抽一次，想来也认不出如今的字迹。','未必长生，确实活过自己的命。');
  end('old','tiny','细水照天','细流',r=>first(r,'ding')&&r.realm>=6,
    '年老后，你回到当初开窍的地方。那个只占两三成的小小空窍，到底盛过一方天地。','水浅之处，也能映出整片天。');
  end('old','ink','星河入纸','墨星',r=>r.life.dice.rare,
    '异象消退了许多年。你合眼时，一道金色星河从纸上升起，把最后的夜路照得很亮。','同一片星河，你见过两回。',true);
  L.ending=function(r,cause) {
    // 原版直接指定的死因由 Core 优先处理。特殊九转与转生优先保留原命书。
    if(cause==='nine' && (r.picks.fate.id==='tianwai'||r.flags.tenjue)) return null;
    if(r.flags.yinyang&&r.realm>=6&&r.realm<9) return null;
    // 七转寿终本身就少，宽泛的几条暮年结局在七转让位给「七转寿终」，免得它几乎见不到。
    const yieldR7=cause==='old'&&r.realm===7;
    return finales.find(e=>e.cause===cause&&!(yieldR7&&BROAD_OLD.includes(e.item.id))&&e.test(r))?.item||null;
  };
  L.reviews=function(r) {
    const a=[], l=r.life, d=l.dice;
    if(l.routeWon) a.push('另辟仙途');
    if(l.defied) a.push('亲手改命');
    if(r.revived) a.push('一转两生');
    if(first(r,'ding')&&r.realm>=6) a.push('凡根登仙');
    if(r.flags.freed) a.push('斩断奴契');
    if(changes(r,'反目')) a.push('故人反目');
    else if(role(r,'道侣')) a.push('并肩有侣');
    else if(l.bonds.length>=2) a.push('故交满路');
    if(d.best>=3) a.push('听天'+d.best+'连');
    else if(d.good) a.push('偶逢奇运');
    if(l.chords.length>=2) a.push('命格交响');
    if(r.stats.res>=40) a.push('家资丰厚');
    else if(r.stats.res<=8) a.push('两袖清风');
    a.push(r.stats.align>=15?'侠心未泯':r.stats.align<=-15?'魔心渐深':'自有行止');
    a.push(r.realm>=9?'立于绝巅':r.realm>=6?'仙凡两见':r.realm>=4?'凡间翘楚':'微尘一世');
    a.push(M.destiny(r).name);
    return a.slice(0,5);
  };
  // 旧档沿用既有成就 ID，新增成就只检验本局或 V2 生涯。
  for (const a of D.achievements) a.group=['a_first','a_ten','a_hundred','a_souls','a_half'].includes(a.id)?'轮回':'蛊途';
  function achievement(group,id,name,desc,test,hidden=false) {
    D.achievements.push({group,id:'v_'+id,name,desc,test,hidden});
  }
  function group(name) {return (...args)=>achievement(name,...args);}
  const chord=group('共鸣'), die=group('听天'), life=group('蛊途'), bond=group('故人'), rare=group('秘闻'), wheel=group('轮回');
  chord('first','命弦初响','一世中首次触发共鸣。',r=>r.life.chords.length>0);
  chord('two','和弦','一世留下两种共鸣。',r=>r.life.chords.length>=2);
  chord('three','三才相应','一世留下三种共鸣。',r=>r.life.chords.length>=3);
  chord('four','满纸风雷','一世留下四种共鸣。',r=>r.life.chords.length>=4,true);
  chord('change','命格再醒','开局后才觉醒新的共鸣。',r=>r.life.chords.length>r.openChords);
  chord('paradox','两面一心','触发一次反差共鸣。',r=>M.chords.some(x=>x.kind==='反差'&&has(r,x.id)));
  chord('joke','天道有趣','触发一次奇趣共鸣。',r=>M.chords.some(x=>x.kind==='奇趣'&&has(r,x.id)));
  chord('secret','墨外之音','触发一次隐藏共鸣。',r=>M.chords.some(x=>x.kind==='隐藏'&&has(r,x.id)),true);
  for(const [key,title] of [['luck','天运在我'],['double','门内有魔'],['frail','草芥也有名'],['wine','一盏花酒'],['cold','绝体逢道'],['free','命由我造']]) {
    const c=M.chords.find(x=>x.id===key);
    chord('ch_'+key,title,'点亮「'+c.name+'」。',r=>has(r,key),true);
  }
  die('start','交给天意','第一次听天由命。',r=>r.life.dice.total>0);
  die('good','天降奇缘','听天时得到一次奇遇。',r=>r.life.dice.good>0);
  die('twice','福无双至？','同一世两次得到听天奇遇。',r=>r.life.dice.good>=2);
  die('cost','福祸相依','一世里既得奇遇也曾失手。',r=>r.life.dice.good>0&&r.life.dice.bad>0);
  die('pass','见好就收','有机会继续时主动收手。',r=>r.life.dice.pass>0);
  die('door','还有一条路','通过听天开启并完成余缘。',r=>r.life.dice.extra>0);
  die('triple','事不过三','同一件事连续听天三次。',r=>r.life.dice.best>=3);
  die('fourth','第四声','命线开始变细时仍继续听天。',r=>r.life.dice.best>=4);
  die('five','一线悬天','单次连到第五次。',r=>r.life.dice.best>=5,true);
  die('save','随心不随天','一世亲自决定至少四道题，全程未听天。',r=>r.choices.length>=4&&r.life.dice.total===0);
  die('sky','虚空落墨','遇到墨色倒流的星河异象。',r=>r.life.dice.rare>0,true);
  life('low','凡根求仙','丁等开局并成功升仙。',r=>first(r,'ding')&&r.realm>=6);
  life('rise','补尽天缺','改变了开局的资质等级。',r=>r.life.changed.aptitude);
  life('slave','出门不问人','以蛊奴出身，重获自由。',r=>was(r,'gunu')&&r.flags.freed);
  life('free','无契登仙','以蛊奴出身走到六转。',r=>was(r,'gunu')&&r.realm>=6);
  life('none','无缘亦有缘','没有仙缘开局，仍走到六转。',r=>open(r,'none')&&r.realm>=6);
  life('path','半途换道','改变原有的主修流派。',r=>r.life.changed.path);
  life('gu','本命有变','更换过本命蛊。',r=>r.life.changed.gu);
  life('fate','缘起后来','在局内改变仙缘。',r=>r.life.changed.fate);
  life('alter','面目全新','一世改变三次命书。',r=>r.life.changes.length>=3);
  life('destiny','改签之人','改变最初的天命。',r=>!!r.life.defied);
  life('route','门外有门','在通常冲关机会耗尽后，以另一条路跨境。',r=>r.life.routeWon,true);
  life('age','百年回首','结局时活过一百岁。',r=>r.age>=100);
  life('ancient','五百春秋','结局时活过五百岁。',r=>r.age>=500);
  life('truce','归去来兮','主动选择隐退山林。',r=>r.ending==='retire');
  life('martyr','舍身护族','亲自决定为族人赴死。',r=>r.ending==='martyr');
  life('anti','偏不服输','逆命后走到仙境。',r=>r.life.defied&&r.realm>=6);
  life('power','应声而动','触发一次本命蛊的自动能力。',r=>r.life.powers.length>0);
  life('rich','富甲一方','一世结束时底蕴达到五十。',r=>r.stats.res>=50);
  life('poor','囊中见底','一世结束时底蕴不超过五。',r=>r.stats.res<=5);
  bond('meet','萍水相逢','一世里有两位值得写进命书的人。',r=>r.life.bonds.length>=2);
  bond('reunion','山水有相逢','人物后续带来一次援手。',r=>changes(r,'相助'));
  bond('vendetta','冤家路窄','被旧敌找上门来。',r=>changes(r,'寻仇'));
  bond('betray','前尘反目','一位旧识背叛了你。',r=>changes(r,'反目'));
  bond('peace','一杯释怨','和旧日仇敌达成和解。',r=>changes(r,'释怨'));
  bond('pair','两盏春灯','结下一段道侣之缘。',r=>role(r,'道侣'));
  bond('student','授业有成','结局时仍有弟子追随。',r=>role(r,'弟子'));
  bond('teacher','师恩难忘','结识一位师长。',r=>role(r,'师长'));
  bond('friends','故交四方','同一世结识四人。',r=>r.life.bonds.length>=4);
  bond('return','旧事有回音','一世兑现两次延后的因果。',r=>r.life.resolved.length>=2);
  bond('loop','三生有信','一世兑现至少三条后续。',r=>r.life.resolved.length>=3);
  rare('omen','另一声蝉鸣','重抽时见到特殊异象。',r=>r.life.omens.length>0,true);
  rare('meteor','梦外成尊','天外之魔以九转结束此世。',r=>r.ending==='tianwai',true);
  rare('second','第二次心跳','春秋蝉重生后登仙。',r=>r.revived&&r.realm>=6,true);
  rare('mirror','镜中重逢','转生之后重新面对旧友。',r=>r.usedChoice.s_mirrors,true);
  rare('sign','纸上故乡','亲眼见到天外石板后续。',r=>reached(r,'line_tianwai'),true);
  rare('late','暮雪回灯','终局揭示暮雪回灯。',r=>r.life.destiny==='late',true);
  rare('weather','见过沧桑','一世见证三次局势变动。',r=>r.life.worlds.length>=3);
  rare('title','收下墨宝','得到一枚永久称号。',(r,s)=>Object.keys(s.titles).length>0);
  rare('aura','墨上生花','得到一种专属特效。',(r,s)=>Object.keys(s.auras).length>0,true);
  wheel('gather','共鸣小集','收集十种共鸣。',(r,s)=>Object.keys(s.chords).length>=10);
  wheel('gather2','命书成卷','收集二十种共鸣。',(r,s)=>Object.keys(s.chords).length>=20);
  wheel('again','听风百次','V2 生涯累计听天一百次。',(r,s)=>s.stats.rolls>=100);
  wheel('nines','天外有天','V2 生涯三次成尊。',(r,s)=>s.stats.nine>=3);
  wheel('sixes','仙人十世','V2 生涯十次抵达仙境。',(r,s)=>s.stats.six>=10);
  wheel('gallery','藏卷十题','见证十种不同结局。',(r,s)=>Object.keys(s.codex).length>=10);
  wheel('echo','万般皆见','在 V2 分别以八种身份开局。',(r,s)=>Object.keys(s.stats.identity).length===8);
  wheel('body','资质五境','在 V2 分别抽到过五档资质并入局。',(r,s)=>Object.keys(s.stats.aptitude).length===5);
  L.titles=[
    ['fortune','命中有星','一世听天开出两次奇遇',r=>r.life.dice.good>=2],
    ['quiet','守灯人','与道侣重逢',r=>r.life.bonds.some(x=>x.role==='道侣'&&x.change==='相助')],
    ['pact','破契客','挣脱奴契后登仙',r=>r.flags.freed&&r.realm>=6],
    ['harmony','三弦客','一世点亮三种共鸣',r=>r.life.chords.length>=3],
    ['cicada','昨夜来客','重抽遇到异象',r=>r.life.omens.length>0],
    ['king','云上题名','九转成尊',r=>r.realm===9],
    ['lotus','雨中客','遇见橙色小蛊',r=>!!r.flags.mascot],
    ['free','不问天','亲手改变天命后飞升',r=>r.life.defied&&r.realm>=6],
    ['body','阴阳客','服下转生蛊并越过五转',r=>r.flags.yinyang&&r.realm>=6],
    ['soul','再世人','春秋蝉令光阴倒流',r=>r.revived]
  ].map(([id,name,desc,test])=>({id,name,desc,test}));
  L.auras=[
    {id:'ink',name:'星河入纸',seal:'星河',desc:'墨色倒流，金星浮起',test:r=>r.life.rare.includes('ink')},
    {id:'bamboo',name:'青竹逆风',seal:'逆风',desc:'异路破境，青叶回旋',test:r=>r.life.routeWon},
    {id:'moon',name:'月满十方',seal:'满月',desc:'十绝成尊，银月凌空',test:r=>r.realm===9&&r.flags.tenjue},
    {id:'fire',name:'赤霞映雪',seal:'赤霞',desc:'五次连听，赤霞流转',test:r=>r.life.dice.best>=5}
  ];
  L.summary=function(r) {
    const l=r.life;
    return {
      initial:Object.fromEntries(D.wheels.map(w=>[w.key,r.initial[w.key].id])),
      growth:Object.fromEntries(Object.keys(D.statBase).map(k=>[k,[r.initialStats[k],r.stats[k]]])),
      body:r.initial.aptitude.sub||'',destiny:l.destiny,born:l.bornDestiny,defied:l.defied,
      changes:l.changes.slice(),reviews:r.reviews.slice(),chords:l.chords.slice(),
      choices:r.choices.map(x=>x.title+' · '+x.label),
      bonds:l.bonds.map(x=>x.name+' · '+x.role+' · '+x.change+'（'+x.place+' · '+x.source+'）'),
      echoes:l.history.concat(l.echoes.map(x=>'未了 · '+x.title+'（'+x.place+'）　此生未等到回音。')),
      worlds:l.worlds.slice(),rolls:l.dice.total,best:l.dice.best,omens:l.omens.slice(),title:'',aura:'',
      legendary:r.realm===9||l.rare.length>0||l.dice.best>=5||r.revived
    };
  };
})(window);
