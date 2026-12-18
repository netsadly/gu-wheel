/* =====================================================================
 * 命书技（紫色及以上命书的专属命途）
 * ---------------------------------------------------------------------
 * 抽到「奇」及以上品质的命书，这一世会多出三样东西：
 *   1. 命书技：普通抉择里，符合标签的那一题，「听天由命」会换成专属选项。
 *      次数：奇 2 次 · 绝 3 次 · 仙 / 隐 4 次。用完才变回听天由命。
 *   2. 专属抉择：只有这张命书才会遇到的两道题，第三个选项必是命书技（不耗次数）。
 *   3. 后续命途：命书技累计用到 2 次、4 次，各解锁一段专属事件；
 *      用得够多，还会走向专属结局（隐藏结局）与成就。
 *
 * 一条命书技的写法：
 *   move   技名        desc  抽到时和开局时给玩家看的说明
 *   tags   能在哪类抉择里出现（fight 打斗 / trade 交易 / craft 炼制 / bond 结缘 / road 行路 / wonder 奇遇）
 *   moves  每类抉择下的具体做法：[按钮文字, 动作描写, 成功文字, 成功fx, 失败文字, 失败fx, 失败后果]
 *          失败后果可写 'enemy'（结下仇人）或省略；成功后果写在 okAction（如 'friend'）
 *   check / diff   检定（与普通事件同一套公式，转数越高略难）
 *   choices 两道专属抉择；beats 两段后续；ending 专属结局；ach 专属成就
 *
 * 原著设定拿不准的地方都标了 TODO，方便校对。
 * ===================================================================== */
(function (global) {
  'use strict';
  const G = global.GZ, D = global.GZ_DATA, C = G.Core, M = G.Mandate, S = G.Story, L = G.Legends;
  const Sign = G.Sign = {};
  const SIGNS = Sign.list = [];
  const CHARGES = { 3: 2, 4: 3, 5: 4, 6: 4 };
  const TAG_NAME = { fight: '打斗', trade: '交易', craft: '炼制', bond: '结缘', road: '行路', wonder: '奇遇' };

  function sig(key, id, def) {
    def.key = key; def.id = id;
    def.option = C.option(key, id);
    def.tier = M.rarity(C.wheel(key), def.option);
    def.charges = CHARGES[def.tier] || 2;
    SIGNS.push(def);
  }

  /* ================================================================
   * 一、十四条命书技
   * ============================================================== */

  // ---------- 偷道（奇）---------- TODO: 偷道杀招、盗天魔尊的具体设定请校对
  sig('path', 'tou', {
    move: '顺手', desc: '偷道之人，手比心快。打斗、交易、奇遇、结缘时可以顺手偷走蛊虫、消息或资源；失手会结仇。',
    tags: ['fight', 'trade', 'wonder', 'bond'], check: { luck: .5, mind: .3, atk: .2 }, diff: 26,
    moves: {
      fight: ['偷他的蛊', '交手的间隙，你的手指在对方袖口停了一瞬。',
        '回到住处，袖里多了一只还在挣扎的战蛊。', { atk: 5, align: -4 },
        '那只蛊认主，反咬了你一口。对方记住了你的脸。', { atk: -2 }, 'enemy'],
      trade: ['偷他的底价', '你借着看货，把对方的账簿翻到了最后一页。',
        '你记下了他压价的底线，这笔买卖多赚了三成。', { res: 7, align: -3 },
        '账簿里夹着一根头发。第二天，整条街都知道有人动过它。', { res: -3 }, 'enemy'],
      wonder: ['偷一线天机', '别人还在推敲，你已经把石碑上的拓印揣进了怀里。',
        '拓印背面写着秘境开启的时辰。你比所有人早到一步。', { luck: 3, mind: 2 },
        '拓印是假的，真碑早被人换走。你白白背了个贼名。', { mind: -2 }],
      bond: ['偷听', '你在墙角听完了整场密谈。',
        '你知道了谁会在三年后背叛谁，提前把自己摘了出去。', { mind: 3, luck: 2, align: -2 },
        '说话的人早就发现了你，那番话是说给你听的。', { res: -3 }]
    },
    choices: [
      { title: '失窃的本命蛊', realms: [2, 4], tag: 'fight',
        text: '{place}的黑市上，有人在兜售一只刚偷来的本命蛊，蛊的原主人正满城寻找。',
        options: [
          ['买下归还', '你花光积蓄，把蛊还给了失主。他的眼眶红了很久。', { res: -5, align: 8, mind: 2 }, 'friend', '失主后来成了一方豪强。他还记得那一袋元石。'],
          ['转手再卖', '你压价买下，又抬价卖给了另一个人。', { res: 7, align: -6 }]
        ],
        sign: ['把贼也偷了', '你没花一块元石。等那贩子发觉，钱袋和蛊都不见了。',
          '你把蛊还给失主，钱袋留给自己。两边都欠了你一份人情。', { res: 6, align: 2, luck: 2 },
          '贩子是个老手，反手扣住了你的腕子。你赔了一大笔才脱身。', { res: -6 }] },
      { title: '天庭密库', realms: [6, 8], tag: 'wonder',
        text: '传闻天庭密库里锁着一枚能偷走寿元的仙蛊。守库的仙将每隔百年换一次岗。', // TODO: 天庭密库为本游戏虚构
        options: [
          ['远远看一眼', '你在云外站了一夜，记下了换岗的时辰。', { mind: 3 }],
          ['转身离开', '有些东西，偷到了也守不住。', { life: 6, mind: 1 }]
        ],
        sign: ['偷天', '换岗那一刻，你从两道目光的缝隙里穿了过去。',
          '密库里少了一只仙蛊，多了一张写着「借」字的纸条。', { atk: 6, life: 20, luck: 3, align: -6 },
          '仙将的刀擦着你的耳朵过去。你逃了出来，从此在天庭挂了名。', { atk: -3, res: -6 }] }
    ],
    beats: [
      { title: '失主上门', tag: 'bond', text: '一个你偷过的人找上了门。他没带刀，带了一本账。',
        check: { mind: .6, luck: .4 }, diff: 32,
        ok: ['你把他的东西原样还了回去，还多添了一成。他合上账本，从此不再追究。', { mind: 3, align: 4 }],
        fail: ['他把账本摔在你面前，每一笔都记得清清楚楚。你只好照价赔偿。', { res: -6 }] },
      { title: '盗亦有道', tag: 'wonder', text: '江湖上开始流传一个没人见过脸的贼。说书人讲到你时，台下有人偷偷记笔记。',
        check: { luck: .6, mind: .4 }, diff: 34,
        ok: ['有个少年在你门口等了三天，求你收他为徒。你教他的第一课是：先学会不偷。', { mind: 4, luck: 3 }],
        fail: ['名声太响，连你自己的钱袋也被人摸走了。', { res: -5, luck: 1 }] }
    ],
    endings: [
      { cause: 'nine', id: 'sg_tou_nine', name: '偷天换日', seal: '盗天',
        text: '你偷走的最后一样东西，是自己的命数。九转那日，天地少了一条规矩，多了一个笑着的人。',
        comment: '有人说你是盗天魔尊的传人。你只说：「那是他的，这是我的。」' }, // TODO: 盗天魔尊与偷道的关系请校对
      { cause: ['death', 'btdeath'], id: 'sg_tou', name: '贼不走空', seal: '空手',
        text: '你最后一次伸手，摸到的是一把刀。人们在你怀里找到一本账，偷过谁、还过谁，一笔不差。',
        comment: '偷了一辈子，这一回空着手走。' }
    ],
    ach: ['妙手空空', '一世里「顺手」得手四次。', st => st.ok >= 4]
  });

  // ---------- 智道（奇）---------- TODO: 智道、智慧蛊、星宿仙尊设定请校对
  sig('path', 'zhi', {
    move: '推演', desc: '智道以念头推演人心与后果。结缘、交易、炼制、奇遇时可以先推演，走最稳的一步。',
    tags: ['bond', 'trade', 'craft', 'wonder'], check: { mind: .8, zz: .2 }, diff: 32,
    moves: {
      bond: ['推演人心', '你把对方说过的每一句话，在心里重排了一遍。',
        '你看穿了他真正想要的东西，三言两语便成了交。', { mind: 3, align: 2, luck: 1 },
        '推演到第七步，你发现自己漏算了感情这一项。', { mind: -2 }, null, 'friend'],
      trade: ['推演行情', '你把半年的货价排成了一张表。',
        '三个月后行情果然翻转，你提前囤下的货卖出了高价。', { res: 7, mind: 1 },
        '你算准了行情，没算准对手会砸盘。', { res: -4 }],
      craft: ['推演到底', '你在纸上先推演了一百遍，才走第一步。',
        '一次即成。旁人都以为你运气好。', { zz: 3, mind: 2 },
        '纸上推得完美无缺，可蛊虫不识字。', { res: -3 }],
      wonder: ['推演天机', '你闭目推演，念头分成了好几股。',
        '你算出了秘境开启的方位，比旁人早到了半日。', { luck: 3, mind: 2 },
        '念头推演过度，你头痛了整整三天。', { mind: -3, life: -2 }]
    },
    choices: [
      { title: '一盘残局', realms: [1, 3], tag: 'craft',
        text: '{place}的茶棚里，一位老人摆着一盘残局，说解开的人可以拿走棋盘下压着的蛊方。',
        options: [
          ['照棋谱解', '你翻出记熟的棋谱，按部就班解了七步。', { mind: 3 }],
          ['掀了棋盘', '你直接掀开棋盘拿走蛊方。老人笑了笑，没有拦你。', { res: 5, align: -4 }]
        ],
        sign: ['推演到底', '你没有看棋谱，把每一种可能都在心里走了一遍。',
          '第四十九步，老人投子认输。他说这盘棋摆了三十年，你是第一个走到底的人。', { mind: 5, zz: 3 },
          '推到第四十八步，你漏算了一子。老人摇摇头，把蛊方收了回去。', { mind: -2 }] },
      { title: '谁在说谎', realms: [4, 7], tag: 'bond',
        text: '三位蛊仙同时来访，都说自己手里有同一处仙蛊遗迹的真图。',
        options: [
          ['都信一点', '你把三份图拼在一起，走了不少冤枉路。', { res: -2, luck: 2 }],
          ['都不信', '你闭门谢客。三人各自离去时，脸色都不太好看。', { mind: 2 }]
        ],
        sign: ['一念三分', '你把念头分成三股，同时推演三个人的言行。',
          '第二个人说了谎，第三个人漏了一个细节。你顺着那个细节，找到了真正的遗迹。', { luck: 4, res: 6, mind: 3 },
          '你推演出三个人都在说谎，却没推演出他们是一伙的。', { res: -6 }] }
    ],
    beats: [
      { title: '念头生念', tag: 'wonder', text: '推演得多了，你的念头开始自己推演起来。',
        check: { mind: 1 }, diff: 34,
        ok: ['你学会了让念头替你想事情。有些难题，睡一觉就有了答案。', { mind: 5 }],
        fail: ['一个念头钻进了牛角尖，你闷了整整一个月。', { mind: -3 }] },
      { title: '一刹之明', tag: 'wonder', text: '某一夜，所有的推演都指向了同一个答案。',
        check: { mind: .7, luck: .3 }, diff: 36,
        ok: ['你在纸上写下一行字。第二天醒来，已经看不懂自己写了什么，只记得那一刻很亮。', { mind: 6, zz: 3 }],
        fail: ['你差一点就看清了，却被窗外的鸡叫打断了。', { mind: 1 }] }
    ],
    endings: [
      { cause: 'old', id: 'sg_zhi', name: '算尽此生', seal: '算尽',
        text: '你推演了一辈子，最后一次推演的是自己的死期，分毫不差。',
        comment: '算无遗策，唯独没算要不要多活几年。' }
    ],
    ach: ['算无遗策', '一世里「推演」从未失算，且用了三次以上。', st => st.used >= 3 && st.fail === 0]
  });

  // ---------- 宇道（绝）---------- TODO: 宇道手段、福地与洞天的关系请校对
  sig('path', 'yu', {
    move: '挪移', desc: '宇道拨弄空间。打斗、行路、奇遇时可以挪开险处、挪来机缘。',
    tags: ['fight', 'road', 'wonder'], check: { zz: .4, luck: .3, mind: .3 }, diff: 30,
    moves: {
      fight: ['挪开一步', '对方的杀招落下时，你站的那块地方忽然空了。',
        '你出现在他身后。这一战结束得很快。', { atk: 5 },
        '挪移偏了一尺，你挪进了自己布下的圈套。', { atk: -2, life: -2 }],
      road: ['缩地成寸', '你把前路折起来，一步跨过了半座山。',
        '旁人要走一个月的路，你三天就到了。省下的时间全拿来修行。', { life: 6, zz: 2 },
        '你挪到了一片没人认识的荒原，绕了半年才回来。', { life: -4, res: -2 }],
      wonder: ['隔空取物', '秘境深处的东西，你没有走进去拿。',
        '你只是伸了伸手，它就落在了你掌心。', { luck: 3, res: 5 },
        '取来的只是一块石头。真东西被别人拿走了。', { luck: -1 }]
    },
    choices: [
      { title: '无门之屋', realms: [2, 4], tag: 'wonder',
        text: '{place}有一间没有门的石屋，屋里的灯三百年没灭过。',
        options: [
          ['凿墙而入', '你凿了七天七夜，墙上只多了一道浅痕。', { atk: 3 }],
          ['守在屋外', '你在屋外打坐，听了一夜屋里的风声。', { mind: 3 }]
        ],
        sign: ['挪进屋里', '你没有凿墙，把自己挪到了墙的另一边。',
          '灯下压着一卷宇道手札。前任主人在最后一页写着：「我出不去了。」', { zz: 4, mind: 3, luck: 2 },
          '你挪进去了，却怎么也挪不出来，困了三个月才找到一道缝。', { life: -5 }] },
      { title: '福地裂隙', realms: [6, 8], tag: 'wonder',
        text: '你的福地边缘裂开一道缝，缝的另一边是另一片天地。',
        options: [
          ['补上裂缝', '你花了十年补好裂缝，福地安稳如初。', { res: 4, life: 5 }],
          ['任它敞着', '裂缝里时常吹进陌生的风。', { luck: 3 }]
        ],
        sign: ['撑成洞天', '你没有补它，反而把裂缝一寸寸撑开。',
          '福地成了洞天。从此你的地盘上，有了第二片天空。', { res: 10, luck: 4, atk: 3 },
          '撑到一半裂缝合拢，夹断了福地的一角。', { res: -8 }] }
    ],
    beats: [
      { title: '空间残影', tag: 'wonder', text: '你常常在不同的地方，看见自己的影子。',
        check: { mind: .6, zz: .4 }, diff: 33,
        ok: ['那是你挪移时留下的残影。你学会了把它们当作替身。', { guard: 0.03, mind: 2 }],
        fail: ['残影越来越多，你有时分不清哪一个才是自己。', { mind: -3 }] },
      { title: '一步千里', tag: 'road', text: '有人说在东海看见了你，同一天，又有人在北原看见了你。',
        check: { zz: .5, luck: .5 }, diff: 35,
        ok: ['你确实都在。这片天地对你来说，已经没有远方了。', { atk: 4, luck: 3, zz: 2 }],
        fail: ['你挪得太远，回来时，故人已经搬走了。', { mind: -2 }] }
    ],
    endings: [
      { cause: 'btdeath', id: 'sg_yu', name: '迷失虚空', seal: '虚空',
        text: '最后一次挪移，你挪进了天地的夹缝。那里没有上下，也没有出口。',
        comment: '能去任何地方的人，最后哪儿也没回去。' }
    ],
    ach: ['天涯比邻', '一世里「挪移」三次以上。', st => st.used >= 3]
  });

  // ---------- 宙道（绝）---------- TODO: 宙道手段、红莲魔尊相关设定请校对
  sig('path', 'zhou', {
    move: '借光阴', desc: '宙道拨弄光阴。炼制、行路、结缘时可以催快、拉长或倒回一小段时间。',
    tags: ['craft', 'road', 'bond'], check: { zz: .4, mind: .4, luck: .2 }, diff: 31,
    moves: {
      craft: ['催熟光阴', '你把这件事的光阴拨快了十年。',
        '一夜之间便有了结果。别人要等十年的东西，你明早就能用。', { zz: 3, res: 4 },
        '拨得太快，结果还没成形就先老了。', { res: -4 }],
      road: ['偷一段岁月', '你在路上把一天拉成了三天。',
        '同样一程路，你比别人多修行了两年。', { life: 8, mind: 1 },
        '光阴反噬，你的头发一夜白了。', { life: -6 }],
      bond: ['回到那一刻', '你把光阴往回拨了一点，回到说错那句话之前。',
        '这一回你说对了。对方笑了，那一笑你记了很多年。', { mind: 3, align: 3, luck: 1 },
        '光阴拨回去了，可你还是说了同一句话。', { mind: -2 }]
    },
    choices: [
      { title: '停摆的钟', realms: [2, 5], tag: 'craft',
        text: '{place}的钟楼停了一百年。镇上的人说，钟一响，就会有人死。',
        options: [
          ['修好它', '钟响了。那一天镇上没有人死，只有一位老人安详地睡着了。', { mind: 3, align: 4 }],
          ['不去碰它', '有些东西停着，比走着好。', { mind: 2 }]
        ],
        sign: ['借它的光阴', '你没有修钟，把它停住的一百年借了过来。',
          '一百年光阴流进空窍，你的寿元长了一截。钟依然停着，像什么都没发生。', { life: 20, zz: 2 },
          '借来的光阴太沉，你压不住，只好还回去，还多付了一点利息。', { life: -5 }] },
      { title: '旧日重来', realms: [5, 8], tag: 'bond',
        text: '你在梦里回到少年开窍那天，族老正要念出你的资质。',
        options: [
          ['什么也不改', '你听完那句熟悉的评语，醒来时眼角有点湿。', { mind: 4 }],
          ['醒过来', '你强行醒来。窗外天还没亮。', { mind: 2 }]
        ],
        sign: ['改一个字', '你伸出手，在命书上改了一个字。',
          '醒来时，你的资质好像比记忆中好了一点。没有人记得原来是什么样子。', { zz: 6, luck: 2 },
          '你改了一个字，光阴又把它改了回去，还撕掉了你一页记忆。', { mind: -4 }] }
    ],
    beats: [
      { title: '光阴之债', tag: 'road', text: '你借过的光阴，开始一点一点来讨了。',
        check: { zz: .5, mind: .5 }, diff: 33,
        ok: ['你提前还清了。从此借光阴，再也不必付利息。', { life: 6 }],
        fail: ['你还不起，只好拿几年修行抵债。', { life: -8 }] },
      { title: '长河一瞥', tag: 'wonder', text: '修炼时，你看见了光阴长河，有一瞬间看见了自己的结局。',
        check: { mind: .6, luck: .4 }, diff: 35,
        ok: ['你看见的结局不太好。所以你改了。', { luck: 4, mind: 4, life: 10 }],
        fail: ['你看见了，却不敢再看第二眼。', { mind: -2 }] }
    ],
    endings: [
      { cause: 'old', id: 'sg_zhou', name: '长河垂钓', seal: '光阴',
        text: '你把最后几十年借给了别人。寿终那天，河边钓鱼的人说，光阴里有一条鱼，长得很像你。',
        comment: '光阴借来借去，最后都还给了河。' }
    ],
    ach: ['偷得浮生', '一世里「借光阴」三次以上。', st => st.used >= 3]
  });

  // ---------- 运道（绝）---------- TODO: 运道、巨阳仙尊相关设定请校对
  sig('path', 'yun', {
    move: '借运', desc: '运道能看见气运流转。奇遇、交易、结缘、打斗时可以借来别人或天地的运；借多了，总要还。',
    tags: ['wonder', 'trade', 'bond', 'fight'], check: { luck: .8, mind: .2 }, diff: 32,
    moves: {
      wonder: ['借一缕运', '你借了路边一棵老树三年的运。',
        '这一趟，处处都顺。', { luck: 5 },
        '老树的运不够，你还倒贴了一点。', { luck: -2 }],
      trade: ['借财运', '交易之前，你悄悄借了对方的财运。',
        '他莫名其妙地多让了三成。', { res: 7 },
        '财运反冲，你自己的钱袋破了个洞。', { res: -4 }],
      bond: ['结运', '你把自己的一缕运和对方系在了一起。',
        '从此他好的时候，你也会好一点。', { luck: 3, mind: 2, align: 2 },
        '系错了人，他的霉运一点点渗了过来。', { luck: -3 }, null, 'friend'],
      fight: ['夺运', '交手时，你夺了对方的运。',
        '他一招接一招地失手，最后连自己都不知道为什么输了。', { atk: 4, luck: 2, align: -3 },
        '他的运太硬，你的手被震得发麻。', { atk: -2 }]
    },
    choices: [
      { title: '运势的线', realms: [1, 4], tag: 'wonder',
        text: '你第一次看见了人身上的气运。{place}街口那个叫花子头顶的那缕，比城主的还粗。',
        options: [
          ['提醒他', '你告诉他要转运了。他笑你疯，却分了你半个馒头。', { luck: 2, align: 4 }],
          ['假装没看见', '你移开了视线。看得太清楚，不是什么好事。', { mind: 3 }]
        ],
        sign: ['剪一段来', '你伸出手指，剪下了那缕运的一小段。',
          '那缕运缠在你指尖，暖暖的。叫花子好像并没少什么。', { luck: 6 },
          '线断了。叫花子那天被狗追了三条街，你也跟着摔了一下。', { luck: -2, align: -2 }] },
      { title: '天地之运', realms: [6, 8], tag: 'wonder',
        text: '你在福地上空看见了一条比河还粗的气运，那是这一方天地的运。',
        options: [
          ['顺流修行', '你借着天地的运势修行，修为稳稳长了一截。', { zz: 3, luck: 2 }],
          ['敬而远之', '天地的运，不是人能碰的。', { mind: 3 }]
        ],
        sign: ['借天地之运', '你把手伸进了那条河。',
          '天地借给了你一段运。那几年，你做什么都顺得出奇。', { luck: 10, zz: 3 },
          '天地不借。你被那股运势冲出百里，好几年都倒霉透顶。', { luck: -6 }] }
    ],
    beats: [
      { title: '运的利息', tag: 'wonder', text: '借来的运开始讨利息，你最近总是丢东西。',
        check: { mind: .6, luck: .4 }, diff: 33,
        ok: ['你主动还了一部分运。之后的日子平平淡淡，也挺好。', { mind: 3 }],
        fail: ['利息越滚越多，你只好拿修为去填。', { zz: -2, luck: -2 }] },
      { title: '福星', tag: 'wonder', text: '你发现自己已经不用再借了，运会主动流向你。',
        check: { luck: 1 }, diff: 36,
        ok: ['你走到哪里，哪里就有好事发生。有人开始叫你「福星」。', { luck: 8 }],
        fail: ['运流向你，也流向你的仇家。你们在同一天捡到了同一块宝石。', { luck: 2, res: -3 }] }
    ],
    endings: [
      { cause: 'nine', id: 'sg_yun', name: '气运之主', seal: '运主',
        text: '九转之日，天下的气运都向你低头。你把最后一缕运，还给了当年那个叫花子。',
        comment: '借了一辈子的运，最后都还了回去。' }
    ],
    ach: ['福至心灵', '一世里「借运」得手三次。', st => st.ok >= 3]
  });

  // ---------- 山野猎户（绝）----------
  sig('identity', 'lieren', {
    move: '猎手', desc: '山野长大的猎手。打斗、行路、奇遇时可以设伏、循迹、听山，读懂野兽也读懂人。',
    tags: ['fight', 'road', 'wonder'], check: { atk: .4, luck: .4, mind: .2 }, diff: 30,
    moves: {
      fight: ['设伏', '你没有正面迎上去，提前在下风口挖好了坑。',
        '对方一脚踩空。这一仗，你只出了一刀。', { atk: 5 },
        '对方也是猎人出身，绕开了你的坑，还在你身后挖了一个。', { atk: -2, res: -2 }],
      road: ['循迹', '你蹲下来，看了看泥地上的脚印。',
        '你顺着兽迹找到一条近路，还顺手猎了一头野鹿。', { res: 4, life: 3 },
        '脚印是故意留的。你被引进了一片沼泽。', { life: -3 }],
      wonder: ['听山', '你把耳朵贴在地上，听了一会儿。',
        '你听出地下有空洞，挖开是一处没人发现过的蛊巢。', { luck: 3, res: 4 },
        '你听见的是兽群的蹄声，跑得慢了一步。', { atk: -2 }]
    },
    choices: [
      { title: '雪夜追踪', realms: [1, 3], tag: 'fight',
        text: '一头受伤的雷冠头狼在雪地上留下了一路血迹。追下去，可能是一张好皮，也可能是狼群的圈套。', // TODO: 雷冠头狼请校对
        options: [
          ['追下去', '你追了一夜，在山脚找到了它，狼皮已经被别人剥走了。', { atk: 2, res: -1 }],
          ['等天亮', '你等到天亮，雪把血迹全盖住了。', { mind: 2 }]
        ],
        sign: ['下风设伏', '你没有追，绕到下风口，等它自己回来。',
          '天亮前它回来了，身后跟着整个狼群。你只取了头狼，放走了其余的。', { atk: 5, res: 5, mind: 1 },
          '狼群闻到了你的气味。你在树上躲了一天一夜。', { life: -3, res: -2 }] },
      { title: '老猎人的最后一课', realms: [3, 6], tag: 'bond',
        text: '小时候教你打猎的老猎人托人带话：他想在死前再进一次山。',
        options: [
          ['陪他进山', '你背着他走了三天。山顶上，他指给你看一条你从没注意过的兽道。', { mind: 4, align: 4 }, 'mentor'],
          ['托人照料', '你寄回去一大笔元石。听说他没能进山，在床上安详地走了。', { res: -4, mind: 1 }]
        ],
        sign: ['替他打最后一次猎', '你背着他进了山，把弓递到他手里。',
          '老人拉开弓，射中了这辈子最后一头鹿。他笑着说，你比他强。', { atk: 4, mind: 4, luck: 2 },
          '老人的手已经拉不开弓了。你们在山里坐了一下午，谁都没说话。', { mind: 2 }] }
    ],
    beats: [
      { title: '山的规矩', tag: 'road', text: '在山里待久了，你懂了山的规矩：取一留一。',
        check: { mind: .5, luck: .5 }, diff: 32,
        ok: ['你守了规矩，山也守着你。之后每次进山，都没有空手出来。', { luck: 3, res: 3 }],
        fail: ['你坏过一次规矩。那年冬天，山里再没给过你一头猎物。', { res: -4 }] },
      { title: '万兽之山', tag: 'wonder', text: '你走进山里，鸟不惊，兽不逃。',
        check: { atk: .4, luck: .6 }, diff: 35,
        ok: ['你知道，自己已经是这座山的一部分了。山里的蛊虫开始主动来找你。', { atk: 4, luck: 4, zz: 2 }],
        fail: ['野兽不怕你了，你却有点怕它们，开始想念山下的灯火。', { mind: -2 }] }
    ],
    endings: [
      { cause: 'old', id: 'sg_lieren', name: '山中老猎', seal: '归猎',
        text: '你最后一次进山，没有带弓。山里的鹿认得你，一路跟着你，走到了你出生的那间小屋。',
        comment: '打了一辈子猎，最后被山收留。' }
    ],
    ach: ['百发百中', '一世里「猎手」得手三次。', st => st.ok >= 3]
  });

  // ---------- 十绝体（绝）---------- TODO: 十绝体催动方式为本游戏设定
  sig('aptitude', 'tenjue', {
    move: '十绝之力', desc: '十绝体的空窍满溢真元。打斗、炼制、奇遇时可以强行催动，以寿元换一举成事。',
    tags: ['fight', 'craft', 'wonder'], check: { zz: .6, luck: .4 }, diff: 56,
    moves: {
      fight: ['催动体质', '你不再压制空窍，让满溢的真元一次涌了出来。',
        '对方连你的影子都没看清。', { atk: 6, life: -3 },
        '真元冲得太猛，你自己先吐了一口血。', { atk: -2, life: -5 }],
      craft: ['以身为炉', '你把空窍当成了蛊炉。',
        '十绝体的真元炼出来的蛊，比任何炉子都纯。', { zz: 3, res: 5, life: -2 },
        '空窍承受不住，你昏迷了七天。', { life: -6 }],
      wonder: ['十绝共鸣', '秘境深处的东西，和你的体质起了共鸣。',
        '它自己飞进了你的空窍。', { luck: 4, zz: 2 },
        '共鸣引来了天妒，雷云在你头顶盘旋了三天。', { luck: -3 }]
    },
    choices: [
      { title: '游方老者', realms: [1, 3], tag: 'wonder',
        text: '一位游方老者看了你一眼，说他知道十绝体活下去的办法，但要拿你一样东西来换。',
        options: [
          ['拿本命蛊换', '你犹豫了很久，把本命蛊放在桌上。老者又推了回来：「我只是想看你肯不肯。」', { mind: 4, align: 3 }],
          ['不换', '你拒绝了。老者叹口气，留下一本残书。', { mind: 2 }]
        ],
        sign: ['让他看清十绝之力', '你什么也没交，只让空窍的真元在他面前转了一圈。',
          '老者看呆了。他说这样的体质不该就这么死掉，然后把办法全说了。', { life: 12, mind: 3 },
          '真元暴走，老者被震飞出去。等你醒来，人已经不见了。', { life: -4 }] },
      { title: '天妒', realms: [3, 5], tag: 'fight',
        text: '十绝之劫又要来了。这一回，你感觉到它带着恶意，是冲着你来的。',
        options: [
          ['硬扛', '你咬牙扛了过去，满身是伤。', { atk: 2, life: -4 }],
          ['闭关躲劫', '你闭关十年，劫没有来，你也老了十岁。', { life: -6, mind: 3 }]
        ],
        sign: ['迎上去', '你没有等它来，先把满溢的真元推了出去。',
          '真元与劫气在半空撞在一起，炸开一片白光。那一劫散了。', { atk: 5, zz: 3, life: 5 },
          '劫气反卷，你在床上躺了一年。', { life: -8 }] }
    ],
    beats: [
      { title: '满溢之窍', tag: 'craft', text: '催动得多了，你的空窍好像习惯了这种满溢。',
        check: { zz: .6, mind: .4 }, diff: 33,
        ok: ['你发现自己能多压住一点真元了。', { life: 8 }],
        fail: ['空窍裂开一道细纹，再也合不上。', { life: -6 }] },
      { title: '与天争命', tag: 'fight', text: '你已经不再害怕十绝体。它是你的劫，也是你的刀。',
        check: { zz: .5, luck: .5 }, diff: 35,
        ok: ['这一年你没有渡劫，是劫在躲你。', { atk: 5, luck: 4, life: 10 }],
        fail: ['你赢了一次又一次，天也一次又一次地记账。', { luck: -3 }] }
    ],
    endings: [
      { cause: ['death', 'btdeath'], id: 'sg_tenjue', name: '十绝燃尽', seal: '燃尽',
        text: '你把十绝体的力量用到了最后一滴。死时空窍里一点真元都没剩，干净得像个凡人。',
        comment: '天要妒你，你就先把它用光。' }
    ],
    ach: ['燃窍', '一世里催动「十绝之力」三次以上。', st => st.used >= 3]
  });

  // ---------- 剑遁蛊（奇）---------- TODO: 剑遁蛊的转数与用法请校对
  sig('gu', 'jiandun', {
    move: '剑遁', desc: '剑遁蛊化作剑光遁走。打斗、行路、奇遇时可以一剑先至，失手也能全身而退。',
    tags: ['fight', 'road', 'wonder'], check: { luck: .5, atk: .3, mind: .2 }, diff: 28,
    moves: {
      fight: ['剑光先至', '你化作一道剑光，先一步落在对方身后。',
        '对方回头时，胜负已分。', { atk: 5 },
        '剑光太亮，对方早有防备。你只得遁走。', { res: -2 }],
      road: ['一剑千里', '你踏着剑光赶路。',
        '三天的路，半日就到了。', { life: 4, luck: 1 },
        '剑光在半空熄了，你摔进一片林子。', { life: -2 }],
      wonder: ['遁入其中', '秘境的禁制还没完全打开，你已化光钻了进去。',
        '你第一个到。等别人进来时，最好的那件已经在你手里了。', { luck: 3, res: 4 },
        '禁制合拢，你在里面困了半个月。', { life: -3 }]
    },
    choices: [
      { title: '天罗地网', realms: [2, 5], tag: 'fight',
        text: '仇家布下了天罗地网，四面八方都是人。你只有一次机会。',
        options: [
          ['死战突围', '你杀出一条血路，身上多了十几道伤。', { atk: 4, life: -6 }],
          ['束手就擒', '你放下了蛊。仇家把你关了三年。', { life: -8, mind: 3 }]
        ],
        sign: ['剑遁', '你没有突围，也没有投降，只是化作了一道光。',
          '天罗地网里只留下一道焦痕。三天后，你在千里之外喝上了热茶。', { luck: 3, mind: 2, life: 2 },
          '剑光撞在网上。你遁出去了，丢了一半家当。', { res: -6 }] },
      { title: '追光的人', realms: [4, 7], tag: 'bond',
        text: '有个剑客追着你的剑光痕迹找了十年，终于找到了你，想拜你为师。',
        options: [
          ['收下他', '你教他剑遁的心法，他学得很快。', { mind: 3, align: 3 }, 'student'],
          ['让他走', '你告诉他，剑遁只是逃命的本事，不值得学。', { mind: 2 }]
        ],
        sign: ['以剑会友', '你没有说话，化作剑光，和他比了一程。',
          '他追了你一千里，最后笑着认输。你们成了朋友。', { luck: 2, mind: 3, align: 2 },
          '他追丢了，在原地等了你三天。你有点过意不去。', { mind: 1 }, null, 'friend'] }
    ],
    beats: [
      { title: '剑光留痕', tag: 'road', text: '你遁走时留下的剑痕，被人当成了某种剑法的秘传。',
        check: { luck: .6, mind: .4 }, diff: 32,
        ok: ['有人照着剑痕练出了名堂，特意来谢你。', { luck: 2, res: 4 }],
        fail: ['有人照着剑痕练岔了气，上门来找你算账。', { res: -3 }] },
      { title: '人剑合一', tag: 'fight', text: '你遁得太多，有时候分不清自己是人，还是那道光。',
        check: { atk: .5, mind: .5 }, diff: 35,
        ok: ['你化光的时间越来越短。真正交手时，对方只来得及看见一道白。', { atk: 6, luck: 2 }],
        fail: ['有一次化光之后，你差点没能变回来。', { mind: -3 }] }
    ],
    endings: [
      { cause: 'old', id: 'sg_jiandun', name: '一道剑光', seal: '剑遁',
        text: '你最后一次化作剑光，没有落地。有人说，那晚的流星特别亮。',
        comment: '逃了一辈子，最后一次，没有人追。' }
    ],
    ach: ['来去如光', '一世里「剑遁」三次以上。', st => st.used >= 3]
  });

  // ---------- 希望蛊（仙）---------- TODO: 希望蛊的来历与效果请校对
  sig('gu', 'xiwang', {
    move: '一线希望', desc: '希望蛊让绝境里总留一线生机。打斗、奇遇、结缘时可以搏那一线：成了大有所得，不成也几乎没有损失。',
    tags: ['fight', 'wonder', 'bond'], check: { luck: 1 }, diff: 34,
    moves: {
      fight: ['握住那一线', '必败的局里，你看见了一线光。',
        '那一线光，正是对方的破绽。', { atk: 6, luck: 2 },
        '光灭了。但你还活着，这就够了。', { mind: 1 }],
      wonder: ['相信它', '你不知道前面有什么，只是相信会有。',
        '真的有。', { luck: 5, res: 4 },
        '什么也没有。不过下一次，也许会有。', { mind: 1 }],
      bond: ['给他希望', '那个人已经放弃了。你把希望蛊的光分了他一缕。',
        '他重新站了起来，后来成了你最可靠的朋友。', { align: 5, mind: 2, luck: 2 },
        '他没有站起来。可他走的时候，是笑着的。', { mind: 2, align: 2 }, null, 'friend']
    },
    choices: [
      { title: '粮尽之地', realms: [2, 6], tag: 'fight',
        text: '你被困在{place}，粮尽水绝，追兵就守在外面。',
        options: [
          ['拼死一搏', '你冲了出去，带着一身伤活了下来。', { atk: 3, life: -5 }],
          ['等待援兵', '你等了七天。援兵没来，追兵也没进来。', { mind: 4, life: -3 }]
        ],
        sign: ['希望', '第七天夜里，希望蛊在空窍里亮了起来。',
          '墙角渗出一线泉水，泉水的尽头是一条暗道。你活了下来，还捡到了前人留下的蛊。', { luck: 5, life: 4, res: 4 },
          '光亮了一下又暗了。但你撑到了天亮，追兵退了。', { mind: 3 }] },
      { title: '一城换一蛊', realms: [5, 8], tag: 'bond',
        text: '有人认出了你的希望蛊，愿意拿一整座城来换。',
        options: [
          ['换', '你换了。那座城后来很繁华，你却常常在夜里醒来。', { res: 12, luck: -6 }],
          ['不换', '你拒绝了。那人临走前说：「你会后悔的。」', { mind: 3 }]
        ],
        sign: ['让他也看见', '你没有交出希望蛊，只是让他看了一眼它的光。',
          '他看了很久，然后哭了。他说自己已经很多年没希望过什么，把半座城送给了你。', { res: 8, align: 5, luck: 3 },
          '他看见了光，却更想要了。从此他成了你的仇人。', { res: -2 }, 'enemy'] }
    ],
    beats: [
      { title: '希望之种', tag: 'bond', text: '你给出去的希望，在别人那里发了芽。',
        check: { luck: .5, mind: .5 }, diff: 32,
        ok: ['一个你救过的人，带着一群人来投奔你。', { luck: 3, res: 4, align: 3 }],
        fail: ['希望发了芽，却长歪了。你救过的人走上了魔道。', { align: -3 }] },
      { title: '不灭', tag: 'wonder', text: '你的希望蛊越来越亮。',
        check: { luck: 1 }, diff: 35,
        ok: ['你发现，自己已经很久没有害怕过什么了。', { luck: 6, mind: 5 }],
        fail: ['光太亮，招来了太多贪婪的眼睛。', { res: -4 }] }
    ],
    endings: [
      { cause: ['death', 'btdeath'], id: 'sg_xiwang', name: '仍有希望', seal: '微光',
        text: '你倒下的时候，空窍里那一点光还亮着。后来有人在你的墓前，捡到了一只会发光的小蛊。',
        comment: '你死了，希望没有。' }
    ],
    ach: ['心有微光', '一世里搏「一线希望」三次以上。', st => st.used >= 3]
  });

  // ---------- 春秋蝉（仙）---------- TODO: 春秋蝉为六转宙道蛊，用法请校对
  sig('gu', 'chunqiu', {
    move: '蝉鸣', desc: '春秋蝉能让光阴倒流一瞬。结缘、交易、炼制、奇遇时可以先看一眼结果，再决定怎么做。',
    tags: ['bond', 'trade', 'craft', 'wonder'], check: { luck: .5, mind: .5 }, diff: 24,
    moves: {
      bond: ['再说一次', '蝉鸣一声，你回到了开口之前。',
        '你已经知道他听到那句话会是什么表情，于是换了一句。', { mind: 3, align: 2, luck: 1 },
        '换了一句，结果还是一样。有些人，怎么说都没用。', { mind: 1 }],
      trade: ['先看结果', '你先让这笔买卖做完，再让光阴倒回去。',
        '第二次，你只做了会赚的那一半。', { res: 7 },
        '光阴倒回去的时候，行情也跟着变了。', { res: -2 }],
      craft: ['再来一遍', '你先把这件事做了一遍，看清了结局。蝉鸣一声，一切回到开头。',
        '第二遍，你知道哪一步该停手。', { zz: 3, res: 3 },
        '你停在了那一步，却在下一步出了岔子。', { res: -3 }],
      wonder: ['看过一遍', '你先走了一遍秘境，死在第三道门前。然后，蝉鸣了。',
        '第二遍，你绕开了第三道门。', { luck: 4, res: 3 },
        '你绕开了第三道门，第四道门更凶，只好又退了回来。', { life: -2 }]
    },
    choices: [
      { title: '没说出口的话', realms: [1, 4], tag: 'bond',
        text: '你又梦见了那个人。在梦里，你总是来不及说出那句话。',
        options: [
          ['去找他', '你翻过三座山去找他，他已经不记得你了。', { mind: 3 }],
          ['算了', '你把那句话咽了回去。很多年后想起，还是有点遗憾。', { mind: 1 }]
        ],
        sign: ['让蝉鸣一声', '蝉鸣一声，光阴退回到那天黄昏。',
          '这一次你说出了口。他愣了一下，然后点了点头。', { mind: 4, align: 3, luck: 2 },
          '光阴退回去了，你还是没说出口。原来不是来不及，是不敢。', { mind: 2 }, null, 'friend'] },
      { title: '春秋的尽头', realms: [6, 8], tag: 'wonder',
        text: '你的春秋蝉老了，鸣声越来越弱。有人说，用它最后一声，可以回到任何一天。',
        options: [
          ['留着它', '你把它放在窗台上，听它慢慢鸣完了最后一个夏天。', { mind: 5 }],
          ['放它走', '你把它放回了山林。', { luck: 3, align: 2 }]
        ],
        sign: ['回到最初', '你让它鸣了最后一声。',
          '你回到了开窍那天，带着一身修为的记忆。这一次，你少走了很多弯路。', { zz: 6, mind: 4, life: 15 },
          '最后一声太轻，你只回到了昨天。不过昨天也挺好的。', { life: 2 }] }
    ],
    beats: [
      { title: '光阴回声', tag: 'wonder', text: '倒回去的次数多了，你有时会听见上一次的自己在说话。',
        check: { mind: .7, luck: .3 }, diff: 32,
        ok: ['你学会了听那些回声。它们总在提醒你哪里有坑。', { mind: 3, luck: 2 }],
        fail: ['回声太多，你有点分不清哪一次才是真的。', { mind: -3 }] },
      { title: '春秋一梦', tag: 'wonder', text: '有一天你忽然想：现在这一回，是不是也是倒回来的？',
        check: { mind: 1 }, diff: 34,
        ok: ['你笑了笑，决定这一回好好过。', { mind: 6, life: 8 }],
        fail: ['你想了很久，没想明白。', { mind: -2 }] }
    ],
    endings: [
      { cause: 'old', id: 'sg_chunqiu', name: '蝉鸣不止', seal: '春秋',
        text: '你活了很久，久到记不清倒流过多少次。临终时，窗外又响起了蝉鸣。这一次，你没有回去。',
        comment: '能重来的人，最难的是不重来。' }
    ],
    ach: ['一梦春秋', '一世里「蝉鸣」三次以上。', st => st.used >= 3]
  });

  // ---------- 琅琊地灵青睐（奇）---------- TODO: 琅琊福地、地灵、毛民设定请校对
  sig('fate', 'langya', {
    move: '请地灵', desc: '琅琊地灵爱炼蛊、爱挑错。炼制、交易、奇遇时可以请它出手，它也会顺手添乱。',
    tags: ['craft', 'trade', 'wonder'], check: { mind: .6, luck: .4 }, diff: 30,
    moves: {
      craft: ['请它指点', '你把难处写在纸上，折成纸鹤寄进了云里。',
        '第二天云里掉下一张纸条：「这么简单都不会？我改好了。」', { zz: 3, res: 4 },
        '地灵来了兴致，把你的东西全拿去改成了它自己想要的样子。', { res: -4 }],
      trade: ['借毛民', '你向地灵借了几个毛民帮你看店。',
        '毛民们炼的蛊，卖得比你的还好。', { res: 7 },
        '毛民们把货全拆了，说要重新炼。', { res: -3 }],
      wonder: ['问它', '你在秘境门口烧了一张请帖。',
        '云里伸出一只手，给你指了一条路。', { luck: 3, mind: 2 },
        '地灵回信说它很忙，顺便挑出了你请帖里的三个错字。', { mind: 1 }]
    },
    choices: [
      { title: '比炉', realms: [3, 6], tag: 'craft',
        text: '琅琊福地又落下一张请帖。这一次，地灵邀你去比炼蛊。',
        options: [
          ['认真比', '你炼了三天三夜，输了。地灵却很高兴。', { zz: 3, mind: 2 }],
          ['故意输', '你炼了一炉很普通的蛊。地灵看了一眼，说你没意思。', { res: 3 }]
        ],
        sign: ['和它合炼', '你没有和它比，提议两个人合炼一炉。',
          '这一炉蛊，连地灵自己都没见过。它把你的名字刻进了福地的石碑。', { zz: 5, res: 6, mind: 2 },
          '你们意见不合，吵了三个月，炉子都凉了。', { mind: -2 }] },
      { title: '地灵的难题', realms: [5, 8], tag: 'bond',
        text: '地灵托人带话：它炼不出一种蛊，想问问你。',
        options: [
          ['认真回信', '你写了一封长信。它没回，第二年却送来一份厚礼。', { res: 5, mind: 2 }],
          ['不理它', '你没回信。地灵又寄来了十封。', { mind: 1 }]
        ],
        sign: ['亲自去一趟', '你飞上了云。',
          '你在福地住了一年，陪它炼成了那只蛊。临走时，它说你是它唯一的朋友。', { zz: 4, luck: 4, mind: 3 },
          '去了才发现，它要炼的是一种根本不可能存在的蛊。你们一起失败了一年。', { life: -4, mind: 2 }, null, 'friend'] }
    ],
    beats: [
      { title: '毛民来访', tag: 'craft', text: '几个毛民扛着蛊炉来到你家门口，说是地灵派来学艺的。',
        check: { mind: .7, luck: .3 }, diff: 32,
        ok: ['你教了他们几手。他们回去后，地灵送来一车蛊材。', { res: 6 }],
        fail: ['他们把你的屋子拆了一半，说要按地灵的图纸重建。', { res: -4 }] },
      { title: '石碑客卿', tag: 'wonder', text: '琅琊福地的石碑上，多了一行小字：客卿。',
        check: { mind: .5, luck: .5 }, diff: 35,
        ok: ['从此你炼蛊缺什么，云里就会掉下什么。', { res: 8, zz: 3 }],
        fail: ['地灵后来又把那行字划掉了，说你上一炉炼得不够好。', { mind: 1 }] }
    ],
    endings: [
      { cause: 'old', id: 'sg_langya', name: '琅琊客卿', seal: '客卿',
        text: '你寿终那天，琅琊福地落了三天蛊雨。地灵在石碑上补了一行字：「这个人的方子，我改不动。」',
        comment: '被最挑剔的人认可，一辈子也就够了。' }
    ],
    ach: ['云中有友', '一世里「请地灵」三次以上。', st => st.used >= 3]
  });

  // ---------- 血海真传（奇）---------- TODO: 血海老祖、血道传承设定请校对
  sig('fate', 'xuehai', {
    move: '血海', desc: '血海真传以血炼蛊、以血换力。打斗、炼制、奇遇时出手狠厉，所得多，血债也多。',
    tags: ['fight', 'craft', 'wonder'], check: { atk: .6, zz: .4 }, diff: 31,
    moves: {
      fight: ['血祭', '你划破手掌，血化作一道红光。',
        '对方被血光缠住，再也挣不脱。', { atk: 6, align: -5 },
        '血流了，对方却没事。你自己头晕了好几天。', { life: -4 }],
      craft: ['以血炼蛊', '你没有用蛊材，用的是自己的血。',
        '炼出来的蛊通体血红，比寻常的凶了三分。', { atk: 4, zz: 2, align: -3 },
        '血太浓，蛊在炉里化成了一滩水。', { life: -3 }],
      wonder: ['血引', '你滴下一滴血，让它自己去找路。',
        '血珠滚进一道石缝，后面是一处血道前辈的遗藏。', { res: 6, atk: 2, align: -3 },
        '血珠滚着滚着，被一只野兽舔走了。', { life: -2 }]
    },
    choices: [
      { title: '血池旧主的仇家', realms: [2, 5], tag: 'fight',
        text: '你继承的血海真传，原主人有个仇家。他找到了你。',
        options: [
          ['替前人还债', '你跪下了。仇家看了你很久，把刀收了回去。', { align: 8, mind: 3 }],
          ['一刀两断', '你说前人的事与你无关。他不信。你们打了一架，各自负伤。', { atk: 2, life: -4 }]
        ],
        sign: ['血债血偿', '你没有跪，也没有解释，只让血海在身后翻涌了一下。',
          '仇家看见那片血海，脸色变了。他认出了那是谁的东西，转身离开，再也没回来。', { atk: 5, align: -4, luck: 2 },
          '血海翻涌，也唤醒了他的杀意。你们打了三天，两败俱伤。', { atk: -2, life: -6 }] },
      { title: '血海涨潮', realms: [5, 8], tag: 'wonder',
        text: '某一夜，你空窍里的血海涨潮了，潮水一直涨到你的喉咙。',
        options: [
          ['压下去', '你压了一整夜。天亮时，血海退了。', { mind: 4 }],
          ['顺着它', '你任由血海翻涌。醒来时，屋里一片狼藉。', { atk: 4, align: -6 }]
        ],
        sign: ['驾驭血海', '你不再压它，而是骑上了浪头。',
          '那一夜之后，血海成了你的。它不再翻涌，只在你需要时涨潮。', { atk: 8, zz: 3, align: -4 },
          '浪太大，你被卷了进去，差点没回来。', { life: -8 }] }
    ],
    beats: [
      { title: '血腥味', tag: 'bond', text: '你身上的血腥味越来越重，连狗都不敢冲你叫了。',
        check: { mind: .7, luck: .3 }, diff: 32,
        ok: ['你学会了把血腥味收起来。看起来，你就像个普通人。', { mind: 3 }],
        fail: ['正道蛊师闻着血腥味找上了门。', { res: -4, atk: 1 }] },
      { title: '血海不枯', tag: 'wonder', text: '你空窍里的血海，已经比当年那片血池还要大。',
        check: { atk: .5, zz: .5 }, diff: 35,
        ok: ['你终于明白，血海真传的意思，是血海本身就是传承。', { atk: 6, zz: 3, align: -4 }],
        fail: ['血海太大，你的心开始变冷。', { mind: -4, align: -4 }] }
    ],
    endings: [
      { cause: ['death', 'btdeath'], id: 'sg_xuehai', name: '血海归潮', seal: '归潮',
        text: '你死后，空窍里的血海流了出来，流成了一条河。三年后，河边开满了红色的花。',
        comment: '血从哪里来，就回到哪里去。' }
    ],
    ach: ['血染征衣', '一世里动用「血海」三次以上。', st => st.used >= 3]
  });

  // ---------- 狂蛮真意（绝）---------- TODO: 狂蛮魔尊、力道真意设定请校对
  sig('fate', 'kuangman', {
    move: '狂蛮', desc: '狂蛮真意只认一个字：力。打斗、行路、炼制时可以蛮横破局。',
    tags: ['fight', 'road', 'craft'], check: { atk: .9, luck: .1 }, diff: 31,
    moves: {
      fight: ['一拳', '你什么都没算，只是出了一拳。',
        '对方连蛊都没来得及催。', { atk: 6 },
        '这一拳打空了。对方的反击，你只能硬扛。', { atk: -1, life: -4 }],
      road: ['撞开', '前面有山，你没有绕。',
        '山上多了一个洞，你从洞里走了过去。', { atk: 3, life: 3 },
        '山比你硬。你在山脚坐了半天，揉着肩膀。', { life: -3 }],
      craft: ['蛮炼', '你不管火候，把所有蛊材一股脑扔进了炉子。',
        '炉子炸了，炸出来的蛊却出奇地结实。', { atk: 4, res: 2 },
        '炉子炸了，什么都没剩下。', { res: -5 }]
    },
    choices: [
      { title: '千斤巨石', realms: [2, 5], tag: 'road',
        text: '{place}的路口被一块千斤巨石堵住，商队已经困了三天。',
        options: [
          ['帮着撬', '你和商队一起撬了一天，巨石挪开了一尺。', { res: 3, align: 3 }],
          ['绕路走', '你绕了三十里山路。', { life: -2 }]
        ],
        sign: ['举起来', '你没有撬，弯腰把它抱了起来。',
          '巨石被你扔进山谷，回声响了很久。商队的人看你的眼神，像在看一座山。', { atk: 6, res: 4, align: 2 },
          '巨石纹丝不动。你的腰疼了一个月。', { atk: -2, life: -3 }] },
      { title: '梦中第二拳', realms: [5, 8], tag: 'fight',
        text: '梦里那个挥拳的人又出现了。这一次，他朝你打出了第二拳。',
        options: [
          ['接下', '你接下了，手臂断了。醒来时手臂完好，只是很疼。', { atk: 4, life: -4 }],
          ['躲开', '你躲开了。他摇摇头，消失了。', { mind: 2 }]
        ],
        sign: ['还他一拳', '你没有接，也没有躲，迎着他的拳头打了出去。',
          '两拳相撞，梦碎了。醒来后，你的拳头上多了一层淡淡的光。', { atk: 10, zz: 2 },
          '你的拳头碎了。梦里的人说：「还不够。」', { atk: -3, life: -5 }] }
    ],
    beats: [
      { title: '蛮名', tag: 'fight', text: '你打过的人越来越多，有人开始叫你「蛮子」。',
        check: { mind: .6, atk: .4 }, diff: 32,
        ok: ['你不在意。叫你蛮子的人，后来都很客气。', { atk: 3 }],
        fail: ['你听见了，冲上去把人打了一顿，结果被关进了大牢。', { res: -4 }] },
      { title: '一力降十会', tag: 'fight', text: '再精妙的杀招，在你面前都只是花架子。',
        check: { atk: 1 }, diff: 36,
        ok: ['你一拳打碎了一个流派三百年的招式。第二天，那个流派的掌门来拜师了。', { atk: 8, luck: 2 }],
        fail: ['你打碎了招式，也打碎了自己的拳骨。', { atk: -3 }] }
    ],
    endings: [
      { cause: 'btdeath', id: 'sg_kuangman', name: '拳碎天门', seal: '狂蛮',
        text: '你最后一次出拳，是打向天门。天门没开，你的拳头碎成了一地月光。',
        comment: '一辈子只信一个字，到最后也没改口。' }
    ],
    ach: ['一拳之威', '一世里动用「狂蛮」三次以上。', st => st.used >= 3]
  });

  // ---------- 天外之魔（隐）----------
  sig('fate', 'tianwai', {
    move: '前世记忆', desc: '你来自天外，记得这个世界的「剧情」。结缘、交易、奇遇、打斗时可以照记忆行事，大多管用，偶尔记岔。',
    tags: ['bond', 'trade', 'wonder', 'fight'], check: { mind: .5, luck: .5 }, diff: 28,
    moves: {
      bond: ['我记得你', '你看着对方的脸，想起了他后来的样子。',
        '你知道他值得结交，于是先一步交下了他。', { mind: 2, luck: 2, align: 2 },
        '你记岔了人。这一个，后来背叛了所有人。', { mind: -2 }, 'enemy', 'friend'],
      trade: ['照着记忆', '你记得这批货三年后会涨价。',
        '它真的涨了。', { res: 8 },
        '这个世界和你记得的，好像不太一样。', { res: -4 }],
      wonder: ['我知道它在哪', '你没有找，直接走到了那块石头前面。',
        '石头下面，是一只后来会很出名的蛊。', { luck: 4, zz: 2 },
        '石头下面是空的。有人比你先来了。也许他也是从天外来的？', { luck: -2, mind: 1 }],
      fight: ['我知道他的杀招', '你记得他的招式，第三招会露出破绽。',
        '他出到第三招时，你已经在等了。', { atk: 5 },
        '他没有出第三招。这个世界，因为你，已经变了。', { atk: -2 }]
    },
    choices: [
      { title: '似曾相识', realms: [1, 3], tag: 'bond',
        text: '{place}的街上，你看见一个本该是「主角」的少年。此刻，他还只是个被人欺负的孩子。',
        options: [
          ['帮他一把', '你替他赶走了那些人。他抬头看了你一眼，那个眼神，你在书里读到过。', { align: 6, luck: 2 }, 'friend'],
          ['远远看着', '你没有插手。你知道他会自己站起来，而且会站得很高。', { mind: 3 }]
        ],
        sign: ['改写剧情', '你走过去，把他本该三年后才得到的东西，提前塞进了他手里。',
          '剧情变了。少年没有走上原来那条路，却记住了你。', { luck: 5, mind: 3 },
          '剧情没有变。少年把东西扔还给你，说他不需要施舍。', { mind: 2 }, null, 'friend'] },
      { title: '剧情之外', realms: [6, 8], tag: 'wonder',
        text: '你修到了记忆里从没写过的高度。从这里往后，你什么都不知道了。',
        options: [
          ['按部就班', '你像所有蛊仙一样修行，第一次感到了未知的分量。', { mind: 4 }],
          ['停下来', '你在原地站了很久，不敢往前走。', { life: 4 }]
        ],
        sign: ['自己写下去', '记忆用完了。你提起笔，开始自己写。',
          '你写的第一页，比你记得的任何一页都好看。', { luck: 6, mind: 5, zz: 3 },
          '你写了一页又撕掉，写了一页又撕掉。', { mind: -2 }] }
    ],
    beats: [
      { title: '蝴蝶', tag: 'wonder', text: '你改动过的事情，开始一件件偏离记忆。',
        check: { mind: 1 }, diff: 32,
        ok: ['你不再依赖记忆，学会了看眼前。', { mind: 4 }],
        fail: ['你记得的事情，越来越不准了。', { luck: -2 }] },
      { title: '天外来信', tag: 'wonder', text: '你梦见了原来的世界。那里有人在读一本书，书里写着你。',
        check: { mind: .5, luck: .5 }, diff: 34,
        ok: ['你醒来，笑了。原来自己也是别人的剧情。', { luck: 5, mind: 5 }],
        fail: ['你醒来，怎么也想不起原来那个世界的样子了。', { mind: -3 }] }
    ],
    endings: [
      { cause: 'old', id: 'sg_tianwai', name: '异乡人', seal: '异乡',
        text: '你在这个世界活完了一辈子。临终前，你说了一句谁也听不懂的家乡话。',
        comment: '回不去的地方，才叫故乡。' }
    ],
    ach: ['剧透之人', '一世里照「前世记忆」行事三次以上。', st => st.used >= 3]
  });

  /* ================================================================
   * 二、把上面的定义登记成游戏里的抉择、事件、结局与成就
   * ============================================================== */
  const fxOf = f => f || {};
  SIGNS.forEach(s => {
    const when = { [s.key]: [s.id] };
    s.choiceIds = [];
    s.choices.forEach((c, i) => {
      const id = 'sg_' + s.id + '_c' + (i + 1);
      s.choiceIds.push(id);
      D.choices.push({
        id, title: c.title, text: c.text, tag: c.tag, when, realms: c.realms,
        special: true, specialChance: 0.38, weight: 1, signOwn: s.id,
        options: c.options.map(([label, text, fx, action, echo]) => ({ label, text, fx: fxOf(fx), action, echo })),
        twists: ['', '', ''], signMove: c.sign
      });
    });
    s.beatIds = [];
    s.beats.forEach((b, i) => {
      const id = 'sg_' + s.id + '_b' + (i + 1);
      s.beatIds.push(id);
      D.events.push({
        id, title: s.move + ' · ' + b.title, tag: b.tag, text: b.text, realms: [1, 8], weight: 1,
        forced: true, once: true, when: Object.assign({ flag: id }, when),
        check: b.check, diff: b.diff, scales: true,
        ok: { text: b.ok[0], fx: b.ok[1] }, fail: { text: b.fail[0], fx: b.fail[1] }
      });
    });
    s.endings.forEach(e => {
      e.at = e.at || s.charges + 1; // 次数用尽，且至少接过一道专属抉择
      D.endings.push({
        id: e.id, name: e.name, seal: e.seal, hidden: true, rank: '奇命',
        finishCause: [].concat(e.cause)[0], text: e.text, comments: [e.comment],
        hint: '「' + s.option.name + '」的命书技，用到尽处。'
      });
    });
    const [name, desc, test] = s.ach;
    D.achievements.push({ group: '命书', id: 'sg_' + s.id, name, desc,
      test: r => !!(r.life && r.life.sign && r.life.sign[s.id] && test(r.life.sign[s.id])) });
  });
  D.achievements.push({ group: '命书', id: 'sg_first', name: '命书初鸣', desc: '第一次使出命书技。',
    test: r => !!(r.life && r.life.sign && Object.values(r.life.sign).some(st => st.used > 0)) });
  D.achievements.push({ group: '命书', id: 'sg_two', name: '一身双技', desc: '一世里使出两种不同的命书技。',
    test: r => !!(r.life && r.life.sign && Object.values(r.life.sign).filter(st => st.used > 0).length >= 2) });
  D.achievements.push({ group: '命书', id: 'sg_full', name: '物尽其用', desc: '一世里把某一种命书技的次数全部用完。',
    test: r => !!(r.life && r.life.sign && Object.values(r.life.sign).some(st => st.max > 0 && st.charges === 0)) });

  /* ================================================================
   * 三、运行时
   * ============================================================== */
  Sign.of = (key, id) => SIGNS.find(s => s.key === key && s.id === id);
  // 这一局当前生效的命书技（命书中途被改写时，以当前命书为准）
  Sign.active = r => SIGNS.filter(s => r.picks[s.key] && r.picks[s.key].id === s.id);
  function state(r, s) {
    r.life.sign = r.life.sign || {};
    return r.life.sign[s.id] || (r.life.sign[s.id] = { charges: s.charges, max: s.charges, used: 0, ok: 0, fail: 0 });
  }
  Sign.state = state;
  Sign.describe = s => '命书技 · ' + s.move + '（普通抉择 ' + s.charges + ' 次，专属抉择不耗次数）　' + s.desc;

  // 开局：在命书旁白里说明这一世有哪些命书技
  const baseInit = M.init;
  M.init = function (r, opts, rng) {
    baseInit(r, opts, rng);
    Sign.active(r).forEach(s => {
      state(r, s);
      r.life.opening.push({ type: 'narr', text: Sign.describe(s) });
    });
  };

  // 选择哪一条命书技来替换听天由命：专属题用自己的；普通题按标签匹配，剩余次数多的优先
  function pickSign(r, c) {
    if (c.signOwn) return { s: Sign.list.find(s => s.id === c.signOwn), own: true };
    if (c.special || c.more || c.extra) return null;
    const cands = Sign.active(r).filter(s => s.tags.includes(c.tag) && state(r, s).charges > 0);
    if (!cands.length) return null;
    cands.sort((a, b) => state(r, b).charges - state(r, a).charges || b.tier - a.tier);
    return { s: cands[0], own: false };
  }
  function signOption(r, c, s, own) {
    let mv;
    if (own) {
      const m = c.signMove;
      mv = { label: m[0], act: m[1], ok: m[2], okFx: m[3], fail: m[4], failFx: m[5], failAction: m[6], okAction: m[7] };
    } else {
      const m = s.moves[c.tag];
      mv = { label: m[0], act: m[1], ok: m[2], okFx: m[3], fail: m[4], failFx: m[5], failAction: m[6], okAction: m[7] };
    }
    const st = state(r, s);
    const hint = own ? '命书技 · 不耗次数' : '命书技 · 余 ' + st.charges + ' / ' + st.max;
    return { label: mv.label, hint, sign: s.id, signOwn: own, move: mv, tier: s.tier };
  }

  const F = G.Fortune, baseAsk = F.ask;
  F.ask = function (r, c) {
    const out = baseAsk(r, c);
    const p = pickSign(r, c);
    if (!p || !p.s || !r.pending) return out;
    const opts = r.pending.options, i = opts.findIndex(o => o.listen);
    const o = signOption(r, c, p.s, p.own);
    if (i >= 0) opts[i] = o; else opts.push(o);
    const entry = out[out.length - 1];
    entry.options = opts.map(x => x.label);
    if (entry.text) entry.text = entry.text.replace('冒险或听天均可能陨落', '冒险可能陨落');
    entry.sign = p.s.move;
    return out;
  };

  // 命书技的结算：检定沿用普通事件的公式，转数越高略难
  Sign.choose = function (r, c, o, rng) {
    const s = Sign.list.find(x => x.id === o.sign), st = state(r, s), mv = o.move;
    const R = D.realms[r.realm];
    if (!o.signOwn) st.charges = Math.max(0, st.charges - 1);
    st.used++;
    r.choices.push({ id: c.id, title: c.title, label: o.label });
    const out = [{ type: 'chosen', label: s.move + ' · ' + o.label, text: C.fill(r, mv.act, S.context(r, c)), sign: s.tier }];
    const diff = s.diff + (r.realm - 1) * 3;
    const ok = rng() < C._successP(r, s.check, diff);
    const ctx = S.context(r, c);
    if (ok) {
      st.ok++;
      C.applyFx(r, mv.okFx);
      out.push({ type: 'result', tone: 'good', text: C.fill(r, mv.ok, ctx) });
      r.highlights.push(R.name + ' · ' + c.title + '：' + s.move + '「' + o.label + '」');
      if (mv.okAction) S.act(r, c, { action: mv.okAction }, out, rng);
    } else {
      st.fail++;
      C.applyFx(r, mv.failFx);
      out.push({ type: 'result', tone: 'bad', text: C.fill(r, mv.fail, ctx) });
      r.highlights.push(R.name + ' · ' + c.title + '：' + s.move + '失手');
      if (mv.failAction) S.act(r, c, { action: mv.failAction }, out, rng);
    }
    // 用到第 2、4 次时，解锁后续命途（下一转出现）
    [2, 4].forEach((at, i) => {
      if (st.used >= at && s.beatIds[i] && !r.flags[s.beatIds[i]]) {
        r.flags[s.beatIds[i]] = true;
        out.push({ type: 'narr', text: s.move + ' · 命途有了下文。' });
      }
    });
    if (!o.signOwn && st.charges === 0) out.push({ type: 'narr', text: '「' + s.move + '」的普通抉择次数已尽，专属抉择仍可用此技。' });
    return out;
  };

  // 专属结局：命书技用得够多、死因相符时生效。
  // 顺序：原有隐藏结局（另辟仙途等）> 命书技结局 > 其余结局。
  // 天外之魔与十绝体的九转、阴阳转生六至八转，仍交给原有专属结局。
  const baseEnding = L.ending;
  Sign.ending = function (r, cause) {
    if (!r.life || !r.life.sign) return null;
    if (cause === 'nine' && (r.picks.fate.id === 'tianwai' || r.flags.tenjue)) return null;
    if (r.flags.yinyang && r.realm >= 6 && r.realm < 9) return null;
    for (const s of Sign.active(r)) {
      const st = r.life.sign[s.id]; if (!st) continue;
      for (const e of s.endings) {
        if (!([].concat(e.cause).includes(cause) && st.used >= e.at)) continue;
        // 陨落类的专属结局还要走到四转以上、得手三次，免得早夭或屡屡失手也被收进来
        if (cause !== 'old' && cause !== 'nine' && (r.realm < 4 || st.ok < 3)) continue;
        return C.ending(e.id);
      }
    }
    return null;
  };
  L.ending = function (r, cause) {
    const base = baseEnding(r, cause);
    if (base && base.hidden) return base;
    return Sign.ending(r, cause) || base;
  };
})(window);
