/* =====================================================================
 * 蛊真人 · 仙尊大转盘 —— 世界观数据文件
 * ---------------------------------------------------------------------
 * 七轮和基础世界数据。V2 的故事、遭遇、命格、收藏使用同目录的专项内容表。
 *
 * 通用约定：
 *   weight    相对权重（不是百分比），同一转盘里所有 weight 加起来按比例抽。
 *   stats     对隐藏属性的加减：
 *               zz   资质（影响修行速度、突破）
 *               luck 气运（影响奇遇、事件成败、遇险时的保命几率）
 *               atk  战力（斗法、截杀、兽潮）
 *               mind 心性（心魔、夺舍、炼蛊）
 *               res  底蕴/资源（元石、蛊材、靠山）
 *               align 正魔倾向（正数偏正道，负数偏魔道；决定仙尊还是魔尊）
 *               life  额外寿元（年）
 *               guard 保命（0~1 之间的小数，直接按比例降低死亡几率）
 *   flags     打上标记，后续事件可以用 when.flag / when.notFlag 判断。
 *   文本占位符：{name} 姓名  {region} 出身  {path} 流派  {gu} 本命蛊
 *               {foe} 随机仇敌  {place} 出身地的随机地名  {age} 当前年龄
 *
 * 标 TODO 的地方是原著细节没把握、先写的占位，需要对照原著校对。
 * ===================================================================== */

window.GZ_DATA = {

  version: 2,

  /* ---------------------------------------------------------------
   * 一、全局平衡参数
   * ------------------------------------------------------------- */
  balance: {
    springCicadas: 3,        // 开局春秋蝉数量（重抽次数）
    startAge: 15,            // 开窍年龄 TODO: 原著古月一族十五岁开窍大典，其他地方未必一样
    eventsPerRealm: [        // 每一转随机事件数量的权重：[数量, 权重]
      [1, 30], [2, 45], [3, 25]
    ],
    gateScale: {5:0.9, 8:0.46}, // V2 后期机会增多，单次概率封顶和保底后再应用境界系数
    checkSpread: 13,         // 事件检定的“随机幅度”，越大越看运气
    successClamp: [0.06, 0.94],
    // 每一转事件的危险系数（乘在事件死亡率上）
    realmDanger: [0, 0.9, 1.0, 1.05, 1.1, 1.1, 1.0, 1.0, 1.05],
    luckSave: 0.006,         // 每点气运（以30为基准）降低多少比例的死亡率
    // 每转最多一道常规题。一转无普通题时，二转保留一次机会。
    choiceRates: [0.72,0.82,0.72,0.77,0.83,0.74,0.78,0.88],
    narrationChance: 0.28,    // 每个事件后插一句旁白的几率

    /* 残魂保底：每次陨落积累残魂，下一局开局气运提升 */
    soul: {
      perDeath: 1,           // 陨落（非寿终、非主动结局）积累几缕残魂
      perOldAge: 0,          // 寿终积累几缕（默认不积累）
      luckPerSoul: 0.8,      // 每缕残魂 +多少气运
      maxSouls: 8,           // 残魂上限
      resetOnNine: true      // 成尊后残魂清零
    }
  },

  /* ---------------------------------------------------------------
   * 二、境界（一转～九转）
   *   years       在这一转修行（事件阶段）大约花多少年，资质越高越快
   *   lifespan    这一转的寿元上限（岁）。超过就寿终
   *   bt          冲击下一转：
   *                 base  基础成功率
   *                 zz/luck/res/mind  每点属性（相对基准）加多少成功率
   *                 failDeath  失败时身死的几率
   *                 retry      失败没死的话，再闭关几年重来
   *                 maxTry     最多尝试几次，用完就当止步于此
   *   gain        突破成功后的属性成长
   * ------------------------------------------------------------- */
  realms: [
    null,
    { n: 1, name: "一转", essence: "青铜真元", // TODO: 真元颜色按记忆：青铜/赤铁/白银/黄金/紫晶，请校对
      years: 3, lifespan: 78,
      bt: { base: 0.66, zz: 0.006, luck: 0.003, res: 0.003, mind: 0.001, failDeath: 0.04, retry: 6, maxTry: 6 },
      gain: { atk: 6, mind: 2 } },
    { n: 2, name: "二转", essence: "赤铁真元",
      years: 5, lifespan: 84,
      bt: { base: 0.6, zz: 0.006, luck: 0.003, res: 0.003, mind: 0.001, failDeath: 0.05, retry: 7, maxTry: 6 },
      gain: { atk: 6, mind: 2 } },
    { n: 3, name: "三转", essence: "白银真元",
      years: 8, lifespan: 92,
      bt: { base: 0.52, zz: 0.006, luck: 0.003, res: 0.003, mind: 0.002, failDeath: 0.06, retry: 8, maxTry: 6 },
      gain: { atk: 7, mind: 2 } },
    { n: 4, name: "四转", essence: "黄金真元",
      years: 10, lifespan: 104,
      bt: { base: 0.48, zz: 0.006, luck: 0.003, res: 0.003, mind: 0.002, failDeath: 0.07, retry: 9, maxTry: 6 },
      gain: { atk: 7, mind: 3 } },
    { n: 5, name: "五转", essence: "紫晶真元",
      years: 12, lifespan: 118,
      // 五转冲六转 = 升仙，九死一生
      bt: { base: 0.32, zz: 0.006, luck: 0.004, res: 0.004, mind: 0.003, failDeath: 0.36, retry: 10, maxTry: 4 },
      gain: { atk: 12, mind: 4, life: 0 } },
    { n: 6, name: "六转", essence: "青提仙元", // TODO: 仙元名称请校对（青提仙元/红枣仙元/白荔仙元/黄杏仙元/紫葡仙元？）
      years: 50, lifespan: 260, // TODO: 蛊仙寿元原著并无固定数值，此处为游戏化设定
      bt: { base: 0.42, zz: 0.005, luck: 0.004, res: 0.004, mind: 0.003, failDeath: 0.16, retry: 45, maxTry: 5 },
      gain: { atk: 10, mind: 4 } },
    { n: 7, name: "七转", essence: "红枣仙元",
      years: 100, lifespan: 520,
      bt: { base: 0.38, zz: 0.005, luck: 0.004, res: 0.004, mind: 0.003, failDeath: 0.18, retry: 80, maxTry: 5 },
      gain: { atk: 10, mind: 4 } },
    { n: 8, name: "八转", essence: "白荔仙元",
      years: 200, lifespan: 1000,
      // 八转冲九转 = 成尊，古往今来寥寥数人
      bt: { base: 0.15, zz: 0.004, luck: 0.004, res: 0.004, mind: 0.004, failDeath: 0.4, retry: 140, maxTry: 4 },
      gain: { atk: 20 } },
    { n: 9, name: "九转", essence: "紫葡仙元" }
  ],

  // 各属性的“基准线”，突破、事件检定都以和基准的差来算
  statBase: { zz: 40, luck: 30, atk: 20, mind: 30, res: 20, align: 0, life: 0, guard: 0 },
  // 冲关时，基准线随境界上涨：每高一转，心性/底蕴的基准各涨多少
  // （否则活到高转的人属性普遍偏高，冲关几乎必成）
  btRefGrowth: { mind: 5, res: 6 },

  /* ---------------------------------------------------------------
   * 三、开局转盘
   *   mode: "wheel" 圆转盘 / "scroll" 滚动式。不写的话：选项 ≤8 用转盘，>8 用滚动
   *   minSectorDeg: 转盘上每个扇区最少显示多少度（只影响显示，不影响概率）
   * ------------------------------------------------------------- */
  minSectorDeg: 22,

  wheels: [
    {
      key: "region", label: "出身", hint: "生于何方",
      options: [
        { id: "nanjiang", name: "南疆", weight: 25, stats: { atk: 3, res: 2 },
          desc: "群山万壑，家族林立，正魔混杂。山寨与山寨之间，隔着的是血仇。" },
        { id: "beiyuan", name: "北原", weight: 20, stats: { atk: 6, mind: -2 },
          desc: "草原辽阔，部族逐水草而居。弱肉强食，王庭之争隔些年便是一场血洗。" }, // TODO: 王庭福地之争周期请校对
        { id: "ximo", name: "西漠", weight: 15, stats: { mind: 6, res: -4, luck: 2 },
          desc: "黄沙万里，绿洲就是命。能在这里活下来的人，心都硬。" },
        { id: "donghai", name: "东海", weight: 15, stats: { luck: 6, res: 2, atk: -2 },
          desc: "万岛星罗，海兽横行，散修云集。风浪大，机缘也大。" },
        { id: "zhongzhou", name: "中洲", weight: 25, stats: { res: 8, luck: -2, align: 5 },
          desc: "十大古派镇守，天庭高悬其上。资源最厚，规矩也最多。" }
      ]
    },
    {
      key: "gender", label: "性别", hint: "此身为何",
      options: [
        { id: "male", name: "男", weight: 50, stats: {}, desc: "男儿身。" },
        { id: "female", name: "女", weight: 50, stats: {}, desc: "女儿身。" }
      ]
    },
    {
      key: "aptitude", label: "资质", hint: "空窍几何",
      options: [
        { id: "ding", name: "丁等", weight: 40, stats: { zz: 20 },
          desc: "真元只占空窍两三成。族里的长老看了一眼，就去看下一个了。" }, // TODO: 各等级真元占比请校对
        { id: "bing", name: "丙等", weight: 32, stats: { zz: 40 },
          desc: "中规中矩。大多数蛊师都是丙等，大多数蛊师也都死得无声无息。" },
        { id: "yi", name: "乙等", weight: 18, stats: { zz: 60 },
          desc: "家族会多看你两眼，也会多分你一点元石。" },
        { id: "jia", name: "甲等", weight: 8.5, stats: { zz: 82 },
          desc: "百里挑一。开窍那天，族长笑得合不拢嘴。" },
        { id: "tenjue", name: "十绝体", weight: 1.5, stats: { zz: 100, luck: 4 }, flags: ["tenjue"],
          desc: "真元充盈空窍，天地所妒。修行一日千里，可空窍随时会被自身真元撑爆。",
          // 抽中后独立揭晓具体体质，完整的游戏内配合见 mandate.js。
          // TODO: 十绝体完整名单请校对。网上整理多认为是这十种，也有“十一种”的说法
          sub: ["太日阳莽体", "古月阴荒体", "北冥冰魄体", "森海轮回体", "炎煌雷泽体",
                "万金妙华体", "逍遥智心体", "宇宙大衍体", "厚土元央体", "纯梦求真体"],
          // 体质与流派相合时的额外加成：{ 体质名: { path: 流派id, stats: {...}, text: 开局旁白 } }
          // TODO: 各十绝体对应的大道请校对（网上整理：北冥冰魄体—冰雪道，森海轮回体—木道，太日阳莽体—宇道，古月阴荒体—宙道）
          subBonus: {
            "北冥冰魄体": { path: "bing", stats: { atk: 8, mind: 3 }, text: "北冥冰魄体修冰雪道，寒气入骨，一出手便是冰封千里。" },
            "森海轮回体": { path: "mu", stats: { life: 20, res: 3 }, text: "森海轮回体修木道，生机绵长，像一棵不肯倒的树。" },
            "太日阳莽体": { path: "yu", stats: { atk: 8 }, text: "太日阳莽体修宇道，天地都显得窄了些。" },
            "古月阴荒体": { path: "zhou", stats: { life: 20, luck: 3 }, text: "古月阴荒体修宙道，光阴在你身上走得慢一些。" }
          } }
      ]
    },
    {
      key: "identity", label: "身份", hint: "立身何处",
      options: [
        { id: "dixi", name: "家族嫡系", weight: 10, stats: { res: 12, atk: 3, align: 5 }, flags: ["clan"],
          desc: "生在族长一脉。资源有，眼红你的人更多。" },
        { id: "pangxi", name: "家族旁系", weight: 28, stats: { res: 2 }, flags: ["clan"],
          desc: "族谱上有你的名字，分元石的时候常常没有。" },
        { id: "sanxiu", name: "散修", weight: 22, stats: { luck: 4, res: -6, mind: 3 },
          desc: "无依无靠，好处是也没人管你。" },
        { id: "modao", name: "魔道蛊师", weight: 14, stats: { atk: 6, align: -25, res: 2, mind: -3 }, flags: ["demonic"],
          desc: "规矩是给别人定的。你只信手里的蛊。" },
        { id: "zongmen", name: "宗门弟子", weight: 12, stats: { res: 8, align: 10 }, flags: ["sect"],
          desc: "入了山门，有师长庇护，也有门规束缚。" },
        { id: "gunu", name: "蛊奴", weight: 6, stats: { res: -12, mind: 6, luck: -3 }, flags: ["slave"],
          desc: "命不是自己的。能不能拿回来，看你。" },
        { id: "shangdui", name: "商队子弟", weight: 6, stats: { res: 10, luck: 2, atk: -3 },
          desc: "走南闯北，见惯了生意，也见惯了截杀。" },
        { id: "lieren", name: "山野猎户", weight: 2, stats: { atk: 4, res: -8, mind: 4 },
          desc: "本是凡人，机缘巧合开了空窍。起步晚，骨头硬。" }
      ]
    },
    {
      key: "path", label: "主修流派", hint: "所修何道",
      options: [
        { id: "li", name: "力道", short: "力", weight: 8, stats: { atk: 8 }, desc: "一力降十会。" },
        { id: "yan", name: "炎道", short: "炎", weight: 7, stats: { atk: 6 }, desc: "焚山煮海。" },
        { id: "bing", name: "冰雪道", short: "冰", weight: 6, stats: { atk: 5, mind: 2 }, desc: "冷到骨子里。" },
        { id: "feng", name: "风道", short: "风", weight: 6, stats: { luck: 3, atk: 3 }, desc: "打不过就跑，跑得比谁都快。" },
        { id: "shui", name: "水道", short: "水", weight: 6, stats: { mind: 3, res: 2 }, desc: "上善若水，水也能淹死人。" },
        { id: "jin", name: "金道", short: "金", weight: 6, stats: { atk: 4, res: 2 }, desc: "攻守兼备。" },
        { id: "mu", name: "木道", short: "木", weight: 6, stats: { res: 3, life: 10 }, desc: "生生不息，最会活。" },
        { id: "tu", name: "土道", short: "土", weight: 6, stats: { mind: 4, atk: 2 }, desc: "厚重沉稳。" },
        { id: "lei", name: "雷道", short: "雷", weight: 5, stats: { atk: 7, mind: -2 }, desc: "暴烈迅疾。" },
        { id: "guang", name: "光道", short: "光", weight: 5, stats: { atk: 3, luck: 2, align: 5 }, desc: "快，而且亮。" },
        { id: "an", name: "暗道", short: "暗", weight: 4, stats: { luck: 3, align: -5 }, desc: "藏在影子里的人活得久。" },
        { id: "xue", name: "血道", short: "血", weight: 4, stats: { atk: 9, align: -15, mind: -3 }, flags: ["bloodpath"], desc: "以血养蛊，人人喊打。" },
        { id: "hun", name: "魂道", short: "魂", weight: 4, stats: { mind: 6 }, flags: ["soulpath"], desc: "修魂魄，最不怕夺舍。" },
        { id: "nu", name: "奴道", short: "奴", weight: 4, stats: { atk: 5, res: 3, align: -5 }, desc: "役使万兽，兽群就是你的刀。" },
        { id: "tou", name: "偷道", short: "偷", weight: 3, stats: { res: 6, luck: 2, align: -10 }, desc: "别人的，就是我的。" },
        { id: "zhi", name: "智道", short: "智", weight: 2, stats: { mind: 10, zz: 4 }, desc: "以念推演，算无遗策。" },
        { id: "yu", name: "宇道", short: "宇", weight: 1.5, stats: { atk: 8, luck: 4 }, desc: "掌空间之变，稀少而强大。" },
        { id: "zhou", name: "宙道", short: "宙", weight: 1.5, stats: { luck: 4, life: 30 }, desc: "掌光阴之变。春秋蝉就是宙道蛊。" },
        { id: "yun", name: "运道", short: "运", weight: 1.5, stats: { luck: 12 }, desc: "气运之道，玄之又玄。" } // TODO: 原著多称“运道”或“气运道”，请校对
      ]
    },
    {
      key: "gu", label: "本命蛊", hint: "以何为命",
      options: [
        { id: "yueguang", name: "月光蛊", weight: 10, stats: { atk: 3 }, desc: "月刃一出，寒光夺目。最常见的攻伐蛊之一。" },
        { id: "jiuchong", name: "酒虫", weight: 8, stats: { zz: 5 }, desc: "精炼真元，等于悄悄补了一截资质。" },
        { id: "baishi", name: "白豕蛊", weight: 8, stats: { atk: 4 }, desc: "凭空多一头猪的力气。" },
        { id: "heishi", name: "黑豕蛊", weight: 8, stats: { atk: 4 }, desc: "白豕的兄弟，也是一头猪的力气。" },
        { id: "yupi", name: "玉皮蛊", weight: 8, stats: { guard: 0.08 }, desc: "皮肤如玉，刀剑难伤。" },
        { id: "xiaoguang", name: "小光蛊", weight: 8, stats: { luck: 2, atk: 1 }, desc: "能发光，也能晃瞎人。" },
        { id: "shengji", name: "生机叶", weight: 7, stats: { life: 8, guard: 0.04 }, desc: "治伤续命的叶子。" },
        { id: "yuemang", name: "月芒蛊", weight: 6, stats: { atk: 5 }, desc: "月光蛊的进阶。" }, // TODO: 月芒蛊转数与定位请校对
        { id: "xueyue", name: "血月蛊", weight: 5, stats: { atk: 5, align: -5 }, desc: "以血炼成的月刃。" }, // TODO: 请校对
        { id: "tongpi", name: "铜皮蛊", weight: 7, stats: { guard: 0.06, atk: 1 }, desc: "一身铜皮，挨打专用。" },
        { id: "diyan", name: "地听肉耳草", weight: 5, stats: { luck: 3, mind: 1 }, desc: "侦查蛊，听得到地下的动静。" }, // TODO: 请校对
        { id: "jiandun", name: "剑遁蛊", weight: 3, stats: { luck: 2, guard: 0.06 }, desc: "保命遁走的好蛊。" }, // TODO: 请校对
        { id: "xiwang", name: "希望蛊", weight: 1.2, stats: { luck: 12, zz: 6 }, flags: ["hopegu"],
          desc: "传说中的仙蛊。也许它选中你，只是一个玩笑。" }, // TODO: 希望蛊为仙蛊，能否作为凡人本命蛊请校对
        { id: "chunqiu", name: "春秋蝉", weight: 0.5, stats: { luck: 4 }, flags: ["revive"],
          desc: "宙道仙蛊。身死之时，可令光阴倒流，重来一次。" } // TODO: 春秋蝉重生规则（回到过去而非原地复活）此处游戏化处理
      ]
    },
    {
      key: "fate", label: "仙缘", hint: "冥冥之中",
      options: [
        { id: "none", name: "无缘", weight: 40, stats: {}, desc: "天地不仁，没人多看你一眼。" },
        { id: "recipe", name: "一纸残方", weight: 12, stats: { res: 5, zz: 2 }, desc: "捡到半张蛊方，缺的那半张大概要用命去补。" },
        { id: "elder", name: "前辈残魂", weight: 9, stats: { mind: 6, zz: 3 }, desc: "戒指里住着个老头。他说他以前很厉害。" },
        { id: "huajiu", name: "花酒行者传承", weight: 5, stats: { atk: 6, res: 6 }, flags: ["inherit"],
          desc: "一位魔道前辈留下的传承，藏在某座山的石缝里。" }, // TODO: 花酒行者传承位于青茅山，非南疆出身是否合理请斟酌
        { id: "qiyun", name: "气运加身", weight: 8, stats: { luck: 10 }, desc: "出门捡元石，走路遇贵人。" },
        { id: "baohuang", name: "宝黄天横财", weight: 6, stats: { res: 12 }, desc: "一笔来路不明的横财，足够你挥霍好几年。" }, // TODO: 宝黄天为蛊仙交易场所，凡人能否涉足请校对
        { id: "langya", name: "琅琊地灵青睐", weight: 3, stats: { mind: 8, res: 8 }, flags: ["langya"],
          desc: "一个古怪的地灵对你很感兴趣，想拉你做买卖。" }, // TODO: 请校对
        { id: "xuehai", name: "血海真传", weight: 3, stats: { atk: 15, align: -25 }, flags: ["bloodpath", "inherit"],
          desc: "血海老祖的真传。得之者强，得之者也被天下追杀。" },
        { id: "kuangman", name: "狂蛮真意", weight: 1.5, stats: { atk: 18, mind: -3 }, flags: ["inherit"],
          desc: "狂蛮魔尊留下的一缕力道真意。" }, // TODO: 请校对
        { id: "gugu", name: "命犯孤星", weight: 9, stats: { luck: -10, mind: 5 }, desc: "克亲克友，孤身一人。倒是练出了一颗冷心。" },
        { id: "tianwai", name: "天外之魔", weight: 1, stats: { luck: 8, mind: 6, zz: 4 }, flags: ["tianwai"],
          desc: "你不属于这方天地。宿命管不到你。" } // TODO: 天外之魔设定请校对
      ]
    }
  ],

  /* ---------------------------------------------------------------
   * 四、名字
   * ------------------------------------------------------------- */
  names: {
    surnames: {
      // TODO: 各域姓氏多为占位，请按原著替换
      nanjiang: ["古月", "白", "熊", "商", "武", "铁", "梁", "汪"],
      beiyuan: ["黑", "马", "赵", "杨", "葛", "刘", "长孙", "巴"],
      ximo: ["薛", "陈", "沙", "胡", "乔", "宋"],
      donghai: ["沈", "苏", "林", "海", "吴", "韩"],
      zhongzhou: ["秦", "周", "陆", "叶", "楚", "云", "司徒", "上官"]
    },
    given1: ["青", "长", "无", "子", "明", "孤", "寒", "玄", "鹤", "清", "冷", "云", "墨", "星", "怀", "知", "听", "归", "思", "临"],
    given2: ["山", "川", "尘", "舟", "弦", "砚", "霜", "野", "生", "寂", "风", "月", "衣", "朝", "远", "棠", "安", "柏", "言", "渊"],
    foes: ["一名黑袍魔修", "邻寨的三转蛊师", "一伙劫道的散修", "仇家派来的杀手", "某位不知名的老怪",
           "同族的堂兄", "一个笑眯眯的商人", "一头受伤的兽王", "两个蒙面人", "一位白发苍苍的老蛊师"],
    places: {
      // TODO: 地名多为占位，请校对
      nanjiang: ["青茅山", "三叉山", "商家城", "某处山寨", "十万大山深处"],
      beiyuan: ["王庭附近", "一片无名草场", "雪原边缘", "狼烟部落", "冰川之下"],
      ximo: ["一座将死的绿洲", "沙丘背后", "古城遗迹", "风蚀石林", "一口枯井"],
      donghai: ["无名荒岛", "珊瑚礁群", "一座海市", "海眼附近", "沉船湾"],
      zhongzhou: ["某座古派山门外", "灵山脚下", "一座繁华大城", "云海之上", "一处荒废道观"]
    },
    // 有明确场景要求时只在对应地形取名。
    scenePlaces: {
      settlement: {
        nanjiang: ["青茅山寨", "商家城"], beiyuan: ["狼烟部落", "草原营地"],
        ximo: ["绿洲小镇", "沙海边城"], donghai: ["海岛渔村", "山间渔寨"],
        zhongzhou: ["山下小镇", "古派驻地"]
      },
      wild: {
        nanjiang: ["青茅山", "十万大山"], beiyuan: ["雪山", "密林"],
        ximo: ["风蚀石林", "峡谷"], donghai: ["荒岛山林", "海岛密林"],
        zhongzhou: ["灵山", "竹林"]
      }
    },
    // 名号 = 流派前缀 + 境界后缀（结局时生成）
    titleSuffix: {
      low: ["小子", "少年", "无名氏", "末学", "凡蛊师"],        // 一转～二转
      mid: ["客", "散人", "蛊师", "居士", "狂徒", "老叟"],        // 三转～五转
      high: ["仙", "真君", "老祖", "上人", "大能"],              // 六转～八转
      xian: ["仙尊"], mo: ["魔尊"]
    },
    titlePrefix: ["孤", "寒", "青", "玄", "狂", "无", "长", "残", "一", "妄", "苍", "照"]
  },

  /* ---------------------------------------------------------------
   * 五、普通事件
   *   realms: [最低转, 最高转]
   *   weight: 抽中权重
   *   when:   触发条件（可选）。支持：
   *             region/aptitude/identity/path/gu/fate: [...id]
   *             flag: "x" 需要有此标记  notFlag: "x" 不能有此标记
   *             alignMax / alignMin  正魔倾向范围
   *   forced: true  条件满足时，每一转都必定出现（不占随机名额）
   *   once:   true  一局只出现一次
   *   check:  检定用哪些属性及权重，例如 { atk: 1, luck: 0.5 }
   *   diff:   难度（和属性加权值比较，基准约 20~40）
   *   pathBonus: { 流派id: 加分 }  特定流派检定加分
   *   ok / fail: 成功 / 失败 的文案与效果 { text, fx: {属性加减}, flags: [..] }
   *   great:  可选，大成功（检定远超难度时）
   *   death:  { rate: 失败时身死的几率, ending: 结局id（不写则按境界判定）, text }
   *   tag:    旁白分类（不写则按成败自动取）
   * ------------------------------------------------------------- */
  events: [

    /* ===== 一转～二转：初入蛊途 ===== */
    { id: "feed", title: "养蛊断粮", realms: [1, 2], weight: 10,
      text: "{gu}饿了三天，再不喂就要死了。手里的元石只够买半份蛊粮。",
      check: { res: 1, luck: 0.4 }, diff: 22,
      ok: { text: "东挪西凑，总算没让{gu}饿死。", fx: { mind: 2 } },
      fail: { text: "你把自己的口粮都换了蛊粮，饿得眼冒金星，修行耽误了一大截。", fx: { res: -4, zz: -2 } } },

    { id: "wolves", scene: "settlement", title: "电狼夜袭", realms: [1, 3], weight: 8,
      text: "夜里，{place}外围传来狼嚎。一群电狼冲破了篱笆。", // TODO: 电狼群设定请校对
      check: { atk: 1, luck: 0.3 }, diff: 26,
      ok: { text: "你守住了缺口，斩了两头电狼，分到一份战功。", fx: { res: 4, atk: 2 } },
      fail: { text: "你被狼群冲散，拖着伤腿爬了回去。", fx: { atk: -2, res: -2 } },
      death: { rate: 0.2, ending: "beast", text: "狼群散去后，人们只找到了半截衣角。" } },

    { id: "bully", title: "同辈欺压", realms: [1, 2], weight: 8, when: { identity: ["pangxi", "dixi", "zongmen", "lieren"] },
      text: "几个同辈堵住你，要你交出这个月的元石。",
      check: { atk: 0.7, mind: 0.5 }, diff: 24,
      ok: { text: "你一拳打翻了领头的那个。从此没人再来找麻烦。", fx: { atk: 2, mind: 2 } },
      great: { text: "你不但没交元石，还反过来收了他们三个月的“保护费”。", fx: { res: 6, align: -3 } },
      fail: { text: "元石没了，脸也肿了。你记下了每一个人的名字。", fx: { res: -4, mind: 1 } } },

    { id: "herb", scene: "wild", title: "入山采药", realms: [1, 3], weight: 8,
      text: "为了凑元石，你进了{place}深处采药。",
      check: { luck: 1, atk: 0.3 }, diff: 24,
      ok: { text: "采到一株年份不错的药草，换了一小袋元石。", fx: { res: 5 } },
      fail: { text: "空手而归，还被毒蛇咬了一口。", fx: { atk: -1 } },
      death: { rate: 0.12, ending: "beast", text: "你没能走出那片林子。" } },

    { id: "refine1", title: "合炼新蛊", realms: [1, 3], weight: 7,
      text: "你凑齐了蛊方上的材料，准备合炼一只新蛊。",
      check: { zz: 0.5, mind: 0.6, res: 0.3 }, diff: 30,
      ok: { text: "炼成了。新蛊在掌心微微颤动。", fx: { atk: 3 } },
      great: { text: "一次就成，品相极佳。连传功长老都多看了你两眼。", fx: { atk: 5, res: 2 } },
      fail: { text: "炉毁蛊亡，材料全废，空窍隐隐作痛。", fx: { res: -5, zz: -1 } },
      death: { rate: 0.06, ending: "backlash", text: "蛊虫失控，反噬入窍。" } },

    { id: "slavemaster", title: "主人的脾气", realms: [1, 2], weight: 12, when: { identity: ["gunu"] }, forced: true, once: true,
      text: "主人今天心情不好。上一个惹他不高兴的蛊奴，被拿去喂了蛊。",
      check: { mind: 0.7, luck: 0.6 }, diff: 28,
      ok: { text: "你趁主人与人斗蛊重伤，偷走他的元石逃了出来。从此你是自由身。", fx: { res: 8, mind: 3 }, flags: ["freed"] },
      fail: { text: "你挨了一顿鞭子。伤好之前，修行别想了。", fx: { atk: -3, zz: -2 } },
      death: { rate: 0.18, text: "主人随手一挥，你就没了。蛊奴的命，在这世上一文不值。" } },

    { id: "caravan", title: "商队遇劫", realms: [1, 4], weight: 6, when: { identity: ["shangdui", "sanxiu"] },
      text: "商队行至半途，{foe}拦在了路中央。",
      check: { atk: 0.6, luck: 0.6 }, diff: 28,
      ok: { text: "你带人杀出一条血路，货保住了大半。", fx: { res: 6, atk: 2 } },
      fail: { text: "货被抢光，你装死才捡回一条命。", fx: { res: -8 } },
      death: { rate: 0.18, text: "劫匪不留活口。" } },

    { id: "school", title: "学堂小比", realms: [1, 1], weight: 6, when: { identity: ["dixi", "pangxi", "zongmen"] },
      text: "学堂年末小比，前三名能多领一只蛊。",
      check: { atk: 0.6, zz: 0.6 }, diff: 30,
      ok: { text: "你拿了第二。第一名是族长的孙子，你让了他半招。", fx: { atk: 3, mind: 1 } },
      great: { text: "你拿了第一。族长的孙子哭着回了家。", fx: { atk: 4, res: 4 } },
      fail: { text: "第一轮就被打下了台。", fx: { mind: 1 } } },

    { id: "sandstorm", title: "沙暴", realms: [1, 5], weight: 10, when: { region: ["ximo"] },
      text: "一场遮天蔽日的沙暴卷向你栖身的绿洲。",
      check: { luck: 0.8, mind: 0.5 }, diff: 28,
      ok: { text: "你躲进一口枯井，捱过了三天三夜。出来时，在井底摸到一只沉睡的野蛊。", fx: { atk: 3, luck: 1 } },
      fail: { text: "沙暴过后，绿洲没了一半。你的家当也没了。", fx: { res: -6 } },
      death: { rate: 0.12, text: "黄沙之下，又多了一具枯骨。" } },

    { id: "seabeast", title: "海兽出没", realms: [1, 6], weight: 10, when: { region: ["donghai"] },
      text: "一头海兽撞翻了你乘的船。",
      check: { atk: 0.6, luck: 0.6 }, diff: 30,
      ok: { text: "你在海上漂了七天，被一座荒岛收留。岛上有一片没人采过的蛊材。", fx: { res: 6, luck: 1 } },
      fail: { text: "你被渔民从海里捞起，本命蛊差点溺死。", fx: { atk: -2, res: -3 } },
      death: { rate: 0.18, ending: "beast", text: "海面平静了。" } },

    { id: "steppewar", title: "部族混战", realms: [1, 5], weight: 10, when: { region: ["beiyuan"] },
      text: "两个部族为争一片草场开战，你被征召上了战场。",
      check: { atk: 1 }, diff: 30,
      ok: { text: "你斩了对方一名蛊师，战后分到牛羊和元石。", fx: { res: 5, atk: 3 } },
      fail: { text: "你们部族败了。你成了俘虏，又找机会逃了出来。", fx: { res: -5, mind: 2 } },
      death: { rate: 0.2, text: "草原上的风，很快吹干了血迹。" } },

    { id: "clanfight", title: "山寨之争", realms: [1, 5], weight: 9, when: { region: ["nanjiang"] },
      text: "为了一处元泉，你们家族和邻寨打了起来。", // TODO: 元泉设定请校对
      check: { atk: 0.8, luck: 0.4 }, diff: 30,
      ok: { text: "你立了功，族里多分了你一份元石。", fx: { res: 6 } },
      fail: { text: "你们输了，元泉归了别人。", fx: { res: -4 } },
      death: { rate: 0.16, text: "两族各死了十几个人，你是其中一个。" } },

    { id: "sectexam", title: "古派大比", realms: [2, 5], weight: 9, when: { region: ["zhongzhou"] },
      text: "中洲古派开山门大比，天下少年云集。", // TODO: 十大古派名称及大比制度请校对
      check: { atk: 0.6, zz: 0.6 }, diff: 36,
      ok: { text: "你闯进前百，被一位长老收为记名弟子。", fx: { res: 8, align: 3 } },
      great: { text: "你一路杀进前十，名动中洲。", fx: { res: 10, atk: 4, luck: 2 } },
      fail: { text: "你落选了。下山时有人朝你冷笑。", fx: { mind: 2 } } },

    { id: "market", title: "集市淘宝", realms: [1, 4], weight: 6,
      text: "集市角落里，一个老头在卖一只灰扑扑的蛊。",
      check: { luck: 1.2 }, diff: 34,
      ok: { text: "你花三块元石买下。洗干净一看，是只稀罕货。", fx: { atk: 4, res: 3 } },
      fail: { text: "买回来就死了。老头早就不见了。", fx: { res: -3 } } },

    { id: "friend", title: "结识知己", realms: [1, 6], weight: 5, once: true,
      text: "你在{place}结识了一个投缘的人，喝了一整夜的酒。",
      check: { mind: 0.5, luck: 0.6 }, diff: 26,
      ok: { text: "你们相约，往后有难便以旧记号为信。", fx: { mind: 3, luck: 2 }, flags: ["friend"] },
      fail: { text: "第二天醒来，他和你的钱袋一起不见了。", fx: { res: -4, mind: 3 } } },

    /* ===== 二转～五转：江湖 ===== */
    { id: "ambush", title: "荒野截杀", realms: [2, 5], weight: 10,
      text: "你在{place}赶路，{foe}从暗处杀出，要你身上的蛊。",
      check: { atk: 1, luck: 0.4 }, diff: 36,
      ok: { text: "你反杀了对方，缴获了几只不错的蛊。", fx: { atk: 3, res: 5 } },
      fail: { text: "你重伤遁走，本命蛊也伤了元气。", fx: { atk: -3, zz: -1 } },
      death: { rate: 0.28, text: "对方搜走了你身上所有的蛊，把尸体踢进了山沟。" } },

    { id: "beastking", title: "兽王拦路", realms: [2, 5], weight: 7,
      text: "一头千兽王盘踞在你必经的山口。", // TODO: 百兽王/千兽王/万兽王 设定请校对
      check: { atk: 1 }, diff: 38, pathBonus: { nu: 15 },
      ok: { text: "你绕开了它，还顺手摸了它的窝。", fx: { res: 6 } },
      great: { text: "你斩杀了兽王，一战成名。", fx: { atk: 6, res: 6, luck: 2 } },
      fail: { text: "兽王追了你三座山头。", fx: { atk: -2, res: -3 } },
      death: { rate: 0.3, ending: "beast", text: "兽王打了个饱嗝。" } },

    { id: "beasttide", scene: "settlement", title: "兽潮", realms: [3, 5], weight: 6,
      text: "兽潮来了。漫山遍野的兽群像潮水一样涌向{place}。",
      check: { atk: 0.8, luck: 0.6 }, diff: 40, pathBonus: { nu: 18 },
      ok: { text: "你守住了防线，兽潮退去后，满地都是蛊材。", fx: { res: 8, atk: 3 } },
      fail: { text: "防线破了，你跟着残部一路败退。", fx: { res: -6, atk: -2 } },
      death: { rate: 0.32, ending: "beast", text: "兽潮过后，{place}什么都没剩下。" } },

    { id: "ruins", title: "古迹寻宝", realms: [2, 5], weight: 7,
      text: "有人在{place}发现了一处上古蛊师的洞府。",
      check: { luck: 1, mind: 0.4 }, diff: 38,
      ok: { text: "你避开了禁制，带出一只蛊和半卷心得。", fx: { atk: 4, zz: 2 } },
      great: { text: "你第一个闯进了核心，拿走了洞府主人的全部积蓄。", fx: { atk: 6, res: 10, zz: 3 }, flags: ["inherit"] },
      fail: { text: "你触动禁制，被困了三个月才出来，一无所获。", fx: { res: -3 } },
      death: { rate: 0.22, text: "洞府的禁制，比洞府的主人活得还久。" } },

    { id: "inheritance", title: "得到传承", realms: [2, 5], weight: 4, once: true,
      text: "一块不起眼的石碑上，刻着某位前辈的传承考验。",
      check: { mind: 0.7, luck: 0.7, zz: 0.3 }, diff: 40,
      ok: { text: "你通过了考验，得到一份完整的{path}传承。", fx: { atk: 8, zz: 3, res: 5 }, flags: ["inherit"] },
      fail: { text: "考验第三关，你还是没想明白。", fx: { mind: 2 } },
      death: { rate: 0.12, text: "考验的最后一关，是要你的命。" } },

    { id: "bottleneck", title: "心魔", realms: [3, 5], weight: 7,
      text: "修为卡在瓶颈，你夜夜梦见死去的人。",
      check: { mind: 1.2 }, diff: 40, pathBonus: { hun: 12, zhi: 10 },
      ok: { text: "某天清晨，你忽然想通了。", fx: { mind: 4, zz: 2 } },
      fail: { text: "你开始疑神疑鬼，看谁都像要害你。", fx: { mind: -3 } },
      death: { rate: 0.15, ending: "madness", text: "你在一个雷雨夜冲出了洞府，再也没回来。" } },

    { id: "refine2", title: "冒险炼蛊", realms: [3, 5], weight: 6,
      text: "你拿到一张高一转的蛊方，材料已经齐了，只差一个敢不敢。",
      check: { mind: 0.7, zz: 0.5, res: 0.4 }, diff: 40,
      ok: { text: "成了。你比同境界的人多了一张底牌。", fx: { atk: 6 } },
      fail: { text: "失败了。一年的积蓄化为乌有。", fx: { res: -8 } },
      death: { rate: 0.12, ending: "backlash", text: "蛊虫在空窍里炸开了。" } },

    { id: "possession", title: "老怪夺舍", realms: [4, 8], weight: 4,
      text: "你在洞府里静修，一缕陌生的魂魄悄无声息地钻进了你的身体。",
      check: { mind: 1.2, luck: 0.3 }, diff: 46, pathBonus: { hun: 25, zhi: 8 },
      ok: { text: "你在魂魄深处斩灭了那个老怪，还吞了他的一部分记忆。", fx: { mind: 5, zz: 2, atk: 3 } },
      fail: { text: "你赶走了它，可魂魄受了重创，好几年都恍恍惚惚。", fx: { mind: -4, zz: -2 } },
      death: { rate: 0.4, ending: "possessed", text: "第二天醒来的人，长着你的脸，却不是你。" } },

    { id: "demoncatch", title: "落入魔头之手", realms: [4, 5], weight: 5, when: { alignMin: -40 },
      text: "{foe}看上了你的空窍，说你是炼人蛊的上好材料。", // TODO: 人蛊/以人炼蛊的设定请校对
      check: { atk: 0.7, luck: 0.7 }, diff: 44,
      ok: { text: "你在对方开炉之前挣脱了束缚，连夜逃出百里。", fx: { mind: 3, luck: 1 } },
      fail: { text: "你逃了出来，可空窍里被种下了一道禁制。", fx: { zz: -3, atk: -2 } },
      death: { rate: 0.4, ending: "refined", text: "炉火烧了七七四十九天。" } },

    { id: "slavegu", title: "奴道围猎", realms: [4, 5], weight: 3,
      text: "一个奴道蛊师驱使着兽群把你围在山谷里。他想把你炼成活蛊。",
      check: { atk: 1, luck: 0.4 }, diff: 46,
      ok: { text: "你杀穿兽群，斩了那个奴道蛊师。", fx: { atk: 5, res: 6 } },
      fail: { text: "你断了一臂才逃出来。", fx: { atk: -5 } },
      death: { rate: 0.38, ending: "refined", text: "你成了他收藏里最得意的一件。" } },

    { id: "zhengmo", title: "正魔大战", realms: [4, 6], weight: 5,
      text: "正道与魔道在{place}摆开阵势，你被卷了进去。",
      check: { atk: 1, luck: 0.5 }, diff: 46,
      ok: { text: "你活了下来，而且活得比大多数人好。", fx: { atk: 4, res: 6 } },
      fail: { text: "你的阵营败了，你也受了重伤。", fx: { atk: -3, res: -4 } },
      death: { rate: 0.3, text: "这一战死了几千人。史书上不会有你的名字。" } },

    { id: "clanbetray", title: "族中倾轧", realms: [2, 5], weight: 6, when: { flag: "clan" },
      text: "族中长老之争愈演愈烈，你被迫站队。",
      check: { mind: 0.8, luck: 0.6 }, diff: 38,
      ok: { text: "你押对了人。新族长上任，第一个提拔了你。", fx: { res: 8 } },
      fail: { text: "你押错了人，被贬去看守药园。", fx: { res: -6 } },
      death: { rate: 0.15, text: "族谱上，你的名字被一笔划掉了。" } },

    { id: "sectmission", title: "宗门任务", realms: [2, 6], weight: 6, when: { flag: "sect" },
      text: "宗门派你去{place}剿灭一伙魔修。",
      check: { atk: 1, luck: 0.3 }, diff: 38,
      ok: { text: "任务完成，你领到一大笔功勋。", fx: { res: 7, align: 3 } },
      fail: { text: "魔修早有防备，你们损失惨重。", fx: { res: -3 } },
      death: { rate: 0.18, text: "宗门的功劳簿上，你的名字后面多了一个“殁”字。" } },

    { id: "raid", title: "血洗村寨", realms: [2, 5], weight: 6, when: { flag: "demonic" },
      text: "魔道同伴约你去洗劫一个小寨子。",
      check: { atk: 1 }, diff: 34,
      ok: { text: "你们满载而归。", fx: { res: 8, align: -5 } },
      fail: { text: "寨子里藏着一位老蛊师，你们折了一半人手。", fx: { atk: -3 } },
      death: { rate: 0.2, text: "那个老蛊师不肯放过任何一个人。" } },

    { id: "jiuchong", title: "酒香引贼", realms: [2, 4], weight: 6, when: { gu: ["jiuchong"] },
      text: "你喂酒虫的酒香飘了出去，引来了不速之客。",
      check: { atk: 0.6, luck: 0.6 }, diff: 34,
      ok: { text: "不速之客是个酒鬼前辈，喝了你的酒，指点了你两句。", fx: { zz: 3, mind: 2 } },
      fail: { text: "来的是贼，酒和酒虫都差点被偷。", fx: { res: -4 } } },

    { id: "lifegu", title: "寿蛊", realms: [3, 7], weight: 5,
      text: "拍卖会上出现一只寿蛊，价格高得吓人。", // TODO: 寿蛊（十年寿蛊、百年寿蛊）请校对
      check: { res: 1, luck: 0.4 }, diff: 42,
      ok: { text: "你倾家荡产拍下了它。多了好些年可活。", fx: { res: -6, life: 20 } },
      fail: { text: "你没抢过别人。", fx: { mind: 1 } } },

    { id: "enlighten", title: "顿悟", realms: [2, 8], weight: 4,
      text: "某日观云，你心有所感。",
      check: { mind: 0.8, zz: 0.6 }, diff: 42,
      ok: { text: "这一悟，抵得过十年苦修。", fx: { zz: 4, mind: 3 } },
      fail: { text: "那点灵光转瞬即逝。", fx: {} } },

    { id: "noble", title: "贵人相助", realms: [1, 7], weight: 4,
      text: "你随手救了一个落难的人。",
      check: { luck: 1.2 }, diff: 36,
      ok: { text: "那人后来成了大人物，一直记着你的情。", fx: { res: 8, luck: 3 } },
      fail: { text: "那人伤好后不辞而别，顺走了你两只蛊。", fx: { res: -3 } } },

    { id: "tenjue", title: "十绝之劫", realms: [1, 5], weight: 1, when: { flag: "tenjue", notFlag: "yinyang" }, forced: true,
      text: "空窍里的真元又开始躁动，像要把你从里面撑裂。",
      check: { luck: 0.8, mind: 0.8, res: 0.4 }, diff: 42,
      ok: { text: "你用尽手段压住了这一次暴动。下一次呢？", fx: { mind: 2 } },
      fail: { text: "你咳了三天的血，寿元又少了一截。", fx: { life: -10 } },
      death: { rate: 0.38, ending: "tenjue", text: "真元冲破空窍。天地所妒，从来如此。" } },
    // TODO: 原著中十绝体寿元危机的具体年龄与应对方法请校对；这里设为一～五转每转一次劫

    /* ===== 阴阳转生路线（类似白凝冰）===== */
    { id: "yy_cold", title: "冰魄寒潮", realms: [2, 8], weight: 9, when: { flag: "yinyang" },
      text: "体内的十绝之力不再暴动，却化作一股寒潮，日夜在经脉里流转。",
      check: { mind: 1, zz: 0.4 }, diff: 40, pathBonus: { bing: 15 },
      ok: { text: "你学会了驾驭它。从此出手之处，滴水成冰。", fx: { atk: 7, mind: 2 } },
      fail: { text: "寒潮反扑，你在冰窟里躺了半年。", fx: { atk: -2 } } },
    { id: "yy_mirror", title: "镜中人", realms: [2, 6], weight: 6, when: { flag: "yinyang" }, once: true,
      text: "转生之后，你常常对着水面发呆。水里的人，到底还是不是你？",
      check: { mind: 1.2 }, diff: 38,
      ok: { text: "你想通了：皮囊不过是皮囊，活下来的才是你。", fx: { mind: 6 } },
      fail: { text: "你没想通，只是不再去看水面。", fx: { mind: -2, align: -5 } } },

    /* ===== 彩蛋：橙色小蛊（极低概率） ===== */
    { id: "egg_orange", title: "橙色小蛊", realms: [1, 8], weight: 0.4, once: true, mascot: true,
      text: "草丛里蹦出一只橙色的方块小蛊：四条小短腿，一只眼睛睁着，一只眼睛眯成一条缝。它绕着你转了三圈，往你袖子里塞了点什么，又一溜烟跑了。",
      check: { luck: 1 }, diff: -100,
      ok: { text: "袖子里多了一张纸条，上面写着：「这个转盘是我一格一格搭起来的。祝你好运。」", fx: { luck: 6 }, flags: ["mascot"] },
      fail: { text: "", fx: {} } },

    /* ===== 选择带来的后续事件 ===== */
    { id: "repay", title: "故人来报", realms: [2, 8], weight: 14, when: { flag: "spared" }, once: true,
      text: "你在{place}放过的{person}找上门来。他如今已经是一方人物。",
      check: { luck: 1 }, diff: 10,
      ok: { text: "他还清了那份人情，还多给了一份。", fx: { res: 10, luck: 4 }, flags: ["savior"] },
      fail: { text: "他说他只记得你当年犹豫了一下。说完，转身走了。", fx: {} } },

    { id: "revenge", title: "仇家寻仇", realms: [2, 8], weight: 14, when: { flag: "killed" }, once: true,
      text: "当年被你截杀的那人，他的兄弟找来了。",
      check: { atk: 1, luck: 0.3 }, diff: 40,
      ok: { text: "你把他也送去和他兄弟团聚了。", fx: { atk: 3, align: -3 } },
      fail: { text: "你重伤遁走，从此夜里睡觉都睁着一只眼。", fx: { atk: -3, mind: -2 } },
      death: { rate: 0.4, text: "冤冤相报。这一次轮到你。" } },

    { id: "righteoushunt", title: "正道追杀", realms: [3, 8], weight: 12, when: { flag: "refiner" },
      text: "你以人炼蛊的事传了出去，正道发下了追杀令。",
      check: { atk: 0.8, luck: 0.6 }, diff: 44,
      ok: { text: "追兵一批批地来，又一批批地死。", fx: { atk: 4, align: -5 } },
      fail: { text: "你东躲西藏，三年没有安睡过一晚。", fx: { res: -6, mind: -2 } },
      death: { rate: 0.35, text: "正道的人把你的头挂在了城门上。" } },

    { id: "friendhelp", title: "知己援手", realms: [3, 8], weight: 8, when: { flag: "friend" }, once: true,
      text: "你走投无路的时候，{person}循旧日的记号赶来。",
      check: { luck: 1 }, diff: 5,
      ok: { text: "故人什么都没问，替你挡了一刀。", fx: { guard: 0.05, mind: 3 } },
      fail: { text: "故人来晚了一步，只来得及替你收拾残局。", fx: { mind: 2 } } },

    /* ===== 六转～八转：蛊仙 ===== */
    { id: "disaster", title: "福地灾劫", realms: [6, 8], weight: 1, forced: true,
      text: "福地里天象异变，灾劫降临。", // TODO: 地灾/天劫与福地、洞天的关系请校对
      // 每转必来一次，按转数换文案，免得同一局里三次读到同一段话（只是文字，检定不变）
      textByRealm: { 7: "福地上空的云连着三天没有散开。第二道灾劫比上一回来得更早。",
                     8: "这一次，福地的地脉先于天象震动起来。你知道，这是更大的一劫。" },
      check: { atk: 0.7, res: 0.6, mind: 0.3 }, diff: 52,
      ok: { text: "你扛过了这一劫，福地反而因祸得福，扩大了一圈。", fx: { res: 8 },
            byRealm: { 7: "灾劫散去，福地边缘新生出一片灵泉。", 8: "地脉平复下来，福地里多了一座从未见过的山峰。" } },
      fail: { text: "福地被毁去三成，元气大伤。", fx: { res: -8, atk: -3 },
              byRealm: { 7: "灵田毁了大半，你花了十年才重新养回来。", 8: "地脉断了一截，福地从此缺了一角。" } },
      death: { rate: 0.18, ending: "tribulation", text: "天劫落下，福地崩塌，蛊仙陨落。" } },

    { id: "xiangu", title: "争夺仙蛊", realms: [6, 8], weight: 7,
      text: "一只野生仙蛊在{place}现世，几位蛊仙同时赶到。",
      check: { atk: 1, luck: 0.6 }, diff: 54,
      ok: { text: "仙蛊落入你手。", fx: { atk: 8, luck: 2 } },
      fail: { text: "你被围攻，狼狈而逃。", fx: { atk: -4, res: -4 } },
      death: { rate: 0.25, text: "几位蛊仙收了你的仙窍，各自分赃。" } },

    { id: "refine3", title: "炼制仙蛊", realms: [6, 8], weight: 6,
      text: "你闭关数十年，准备合炼一只仙蛊。",
      check: { mind: 0.8, res: 0.6, zz: 0.4 }, diff: 54,
      ok: { text: "仙蛊炼成，天地异象持续了七天。", fx: { atk: 8, res: -4 } },
      fail: { text: "炼蛊失败，几十年的积累化为乌有。", fx: { res: -10 } },
      death: { rate: 0.14, ending: "backlash", text: "仙蛊炼制失败的反噬，连仙窍都没能留下。" } },

    { id: "xianambush", title: "蛊仙截杀", realms: [6, 8], weight: 7,
      text: "你刚出福地，就被两位蛊仙堵住了。",
      check: { atk: 1, luck: 0.5 }, diff: 56,
      ok: { text: "你以一敌二，斩一伤一。", fx: { atk: 6, res: 6 } },
      fail: { text: "你自断一臂才逃回福地。", fx: { atk: -6 } },
      death: { rate: 0.28, text: "仙窍被人收走，成了别人的资粮。" } },

    { id: "heaven", title: "天庭追查", realms: [6, 8], weight: 9, when: { alignMax: -20 },
      text: "天庭注意到了你。", // TODO: 天庭对魔道蛊仙的态度请校对
      check: { atk: 0.7, luck: 0.8 }, diff: 58,
      ok: { text: "你抹去了所有痕迹，天庭的人扑了个空。", fx: { mind: 3 } },
      fail: { text: "天庭来人，福地被毁去一半。", fx: { res: -10, atk: -4 } },
      death: { rate: 0.32, ending: "heavenhunt", text: "天庭出手，魔头伏诛。" } },

    { id: "trade", title: "宝黄天交易", realms: [6, 8], weight: 7,
      text: "宝黄天开市，你带着福地的产出去做买卖。", // TODO: 宝黄天请校对
      check: { mind: 0.6, luck: 0.6 }, diff: 46,
      ok: { text: "一笔大生意，赚得盆满钵满。", fx: { res: 10 } },
      fail: { text: "被人坑了一手。", fx: { res: -5 } } },

    { id: "disciple", title: "收徒传道", realms: [6, 8], weight: 5, once: true,
      text: "你遇见一个资质不错的少年，起了收徒的心思。",
      check: { mind: 0.8, luck: 0.6 }, diff: 46,
      ok: { text: "徒弟争气，替你分担了不少事。", fx: { res: 6, mind: 2 } },
      fail: { text: "徒弟学成之后，第一件事是偷你的仙蛊。", fx: { res: -6, mind: 2 } },
      death: { rate: 0.1, text: "你最后一眼看见的，是徒弟的笑脸。" } },

    { id: "killermove", title: "推演杀招", realms: [6, 8], weight: 5,
      text: "你闭关推演一记仙道杀招，念头越转越快。",
      check: { mind: 1 }, diff: 52, pathBonus: { zhi: 20 },
      ok: { text: "杀招成型，你的战力上了一个台阶。", fx: { atk: 10 } },
      fail: { text: "推演失败，念头紊乱了好些年。", fx: { mind: -4 } },
      death: { rate: 0.12, ending: "madness", text: "念头崩溃，你的仙窍里只剩下疯狂的呓语。" } },

    { id: "bigshot", title: "八转大能", realms: [7, 8], weight: 6,
      text: "你无意间撞破了一位八转大能的秘密。",
      check: { luck: 1, mind: 0.5 }, diff: 60,
      ok: { text: "大能看了你一眼，放你走了。也许你和他有缘。", fx: { luck: 3 } },
      fail: { text: "你被打成重伤，境界跌落了一截。", fx: { atk: -8, zz: -2 } },
      death: { rate: 0.35, text: "大能随手一抹，你就没了。" } },

    { id: "fate", title: "宿命", realms: [8, 8], weight: 6, when: { notFlag: "tianwai" },
      text: "你隐隐感觉到，有一只无形的手在拨弄你的命运。", // TODO: 宿命蛊设定请校对
      check: { luck: 1, mind: 0.5 }, diff: 60,
      ok: { text: "你在宿命的缝隙里找到了一条路。", fx: { luck: 4 } },
      fail: { text: "你走的每一步，都像是被安排好的。", fx: { luck: -4 } },
      death: { rate: 0.25, text: "宿命如此。" } },

    { id: "nineomen", title: "尊者遗泽", realms: [7, 8], weight: 3, once: true,
      text: "你找到了一处上古尊者的遗迹。",
      check: { luck: 1, mind: 0.6 }, diff: 58,
      ok: { text: "你得到了一点尊者的感悟。那条路，你好像看见了。", fx: { zz: 4, mind: 4, luck: 3 } },
      fail: { text: "遗迹里的东西早就被人拿光了。", fx: {} },
      death: { rate: 0.2, text: "尊者的遗迹，杀伤力也是尊者级的。" } }
  ],

  /* ---------------------------------------------------------------
   * 六、玩家选择节点
   *   每个选项：
   *     label   按钮文字
   *     text    选了之后的文案
   *     fx      属性变化
   *     flags   打上的标记
   *     risk    可选：选了要过一次检定 { check, diff, okText, failText, fx: 失败的属性变化, deathRate, ending, deathText }
   *     ending  可选：直接触发结局（比如归隐、舍身）
   * ------------------------------------------------------------- */
  choices: [
    { id: "c_spare", title: "截杀，还是放过", realms: [1, 3], weight: 10,
      text: "山道上，一个受了伤的散修倒在你面前。他怀里鼓鼓囊囊，像是揣着不少元石。",
      options: [
        { label: "截杀", text: "你下了手。那袋元石很沉。", fx: { res: 10, align: -15 }, flags: ["killed"] },
        { label: "放过", text: "你看了他一眼，走了。", fx: { align: 8, mind: 2 }, flags: ["spared"] },
        { label: "救他", text: "你用了自己的治伤蛊。他醒来时，你已经走了。", fx: { res: -5, align: 15, luck: 2 }, flags: ["spared"] }
      ] },

    { id: "c_gamble", title: "稳，还是赌", realms: [1, 4], weight: 8,
      text: "一张残缺的蛊方摆在面前。按方子炼，成了就能一飞冲天。",
      options: [
        { label: "赌一把", text: "你把全部身家押了上去。",
          risk: { check: { mind: 0.6, luck: 0.8 }, diff: 34, okText: "成了！一只远超你境界的蛊在掌心苏醒。", okFx: { atk: 10, zz: 2 },
                  failText: "失败了，身家全没了。", fx: { res: -10 }, deathRate: 0.12, ending: "backlash", deathText: "蛊方缺的那一半，是你的命。" } },
        { label: "稳一点", text: "你把蛊方卖了，换了实打实的元石。", fx: { res: 6, mind: 2 } }
      ] },

    { id: "c_blood", title: "血道传承", realms: [2, 5], weight: 8,
      text: "你在一具枯骨旁边找到了一份血道传承。字字都是血，读一遍就觉得浑身燥热。",
      options: [
        { label: "修了它", text: "你以血养蛊，修为一日千里，看人的眼神却越来越像在看蛊材。", fx: { atk: 10, align: -20, mind: -3 }, flags: ["bloodpath"] },
        { label: "毁了它", text: "你一把火烧了它。有些东西，不该留在世上。", fx: { align: 10, mind: 3, luck: 2 } },
        { label: "卖了它", text: "你把它卖给了一个出价最高的人。至于他拿去做什么，与你无关。", fx: { res: 12, align: -5 } }
      ] },

    { id: "c_humangu", title: "以人炼蛊", realms: [3, 6], weight: 8,
      text: "有一种秘法，以活人为材，炼出的蛊远胜寻常。材料，就关在你身后的笼子里。",
      options: [
        { label: "炼", text: "笼子空了。你多了一只强大的蛊，和一身洗不掉的血腥气。", fx: { atk: 12, align: -30 }, flags: ["refiner"] },
        { label: "放人", text: "你打开了笼子。他们跑的时候，没人回头看你。", fx: { align: 15, mind: 4 } }
      ] },

    { id: "c_possess", title: "夺舍", realms: [4, 7], weight: 7,
      text: "你寿元将尽。眼前躺着一具年轻、强壮、资质上佳的身体，主人刚刚断气……或者说，快要断气。",
      options: [
        { label: "夺舍", text: "你的魂魄离开了旧躯壳。",
          risk: { check: { mind: 1 }, diff: 40, pathBonus: { hun: 20 },
                  okText: "你睁开眼，看见了一双年轻的手。", okFx: { life: 50, atk: 4, align: -20 },
                  failText: "那具身体的魂魄比你想的顽强，你被弹了回来，魂魄受创。", fx: { mind: -5, zz: -2 },
                  deathRate: 0.35, ending: "possessed", deathText: "两个魂魄在一具身体里撕咬，最后谁都没赢。" } },
        { label: "放弃", text: "你守着最后的寿元，心里反而平静了。", fx: { mind: 5, align: 5 } }
      ] },

    { id: "c_clan", title: "宗族危难", realms: [4, 7], weight: 7,
      text: "强敌压境，你的家园危在旦夕。所有人都在看着你。",
      options: [
        { label: "舍身护族", text: "你燃尽了所有的蛊与真元。", ending: "martyr" },
        { label: "隐退山林", text: "你连夜离开了。从此世上少了一个蛊师，多了一个山野村夫。", ending: "retire" },
        { label: "袖手旁观", text: "你关上了洞府的门。外面的喊杀声持续了三天。", fx: { align: -12, res: 8, mind: -2 } }
      ] },

    { id: "c_betray", title: "盟友的刀", realms: [2, 6], weight: 7,
      text: "你发现一起出生入死的盟友，私下和你的仇家见了面。",
      options: [
        { label: "先下手", text: "你先动了手。死人不会背叛。",
          risk: { check: { atk: 1 }, diff: 36, okText: "他死的时候还在喊冤。也许是真的冤，谁知道呢。", okFx: { res: 6, align: -8 },
                  failText: "他早有防备，你们两败俱伤。", fx: { atk: -4 }, deathRate: 0.15, deathText: "他的刀比你快。" } },
        { label: "当面问他", text: "你当面问他。他愣了一下，然后笑了。原来是一场误会。", fx: { mind: 4, align: 5, luck: 2 }, flags: ["friend"] },
        { label: "悄悄离开", text: "你不辞而别。有些事，不知道答案比较好。", fx: { mind: 2 } }
      ] },

    { id: "c_heaven", title: "天庭来使", realms: [6, 8], weight: 8,
      text: "天庭派人来，邀你入庭，共护天地正统。",
      options: [
        { label: "入天庭", text: "你成了天庭的一员。资源不缺了，自由也没了。", fx: { align: 25, res: 10, luck: -2 }, flags: ["tianting"] },
        { label: "婉拒", text: "你客客气气地把人送走了。", fx: { mind: 2 } },
        { label: "斩来使", text: "你斩了来使，从此与天庭不死不休。", fx: { align: -25, atk: 6 }, flags: ["antiheaven"] }
      ] },

    { id: "c_fate", title: "逆天改命", realms: [6, 8], weight: 6,
      text: "你推算出，自己的命数到八转就到头了。除非……",
      options: [
        { label: "逆天", text: "你决定和这天地赌一把。",
          risk: { check: { luck: 0.8, mind: 0.6 }, diff: 52, okText: "命数的线断了一根。你感觉前面的路宽了。", okFx: { luck: 10, zz: 3 },
                  failText: "反噬来得又快又狠。", fx: { luck: -5, atk: -5 }, deathRate: 0.25, deathText: "天地不容。" } },
        { label: "顺天", text: "你接受了自己的命数，修行反而平稳下来。", fx: { mind: 5 } }
      ] },

    /* ---- 特殊节点：special 的选择不占上面三个名额，满足条件时每转按 specialChance 几率插入 ---- */
    // 白凝冰式路线：十绝体以阴阳转生蛊续命
    // TODO: 原著中阴阳转生蛊的来历、用法（需阴阳二蛊配合、转生后性别互换等）请校对
    { id: "c_yinyang", title: "阴阳转生", realms: [2, 4], special: true, specialChance: 0.55,
      when: { flag: "tenjue", notFlag: "yinyang" },
      text: "有人给你送来一只阴阳转生蛊。据说服下它，十绝体的死劫可解——代价是转生之后，阴阳颠倒，男变女，女变男，从此换一副身躯活下去。",
      options: [
        { label: "服下", text: "你一口吞下了它。",
          risk: { check: { mind: 0.6, luck: 0.8 }, diff: 20,
                  okText: "醒来时，镜中人已换了模样。空窍里肆虐的真元第一次安静下来——你活下来了。",
                  okFx: { mind: 4, life: 30, align: -5 }, okFlags: ["yinyang"], flipGender: true,
                  failText: "阴阳二气在体内相冲，你吐出一口黑血，转生没成。", fx: { life: -10 },
                  deathRate: 0.3, ending: "tenjue", deathText: "阴阳相冲，空窍崩裂。" } },
        { label: "不服", text: "你把蛊还了回去。生也好死也好，你只想做自己。", fx: { mind: 4, align: 5 } }
      ] }
  ],

  /* ---------------------------------------------------------------
   * 七、结局
   *   match: 结局判定规则，从上到下取第一个匹配的。
   *     cause:  "death" 陨落 / "old" 寿终（含冲关屡败止步）/ "btdeath" 冲关身死
   *             "nine" 成尊 / "choice" 选择触发（由选项的 ending 指定）
   *     realms: [最低, 最高]   when: 同事件的 when
   *   事件或选项直接指定了 ending 的，优先用指定的。
   *   hidden: 隐藏结局（图鉴里未达成时只显示 hint）
   *   seal:   命格卡印章上的字（2~4 字）
   *   rank:   评价等级
   *   comments: 结局评语，随机取一条
   * ------------------------------------------------------------- */
  endings: [
    /* ---- 隐藏结局（九转）：按顺序判定 ---- */
    { id: "tianwai", name: "天外之魔 · 破宿命", hidden: true, seal: "天外", rank: "无上",
      hint: "不属于此方天地的人，走到了尽头。",
      match: { cause: "nine", when: { fate: ["tianwai"] } },
      text: "你是天外之魔，宿命管不到你。当你踏入九转的那一刻，宿命的丝线在你面前寸寸断裂。这方天地从此多了一个它算不到的变数。",
      comments: ["天地算尽众生，唯独没算到你。", "宿命说，这一局它认输。", "你来自天外，也终将超脱天外。"] },
    { id: "tenjuezun", name: "十绝成尊", hidden: true, seal: "十绝", rank: "无上",
      hint: "天地所妒的体质，熬过了所有的妒忌。",
      match: { cause: "nine", when: { aptitude: ["tenjue"] } },
      text: "十绝体本该夭折在少年时。你熬过了每一次真元暴动，熬过了升仙，熬过了天劫，最后站在了九转的顶点。天地妒你，你便踩着天地走上去。",
      comments: ["天妒英才，可惜天没能如愿。", "十绝体成尊，古来几人？", "当年给你批命“活不过二十”的那位，坟头草已经三丈高了。"] },
    { id: "nine_mo", name: "九转魔尊", hidden: true, seal: "魔尊", rank: "无上",
      hint: "一将功成万骨枯。",
      match: { cause: "nine", when: { alignMax: -1 } },
      text: "你踏着无数尸骨走上了九转。天地间多了一位魔尊。你不在乎世人怎么评价你，因为世人的评价，从此由你来定。",
      comments: ["正道骂了你一辈子，然后正道没了。", "魔尊不讲道理。魔尊就是道理。", "世人都说你是魔。你笑了笑，说：那又如何。"] },
    { id: "nine_xian", name: "九转仙尊", hidden: true, seal: "仙尊", rank: "无上",
      hint: "历尽劫波，守住本心。",
      match: { cause: "nine" },
      text: "你没有踩着别人的尸骨上来，至少没踩太多。九转仙尊，万古一人。从此天下人提起你的名号，都要先整一整衣冠。",
      comments: ["守得住本心，也打得过所有人。", "仙尊之名，实至名归。", "这一路你也犹豫过、也动摇过。但你最终站在了这里。"] },

    { id: "yinyang", name: "阴阳转生 · 冰魄长存", hidden: true, seal: "冰魄", rank: "上上",
      hint: "天妒之身，换一副皮囊活下去。",
      match: { cause: ["death", "btdeath", "old"], realms: [6, 8], when: { flag: "yinyang" } },
      text: "你本该死在少年时。一只阴阳转生蛊让你换了一副身躯，十绝之力从此为你所用。你成了蛊仙，走得比所有当年等着看你夭折的人都远。最后你还是走了——可那是在你自己选的时候。",
      comments: ["天要你死，你偏换个活法。", "男也好女也好，活下来的才算数。", "冰魄长存。那些说你活不过二十的人，没有一个活过了你。"] },

    /* ---- 特殊死因（事件/选项指定）---- */
    { id: "tenjue", name: "十绝体 · 天妒英才", seal: "天妒", rank: "下下",
      // 没有 match：只能由“十绝之劫”事件直接指定触发
      text: "你是万中无一的十绝体，修行一日千里。可真元终究撑破了空窍。天地所妒，从来不肯放过任何一个。",
      comments: ["抽到十绝体的时候你笑得有多开心，现在就有多安静。", "天赋是礼物，也是账单。", "天妒英才。天也确实挺小气的。"] },
    { id: "refined", name: "被炼成蛊", seal: "人蛊", rank: "下下",
      text: "你被人投进了蛊炉。几十天后，世上多了一只品相不错的蛊，少了一个叫{name}的人。",
      comments: ["你终于成了一只有用的蛊。", "从蛊师到蛊，你只走了一步。", "至少，你的空窍没有浪费。"] },
    { id: "possessed", name: "夺舍 · 魂飞魄散", seal: "夺舍", rank: "下",
      text: "魂魄之争，没有第二次机会。从此以后，世上有人用着你的脸活着，或者一具身体里同时死去了两个人。",
      comments: ["魂魄这东西，丢了就找不回来了。", "一具身体，两个主人，零个赢家。", "你的身体还在，你不在了。"] },
    { id: "madness", name: "走火入魔", seal: "心魔", rank: "下",
      text: "念头一乱，便再也收不回来。最后有人在{place}看见过你，披头散发，对着空气说话。",
      comments: ["心魔最难斩，因为它长着你的脸。", "疯了，但疯得很有个性。", "你赢过了所有的敌人，输给了自己。"] },
    { id: "backlash", name: "炼蛊反噬", seal: "反噬", rank: "下",
      text: "蛊方没有错，材料也没有错。错的是那一刻你的手抖了一下。",
      comments: ["炼蛊有风险，开炉需谨慎。", "那只蛊没炼成，你倒是炼成了一捧灰。", "蛊师死于蛊，也算死得其所。"] },
    { id: "beast", name: "葬身兽口", seal: "兽口", rank: "下下",
      text: "你没有死在仇人手里，也没有死在劫难里。你死在了一头畜生的肚子里。",
      comments: ["食物链上，你比你想的要低一些。", "那头兽后来活得很好，谢谢关心。", "江湖险恶，山林更险恶。"] },
    { id: "heavenhunt", name: "天庭围剿", seal: "伏诛", rank: "中",
      text: "天庭不容魔头。你在福地里坚持了三天三夜，最后连同福地一起被抹去。",
      comments: ["能让天庭亲自出手，也算一种认可。", "魔道走到尽头，就是天庭的刀。", "你一辈子没怕过谁。天庭来的时候，你也没怕。"] },
    { id: "tribulation", name: "渡劫身死", seal: "劫灰", rank: "中",
      match: { cause: "btdeath", realms: [6, 7] },
      text: "蛊仙的路，每一步都要过劫。你过了很多劫，只是没能过最后那一个。",
      comments: ["劫难不讲道理，也不讲情面。", "成了仙也会死，只是死得声势浩大一点。", "天劫落下来的时候，方圆千里都看见了。挺体面的。"] },
    { id: "martyr", name: "舍身成仁", seal: "成仁", rank: "上",
      text: "你燃尽了一身修为，挡住了敌人。后来人们为你立了一座祠，每年都有人来上香。",
      comments: ["这是你自己选的。值不值，只有你知道。", "你本可以走的。你没有。", "人死如灯灭。你这盏灯，烧得很亮。"] },
    { id: "retire", name: "急流勇退", seal: "归隐", rank: "中上",
      text: "你放下了一切，回到山野之间。从此种田、钓鱼、晒太阳，活到了很老很老。",
      comments: ["蛊师的世界里，能善终的人不多。你是一个。", "不争了。也挺好。", "有人说你懦弱。说这话的人，大多死在了你前面。"] },
    { id: "ascend_fail", name: "升仙失败", seal: "仙路断", rank: "中下",
      match: { cause: "btdeath", realms: [5, 5] },
      text: "五转升六转，凡人成蛊仙，九死一生。你是那个“九死”。",
      comments: ["离成仙只差一步。可这一步，是天堑。", "升仙这件事，失败了是没有安慰奖的。", "你看见了仙界的光，然后就什么都看不见了。"] },
    { id: "r8_fail", name: "八转陨落 · 功亏一篑", seal: "一篑", rank: "上",
      match: { cause: ["death", "btdeath"], realms: [8, 8] },
      text: "八转大能，一方霸主。你离九转只差一步，也正是这一步，要了你的命。",
      comments: ["功亏一篑。这四个字，你用了上千年来写。", "八转已经是传说了。可惜，你想当的是神话。", "差一点。就差一点。"] },

    /* ---- 按境界：陨落 ---- */
    { id: "r1_die", name: "一转夭折", seal: "夭折", rank: "下下",
      match: { cause: ["death", "btdeath"], realms: [1, 1] },
      text: "你刚开窍没多久，连第一只蛊都还没喂熟，就死了。这个世界对新人一向不太友好。",
      comments: ["开局即结局。", "你的蛊师生涯，比一只蛊的寿命还短。", "建议下次投胎看看黄历。"] },
    { id: "r2_die", name: "二转陨落", seal: "陨落", rank: "下",
      match: { cause: ["death", "btdeath"], realms: [2, 2] },
      text: "二转蛊师，在这世上多如牛毛，死一个也没人在意。你就是那个没人在意的。",
      comments: ["刚觉得自己有点本事，就死了。", "二转，江湖上的耗材。", "你死的时候，有人在旁边嗑瓜子。"] },
    { id: "r3_die", name: "三转横死", seal: "横死", rank: "下",
      match: { cause: ["death", "btdeath"], realms: [3, 3] },
      text: "三转，在小家族里已经能当个长老了。可惜你没活到当长老的那天。",
      comments: ["三转，不上不下，死得也不上不下。", "你差一点就要被人叫“大人”了。", "江湖路远，你只走了三分之一。"] },
    { id: "r4_die", name: "四转身陨", seal: "身陨", rank: "中下",
      match: { cause: ["death", "btdeath"], realms: [4, 4] },
      text: "四转蛊师，一方豪强。你死的消息传开，有人松了口气，有人连夜搬了家。",
      comments: ["四转了，也会死，而且死得一点不比别人体面。", "你的仇人们开了个庆功宴。", "四转，凡人眼中的神仙，蛊仙眼中的蝼蚁。"] },
    { id: "r5_die", name: "五转折戟", seal: "折戟", rank: "中",
      match: { cause: ["death", "btdeath"], realms: [5, 5] },
      text: "五转巅峰，凡间顶点。你本可以去叩一叩仙门的，却在门前倒下。",
      comments: ["凡人能走到的尽头，你走到了。然后死了。", "五转，在凡间已经是传说了。", "可惜。"] },
    { id: "xian_die", name: "蛊仙陨落", seal: "仙陨", rank: "中上",
      match: { cause: ["death", "btdeath"], realms: [6, 7] },
      text: "你成了蛊仙，逍遥了很多年。可蛊仙之间的厮杀，比凡人残酷百倍。你的仙窍最终成了别人的战利品。",
      comments: ["成仙之后才发现，仙也是会被吃的。", "凡人仰望你，蛊仙盯着你。", "你死后，仙窍被人拿去当了资粮。挺环保的。"] },

    /* ---- 按境界：寿终/止步 ---- */
    { id: "r1_old", name: "凡蛊终老", seal: "终老", rank: "下",
      match: { cause: "old", realms: [1, 1] },
      text: "你一辈子都是一转。后来你在集市上替人照料蛊虫，老了还天天有人来请教。说实话，这也不算坏。",
      comments: ["一转到老，平安是福。", "你是全族唯一一个寿终正寝的一转蛊师。也是唯一一个一转到老的。", "资质这东西，强求不来。"] },
    { id: "r2_old", name: "二转寿终", seal: "寿终", rank: "下",
      match: { cause: "old", realms: [2, 2] },
      text: "二转，到头了。你在一个小山寨里当了一辈子护卫，死的时候，寨子里的孩子们给你磕了头。",
      comments: ["平平淡淡才是真。", "你没成为大人物，但你活得比很多大人物都久。", "二转的天花板，你摸到了。"] },
    { id: "r3_old", name: "三转寿终", seal: "寿终", rank: "中下",
      match: { cause: "old", realms: [3, 3] },
      text: "三转已能独当一面。后来你把这些年走过的险路画成一张图，留给要出远门的年轻人。",
      comments: ["三转寿终，已经胜过九成的人了。", "下辈子的事，下辈子再说。", "你最大的成就是活着。在这个世界，这很难。"] },
    { id: "r4_old", name: "四转寿终", seal: "寿终", rank: "中",
      match: { cause: "old", realms: [4, 4] },
      text: "四转，一方豪强。你坐镇一方，看着后辈们一个个起来，又一个个倒下。最后你也倒下了，安详地。",
      comments: ["寿终正寝的四转，比战死的五转值钱。", "你没成仙，但你的名字在族谱上占了一整页。", "安享晚年，难得。"] },
    { id: "r5_old", name: "五转望仙", seal: "望仙", rank: "中",
      match: { cause: "old", realms: [5, 5] },
      text: "修到五转，仙门近得仿佛触手可及。你在门前走完最后一段路，终究未能跨过去。",
      comments: ["有些门，叩了也未必开。", "站到人间最高处，也能看见好风景。", "凡人的巅峰。可惜，只是凡人。"] },
    { id: "r6_old", name: "六转寿尽", seal: "仙寿尽", rank: "上",
      match: { cause: "old", realms: [6, 6] },
      text: "你成了蛊仙，经营福地数百年。最后寿元耗尽，福地化作了一片无主之地。",
      comments: ["蛊仙寿终，已是凡人想都不敢想的结局。", "你的福地后来养活了好几个家族。", "六转，你在仙的世界里，安静地走完了一生。"] },
    { id: "r7_old", name: "七转寿终", seal: "仙寿尽", rank: "上",
      match: { cause: "old", realms: [7, 7] },
      text: "七转蛊仙，一方仙道巨擘。你活了很久，久到认识你的人都死光了。",
      comments: ["七转，已经站在很多人仰望的位置了。", "你最大的敌人，最后是时间。", "千年一梦。"] },
    { id: "r8_old", name: "八转寿尽 · 独霸一方", seal: "霸主", rank: "上上",
      match: { cause: "old", realms: [8, 8] },
      text: "八转大能，天下屈指可数。你守住一方天地，终究没能迈出最后一步，寿尽坐化。",
      comments: ["八转寿终，已是凡人心中的神。", "你没有成尊，但尊者也不敢小看你。", "千年霸业，一朝坐化。"] }
  ],

  /* ---------------------------------------------------------------
   * 八、旁白：按情境随机抽一句
   *   毒舌、调侃、感慨混着放，想加就往数组里加
   * ------------------------------------------------------------- */
  narration: {
    // 开局点评
    start_tenjue: [
      "十绝体。恭喜，也节哀。",
      "天地所妒的体质。好消息是你很强，坏消息是你很可能活不长。",
      "万中无一的天才，通常也万中无一地短命。",
      "开局就是满资质。老天给了你一手好牌，然后在旁边磨刀。"
    ],
    start_jia: [
      "甲等资质。族长今晚会睡得很香。",
      "好资质。接下来就看你能不能活到用得上它的时候。",
      "天才的起点。别骄傲，坟头里躺着的天才也不少。"
    ],
    start_ding: [
      "丁等。嗯……重在参与。",
      "丁等资质，在家族里的待遇大概和蛊粮差不多。",
      "资质差不要紧，要紧的是命硬。你命硬吗？",
      "丁等。不过，听说有个丙等资质的人后来很了不得。" // TODO: 方源原著为丙等资质，此处为彩蛋
    ],
    start_mid: [
      "平平无奇的开局。平平无奇的人，有时候活得最久。",
      "不好不坏。这世上大多数人都是这样开始的。",
      "中规中矩。剩下的，交给运气吧。",
      "开局一般。不过蛊师这行，开局从来不是最重要的。"
    ],
    start_demon: [
      "魔道出身。规矩是给活不长的人定的。",
      "魔道中人。往后的路，会很热闹。",
      "没人教你做好人，也没人拦你做恶人。",
      "开窍那天，正道的名册上就有人提前把你圈了起来。"
    ],
    start_rare_gu: [
      "这只本命蛊……你确定没抽错？",
      "本命蛊稀罕得离谱。全天下都会想要它，包括你的仇人。",
      "这只蛊太扎眼。藏好它，比养好它更要紧。",
      "旁人的本命蛊吃蛊粮，你的这只，吃的是麻烦。"
    ],
    start_sub: [],  // 体质与流派相合时的旁白写在 subBonus.text 里
    start_soul: [
      "残魂未散。上辈子的不甘心，这辈子化成了一点运气。",
      "你隐约记得，自己好像死过很多次。",
      "前世的残魂缠在你身上。它说：这次争气点。"
    ],

    // 事件结果
    ok: [
      "稳稳当当。你最近是不是偷偷拜了什么？",
      "成了。就当是老天欠你的。",
      "赢了。不过这世上的账，迟早要还。",
      "不错。你离活过这一转又近了一步。",
      "干净利落，像个老江湖。",
      "你笑了一下。很快又收住了——在这世道，笑得太早会死。",
      "过了。坟头草又往后推了几年。",
      "好事。但别声张。",
      "运气不错。不过运气这东西，是会用完的。",
      "还行，没死。",
      "过关了。别得意，后面的更难。",
      "这一手干得漂亮，可惜没人看见。",
      "你又活过了一天。在蛊师的世界里，这就是成就。",
      "稳。",
      "老天今天心情好。",
      "做得不错。你的仇人们暂时可以失望一下了。"
    ],
    great: [
      "这运气，换个人能吹三辈子。",
      "赚到了。你连夜换了个山洞住，以防有人眼红。",
      "大成！今晚可以多吃一碗饭。",
      "连旁白都想抢你的。",
      "大赚一笔！你笑出了声，然后赶紧捂住了嘴。",
      "这种好事都能撞上，你是不是偷偷换了命格？",
      "漂亮！连旁白都忍不住想夸你。",
      "天降横财。记得低调，被人盯上可就不好了。",
      "这一波，赚翻了。"
    ],
    fail: [
      "输了。好在输的只是东西，不是命。",
      "栽了个跟头。爬起来，拍拍土。",
      "不太顺。这世上顺的人，大多活不长……大概吧。",
      "亏了。你默默记下这笔账。",
      "这一回，天不站你这边。",
      "伤得不轻。至少还能喘气。",
      "失败乃成功之母。可惜这位母亲儿女太多，轮不到你。",
      "失败了。好在命还在。",
      "倒霉。不过倒霉的人一般比较长寿，因为他们学会了小心。",
      "这次栽了。记住这个感觉。",
      "又是一次失败。蛊师的一生，大概就是由无数次失败组成的。",
      "吃亏是福。你最近福气挺多的。",
      "没关系，下次……如果还有下次的话。",
      "唉。"
    ],
    neardeath: [
      "你在鬼门关前转了一圈，守门的没让进。",
      "差一口气。你把那口气攥得死死的。",
      "命悬一线。线没断。",
      "这回真的差点没了。你后背的冷汗半天没干。",
      "你离死只差一口气。好在那口气还在。",
      "阎王爷看了你一眼，说：下次吧。",
      "差点就交代在这里了。",
      "命硬，是蛊师最重要的天赋。"
    ],
    // 突破
    bt_ok: [
      "空窍一震，真元如潮。",
      "瓶颈应声而破。原来也不过如此。",
      "又进一步。回头看，同辈已经少了一半。",
      "境界上来了，脾气也跟着上来了。",
      "破境了。空窍里的真元换了颜色，你的眼神也是。",
      "又上一层楼。楼上的风景好，楼上的风也大。",
      "突破成功。你的仇人们开始重新评估你了。",
      "一转之差，天壤之别。",
      "境界松动，水到渠成。"
    ],
    bt_fail: [
      "又没成。闭关的洞府里，墙上的刻痕又多了一道。",
      "真元冲到一半，泄了。你骂了一句粗话。",
      "这道坎，比你想的高。",
      "冲关失败。不急，再来。……真的不急吗？你的寿元在看着你。",
      "差一点。修行就是这样，总是差一点。",
      "瓶颈卡住了。你开始怀疑人生。",
      "失败了。闭关的这些年，外面的世界变了很多。"
    ],
    ascend: [
      "从此你看凡人，像看蝼蚁。蛊仙看你，也一样。",
      "凡人的终点，蛊仙的起点。",
      "升仙成功。从此你不再是凡人了。",
      "九死一生，你是那个“一生”。",
      "仙窍已开。凡尘种种，从此都是过眼云烟……大概吧。",
      "你成仙了。回头看，来路上全是坟。",
      "凡人的账算清了，仙人的账才刚开头。"
    ],
    eight: [
      "天下大势，你已经能插一手了。",
      "八转了。你开始认真考虑那个只有十个人做到过的念头。",
      "八转。天下能和你平起平坐的人，一只手数得过来。",
      "八转大能。再往前一步，就是神话了。",
      "你站得很高了。高处不胜寒，高处也不胜危险。",
      "再往上，就没有路了，只有传说。"
    ],
    // 选择后
    choice_demon: [
      "手上沾的血，洗不掉的。不过也没人让你洗。",
      "这一刀下去，你和从前的自己告别了。",
      "魔道就是这样：每一步都很划算，加起来就回不去了。",
      "这一步迈出去，就回不了头了。",
      "魔道的路，越走越宽。也越走越窄。",
      "心狠一点，路就好走一点。代价，以后再说。",
      "你变了。不过在这个世界，不变的人都死了。"
    ],
    choice_good: [
      "做好人很亏。可你今晚能睡得着。",
      "你放走的那个人，也许会记得你。也许不会。",
      "有些人一辈子只做一件好事。你这件算一件。",
      "这个世界不太奖励好人。但你还是这么做了。",
      "善有善报？在这里不一定。但你心里舒坦。",
      "你守住了一点东西。那东西叫什么，你自己知道。",
      "难得。"
    ],
    choice_neutral: [
      "不偏不倚。也不痛不痒。",
      "先这样吧。",
      "你做了选择。至于对不对，以后才知道。",
      "不好不坏。人生大部分选择都是这样的。",
      "稳妥。也许太稳妥了。"
    ],
    revive: [
      "光阴回卷，像什么都没发生过。但你记得。",
      "春秋蝉振翅。光阴倒流，你又回来了。",
      "死过一次的人，眼神会不一样。",
      "宙道仙蛊的威能。只有一次，你已经用掉了。",
      "再来一遍。这回，你知道哪块石头会绊脚。"
    ],
    yinyang: [
      "换了一副身躯，命却是自己的。",
      "天地所妒？那就换个天地认不出的样子。",
      "从此以后，照镜子大概需要一点适应。",
      "十绝之劫翻遍了天地，也没认出你。"
    ],
    // 寿元将尽
    oldage_near: [
      "寿元所剩不多了。你开始算日子。",
      "镜子里的人，头发全白了。",
      "你开始把东西一件件分给别人。",
      "寿蛊的价钱，你如今一听就懂了。"
    ]
  },

  /* ---------------------------------------------------------------
   * 九、成就
   *   test(run, save) 返回 true 即达成。run 是刚结束的这一局，save 是存档
   *   run 常用字段：run.picks[key].id、run.realm、run.ending、run.cicadasLeft、
   *               run.revived、run.choices（做过的选择数组）、run.align、run.flags（本局标记）
   * ------------------------------------------------------------- */
  achievements: [
    { id: "a_first", name: "初入蛊途", desc: "完成第一局人生。", test: function (run, save) { return true; } },
    { id: "a_ten", name: "十世轮回", desc: "累计完成 10 局人生。", test: function (run, save) { return save.totalRuns >= 10; } },
    { id: "a_hundred", name: "百世轮回", desc: "累计完成 100 局人生。", test: function (run, save) { return save.totalRuns >= 100; } },
    { id: "a_nocicada", name: "春秋尽", desc: "在一局中用光全部春秋蝉。", test: function (run) { return run.cicadasLeft === 0; } },
    { id: "a_keepcicada", name: "随遇而安", desc: "一只春秋蝉都不用，也走到了五转。", test: function (run) { return run.cicadasLeft === run.cicadasMax && run.realm >= 5; } },
    { id: "a_tenjue", name: "天之所妒", desc: "抽到十绝体。", test: function (run) { return run.picks.aptitude.id === "tenjue"; } },
    { id: "a_onedie", name: "出师未捷", desc: "在一转就陨落。", test: function (run) { return run.realm === 1 && (run.cause === "death" || run.cause === "btdeath"); } },
    { id: "a_ascend", name: "凡尘尽", desc: "成为六转蛊仙。", test: function (run) { return run.realm >= 6; } },
    { id: "a_eight", name: "一方霸主", desc: "成为八转大能。", test: function (run) { return run.realm >= 8; } },
    { id: "a_nine", name: "九转成尊", desc: "达成任意一种九转结局。", test: function (run) { return run.realm >= 9; } },
    { id: "a_revive", name: "光阴倒流", desc: "以春秋蝉为本命蛊并重生一次。", test: function (run) { return run.revived; } },
    { id: "a_saint", name: "大善人", desc: "正魔倾向达到 +50。", test: function (run) { return run.align >= 50; } },
    { id: "a_devil", name: "大魔头", desc: "正魔倾向跌到 -60。", test: function (run) { return run.align <= -60; } },
    { id: "a_souls", name: "残魂累累", desc: "残魂积累到上限。", test: function (run, save) { return save.souls >= GZ_DATA.balance.soul.maxSouls; } },
    { id: "a_yinyang", name: "阴阳转生", desc: "以阴阳转生蛊熬过十绝体死劫。", test: function (run) { return !!run.flags.yinyang; } },
    { id: "a_mascot", name: "橙色小蛊", desc: "遇见那只一格一格的橙色小蛊。", test: function (run) { return !!run.flags.mascot; } },
    { id: "a_half", name: "半部图鉴", desc: "解锁一半的结局。", test: function (run, save) { return Object.keys(save.codex).length >= Math.ceil(GZ_DATA.endings.length / 2); } }
  ]
};
