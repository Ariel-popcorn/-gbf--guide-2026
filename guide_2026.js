/* ===== 2026 碧蓝幻想新手进阶提升指引 & 攻略站覆盖审计数据（v2：含全套游戏内实拍图标与可视化图示） =====
 * 资料严格基于 2026 年更新的权威内容：
 * - NGA 碧蓝幻想板块 (bbs.nga.cn/thread.php?fid=560) 2026 精华帖与配套金山文档
 * - gbf.wiki 2026 现行系统文档（谢洛学院、M3方阵、起源职业、圣遗物、高难副本）
 * - B站 / YouTube 2026 年更新的新手入坑与武器盘视频攻略
 */
window.GUIDE_2026 = {
  updated: '2026-12-26',
  intro: '专治「不知道怎么提升自己 / 系统太多不会用 / 不会配队 / 不会打 Boss」。所有路线、可视化图示与资源链接均基于 2026 年最新环境整理（方阵 3.0、起源职业、圣遗物、18 人禁祸、沙盒月替任务、显现·破坏之化身等）。',

  /* 一、30 秒自测定位 + 四大成长阶段路线（源自 NGA 2026 保姆级指南 DLC tid=46939195，2026-09-02 更新） */
  stages: [
    {
      id: 'entry',
      badge: '阶段 1 · 入门',
      rank: 'Rank 1 ～ 150',
      icon: 'assets/icons/raid-shiva.png',
      title: '打牢地基：白嫖特别训练与基础系统',
      who: '刚入坑、回坑看不懂界面、或者连六属基础盘子还没凑齐的玩家。',
      showcaseTitle: '本阶段核心目标物（游戏内图标）',
      showcase: [
        { img: 'assets/weapons_framed/1040106700.jpg', name: '巴哈终章之匕', sub: '空之蓝白嫖', kind: 'weapon' },
        { img: 'assets/weapons_framed/1040011900.jpg', name: '终极剑 (U剑)', sub: '000 活动拿', kind: 'weapon' },
        { img: 'assets/charsmall/3040039000.jpg', name: '十姐 (艾瑟尔)', sub: '免费十天推荐', kind: 'char' },
        { img: 'assets/charsmall/3040037000.jpg', name: '八爷 (奥克托)', sub: '免费十天备选', kind: 'char' },
        { img: 'assets/charsmall/3040168000.jpg', name: '月亮妈 (贤者)', sub: '免费贤者首选', kind: 'char' },
        { img: 'assets/jobs/Icon_job_450301.png', name: '遗物破坏者', sub: 'STAY MOON 解锁', kind: 'job' }
      ],
      focusNow: [
        '第一时间加一个至少开齐常规 Buff（掉宝/奥义/绿药/Rank）的骑空团，不要纯单机硬肝',
        '推主线到第 8 章解锁「谢洛科特的特别训练」，六属全部推到 7～8 阶段（别跳任何属性！）',
        '把 6 个必打 Side Story 清掉，拿齐免费巴武、U武、免费十天众、免费贤者和玛吉召（千万别拆玛吉！）',
        '把主角 C1～C3 与 EX1 职业全练满，前排主力角色升到满级、点满 LB 并开觉醒 Lv5'
      ],
      jumpQuery: 'Ω',
      jumpLabel: '去查 M1/M2 入门副本配队',
      checklist: [
        { id: 's1_crew', text: '加入骑空团（哪怕是萌新躺平团，先拿到 30% 开局奥义 / 2 瓶绿药 / 掉宝 Buff）', tag: '必做' },
        { id: 's1_story8', text: '通关主线第 8 章，解锁「谢洛科特的特别训练（Sierokarte\'s Knickknack Academy）」', tag: '必做' },
        { id: 's1_train6', text: '六属全部推进特别训练至 Stage 7+（白嫖 6 套 2.0 盘、方阵召、10 塔罗、苍空之楔、蓝钢、天星器、六龙武、U武、贤者大礼包）', tag: '核心' },
        { id: 's1_side_sky', text: '清 Side Story《为何天空如此湛蓝（空之蓝）》→ 拿 2 阶段巴哈姆特武器（推荐短剑或剑）', tag: '白嫖' },
        { id: 's1_side_000', text: '清 Side Story《000》→ 拿 1 阶段 U 武（奥米茄武器，推荐杖或剑）', tag: '白嫖' },
        { id: 's1_side_eternal', text: '清 Side Story《虚空、心身》→ 换免费十天众（新手推荐 10 姐/艾瑟尔掉宝 或 8 爷/奥克托奥义）', tag: '白嫖' },
        { id: 's1_side_evoker', text: '清 Side Story《…and you》→ 拿免费贤者套装（首选水贤者月亮妈 Haaselia）', tag: '白嫖' },
        { id: 's1_side_maggie', text: '打完魔导士相关 Side Story 后锁好「玛吉（Maggie）」召唤石，切记不要拆解！', tag: '防踩坑' },
        { id: 's1_side_rb', text: '清 Side Story《STAY MOON》→ 获取遗物破坏者（Relic Buster）解锁与职武', tag: '职业' },
        { id: 's1_c13', text: '解锁并练满 C1～C3 与 EX1 职业，主力前排满级 + LB 点满 + 觉醒 Lv5', tag: '养成' }
      ]
    },
    {
      id: 'mid',
      badge: '阶段 2 · 进阶',
      rank: 'Rank 150 ～ 200',
      icon: 'assets/icons/raid-colossus-ira-omega.png',
      title: '核心发力期：方阵 3.0 成型 + C5/起源职业起步',
      who: '能打日常本但伤害刮痧、不知道怎么过渡到现代武器盘、不知道每天该刷什么的玩家。',
      showcaseTitle: '本阶段核心目标物（游戏内图标）',
      showcase: [
        { img: 'assets/weapons_framed/1040317400.jpg', name: 'M3 星醒武器 ×3', sub: '3-2-2 核心', kind: 'weapon' },
        { img: 'assets/summons/2040034000.jpg', name: '方阵主召 Lv220', sub: '六属限界超越', kind: 'summon' },
        { img: 'assets/weapons_framed/1040017100.jpg', name: '方阵终末 Lv200', sub: '六属必做', kind: 'weapon' },
        { img: 'assets/weapons_framed/1040815000.jpg', name: '世界 HL 琴', sub: '全满破插件', kind: 'weapon' },
        { img: 'assets/jobs/Icon_job_170401.png', name: 'C5 夜魔杀手', sub: '2026 强推职业', kind: 'job' },
        { img: 'assets/jobs/Icon_job_100501.png', name: '起源斗士', sub: '首个起源职业', kind: 'job' }
      ],
      focusNow: [
        '六属全部收尾「特别训练」，同时开启 3 个核心 Pro 扫荡（M2 Pro、星本 Pro、六龙单人 Pro）解放双手',
        '以「3-2-2」为目标刷齐六属方阵 3.0 武器盘（3 把 4★ 星醒 + 另两把 3★ 各 2 把），并把方阵主召超限到 Lv220',
        '做齐 6 把方阵终末 Lv200、核心 U 武 5★ Lv150（先剑/杖）、世界琴全满破与首把极星器',
        '解锁常用 C4/C5（如夜魔 Boogeyman、魔导潜士、维京、圣骑）并开出你的第一个起源职业（Origin Class）',
        '给主力前排配齐「觉醒 Lv10 + 戒指 + 耳饰 + 圣遗物（Artifact）」，并开始做十天总与首名终突贤者（开 4 技）'
      ],
      jumpQuery: 'M3',
      jumpLabel: '去查 M3 方阵 3.0 配队',
      checklist: [
        { id: 's2_train_done', text: '六属彻底完成「谢洛科特特别训练」（未来官方活动/解锁常绑定全完成）', tag: '必做' },
        { id: 's2_pro', text: '开启并坚持每日扫荡：M2 Pro / 星本（Angel Halo）Pro / 六龙单人 Pro', tag: '日课' },
        { id: 's2_m3', text: '刷齐六属方阵 3.0 武器盘（标配 3-2-2：4★星醒×3 + 另两把3★各×2）', tag: '武器盘' },
        { id: 's2_magna220', text: '将六属方阵主召限界超越至 Lv220（大幅提升盘子乘区与血量）', tag: '召唤石' },
        { id: 's2_opus200', text: '六属方阵终末武器全部达到 Lv200（2 技选平A/技伤上限，3 技选浑身/虚诈，勿与 U 武 2 技冲突）', tag: '武器盘' },
        { id: 's2_ultima', text: '核心 U 武（奥米茄武器）5★ Lv150（优先剑、杖，3 技装天司插件）', tag: '武器盘' },
        { id: 's2_world_cel', text: '世界 HL 琴全满破 + 古战场做齐第一把 4★ Lv100 极星器', tag: '武器盘' },
        { id: 's2_char_full', text: '主力前排角色配齐：觉醒 Lv10 + 戒指 + 六龙耳饰 + 圣遗物（Artifact）', tag: '养成' },
        { id: 's2_ten_evoker', text: '十天众全员入队（十天总）+ 至少 1 名终突十天 + 全 10 塔罗召 SSR + 至少 1 名终突贤者开 4 技', tag: '长线' },
        { id: 's2_classes', text: '解锁常用 C4 / C5（夜魔/圣骑/维京/魔导潜士等）/ EX2，并解锁首个起源职业（Origin Class）', tag: '职业' }
      ]
    },
    {
      id: 'master',
      badge: '阶段 3 · 精通',
      rank: 'Rank 200 ～ 300',
      icon: 'assets/icons/raid-cosmos.png',
      title: '进军高难：机神盘 + 终末 230 + 真化龙武 + 禁祸补充',
      who: '方阵 3.0 已基本毕业，准备开始刷机神（Revans）、18 人禁祸、打天元与极法的玩家。',
      showcaseTitle: '本阶段核心目标物（游戏内图标）',
      showcase: [
        { img: 'assets/weapons_framed/1040916000.jpg', name: '机神武 (对称等)', sub: 'Revans 核心武', kind: 'weapon' },
        { img: 'assets/weapons_framed/1040311900.jpg', name: '真化龙武', sub: '天元解锁同盘', kind: 'weapon' },
        { img: 'assets/charsmall/3040034000.jpg', name: '150 五妹', sub: '光天元主力', kind: 'char' },
        { img: 'assets/charsmall/3040035000.jpg', name: '150 暗六', sub: '暗属泛用主力', kind: 'char' },
        { img: 'assets/jobs/Icon_job_130501.png', name: '起源巫师', sub: '2026-07 新增', kind: 'job' },
        { img: 'assets/icons/raid-odious-prosperity.png', name: '18 人禁祸', sub: '紫箱期补刷', kind: 'boss' }
      ],
      focusNow: [
        '用成型的方阵 3.0 盘子开始农 6 个机神（Revans）本，做出对应属性核心机神武（如无限剑、飞哥短、科斯莫斯/机神刀等）',
        '挑战极巴/天元/极法，把 6 把龙武全部真化（真化后才能与终末同盘！）、6 把方阵终末升到 Lv230、方阵召升到 Lv250',
        '解锁全部起源职业并练满，常用 C4/EX2 升到 ML30 + 极致职，集齐大帽子 3 只小精灵',
        '18 人禁祸定位是「方阵 3.0 的补充而非替代」：可在紫箱活动期间刷 3-2-2 与满破召（光技炼提升最大、风可替七剑、土补技伤）'
      ],
      jumpQuery: 'レヴァンス',
      jumpLabel: '去查机神（Revans）与天元/极法配队',
      checklist: [
        { id: 's3_revans', text: '完成六属机神（Revans）核心武器盘（按需农无限、迪亚斯波拉、齐格飞、希耶提、科斯莫斯、阿加斯提亚）', tag: '高难' },
        { id: 's3_draconic', text: '挑战天元六色之理，将 6 把龙武全部真化（真化后解除与终末武器的同盘限制）', tag: '高难' },
        { id: 's3_opus230', text: '6 把方阵终末升至 Lv230 + 5★ Lv150 极星器满觉醒 + 方阵主召全 Lv250', tag: '武器盘' },
        { id: 's3_ten150', text: '达成十天极（全员终突）+ 至少 1 名 150 超限十天（1505/1506/1508 按主玩属性选）+ 全 10 贤者入队', tag: '长线' },
        { id: 's3_origin_all', text: '解锁并练满全部起源职业（含战士/法师/游侠起源，通过 7★ 职业试炼刷上限素材），常用职业 ML30 + 极致职', tag: '职业' },
        { id: 's3_familiars', text: '集齐大帽子（魔导潜士）3 只核心小精灵（炼金龙 / 灾厄兽 / 魔导星）', tag: '职业' },
        { id: 's3_verboten', text: '借紫箱/日常补刷 18 人禁祸（目标 3-2-2 武器与满破召，优先光技炼、风替七剑、土技伤）', tag: '2026新本' }
      ]
    },
    {
      id: 'endgame',
      badge: '阶段 4 · 终极',
      rank: 'Rank 300 ～ 425',
      icon: 'assets/icons/raid-dark-rapture-zero.png',
      title: '版本顶点：显现·破坏之化身（极妈）与老王终盘',
      who: '已通关天元与极法，向 2026 最高难「显现·破坏之化身（Versusia）」与终极养成迈进的玩家。',
      showcaseTitle: '本阶段核心目标物（游戏内图标）',
      showcase: [
        { img: 'assets/icons/raid-dark-rapture-zero.png', name: '暗黑被提 零', sub: '终末 250 素材', kind: 'boss' },
        { img: 'assets/icons/hexadark.png', name: '天元六色之理', sub: '真化龙武本', kind: 'boss' },
        { img: 'assets/weapons_framed/1040017000.jpg', name: '绝对否定 Lv250', sub: '终末满超限', kind: 'weapon' },
        { img: 'assets/summons/2040080000.jpg', name: '宙斯 (光老王)', sub: '成型神石盘', kind: 'summon' },
        { img: 'assets/summons/2040090000.jpg', name: '哈迪斯 (暗老王)', sub: '成型神石盘', kind: 'summon' },
        { img: 'assets/weapons_framed/1040315100.jpg', name: '埃列什基伽勒', sub: '150 金月石油武', kind: 'weapon' }
      ],
      focusNow: [
        '通关 Rank 300+ 六人终极高难「显现·破坏之化身（极妈 / Versusia）」，刷齐六属 5★ 破坏之标（妈武）',
        '六属终末全 Lv250、全十天众 Lv150 超限、全十贤者终突，完成至少 1 个属性的顶配老王（Primal）盘',
        '关注 2026 中期新系统（贤者限界超越、所罗门肉鸽）按自身节奏推进，六属神灭战大事之物全满'
      ],
      jumpQuery: '暗黑被提 零',
      jumpLabel: '去查 9★ 终极高难配队',
      checklist: [
        { id: 's4_versusia', text: '通关显现·破坏之化身（极妈 / Versusia），做出六属 5★ 破坏之标（妈武）', tag: '2026终极' },
        { id: 's4_opus250', text: '六属终末武器全 Lv250，完成至少 1 套成型老王（Primal）盘', tag: '终盘' },
        { id: 's4_all_max', text: '全十天众 Lv150 超限 + 全十贤者终突，全部起源职业满级与常规职业极致职毕业', tag: '全毕业' },
        { id: 's4_exo', text: '六属神灭战（Exo Crucible）大事之物全满级', tag: '常驻加成' }
      ]
    }
  ],

  /* 二、核心系统保姆级用法手册（每张卡内置游戏内图标可视化图示！） */
  systems: [
    {
      id: 'grid_logic',
      title: '① 武器盘怎么摆？（10 格常规 + 3 格 Extra 底层逻辑）',
      badge: '最核心战力',
      summary: 'GBF 80% 的伤害差距来自武器盘，而不是单靠角色。新手最容易犯的错是「只看攻击力白值自动编成」。',
      diagramType: 'weapon_grid',
      points: [
        '<b>三大基础乘区</b>：方阵攻刃（M 乘区，吃方阵主召加成）、普通攻刃（普刃，吃老王主召加成）、EX 攻刃（独立乘区，如六道/星幽/极星/部分禁祸）。三者相乘，不能只堆单一词条。',
        '<b>为什么伤害卡在 44 万 / 60 万上不去？</b>——因为撞到「伤害上限」了！提升上限必须靠：终末武器 2 技、U 武 2/3 技（天司乘区 +25% 独立增伤）、方阵 3.0 星醒武器、机神武器、以及「与伤上升（Supple / 浑身追伤）」。',
        '<b>【绝对红线 1】U 武 2 技 ≠ 终末 2 技</b>：两把武器的第 2 技能（平A上限 / 技伤上限 / 奥义上限 / CB上限）属于同框架，<b>装一样的会完全冲突白占格！</b>常规做法是两者错开（例如终末装技伤上限，U 武装平A上限或奥义上限）。',
        '<b>【绝对红线 2】未真化龙武 ≠ 终末武器</b>：龙武在通关天元并「真化」前，<b>不能与终末放进同一个武器盘</b>；真化之后才能共存。',
        '<b>主手武器怎么选</b>：主手必须符合主角职业的得意武器，且看重「奥义特效」（比如给全队加速/追伤/回血/驱散），不要随便拿把白板武器当主手。',
        '<b>Extra 3 格（高难/沙盒 13 格盘）</b>：常规本是 10 格；沙盒、机神、天元、极法、极妈等高难会开放额外 3 格，专门用来放 U 武、巴武、世界琴、极星器、新世界塔罗武等特殊插件。'
      ]
    },
    {
      id: 'char_upgrade',
      title: '② 角色养成 5 件套（除了升级，你漏了哪些提升？）',
      badge: '容易漏掉的 30% 战力',
      summary: '同样是 100 级角色，满养成和裸练的血量、连击、伤害上限差距极大，按下面 5 项逐一检查：',
      diagramType: 'char_lb',
      points: [
        '<b>1. LB 加点（Limit Bonus）</b>：每名角色最多点 18 颗星（满级后再吃书可扩）。优先点满「个人支援技能（LB 被动）」→「伤害上限 / 暴击 / TA（三连）/ 弱体成功率 / 属性攻」，具体加点直接在本站点角色头像看 GameWith 推荐网格！',
        '<b>2. 觉醒类型（Awakening）</b>：不要全留在默认的「平衡型」！输出/周回角色切<b>「攻击觉醒」</b>（加大量基础攻与上限），高难生存角色切<b>「防御觉醒」</b>（大量加血加防），缺连击切<b>「连击觉醒」</b>；前期先升 Lv5，进阶升 Lv10。',
        '<b>3. 戒指（至极/霸业/荣冠指轮）</b>：给主力洗出「浑身 / 奥义上限 / 技伤上限 / 弱体成功率」等词条（霸业/至极戒指上限更高）。',
        '<b>4. 耳饰（六龙掉落）</b>：六龙本掉落对应属性耳饰，给主力洗出「与伤上升 / 浑身 / TA 概率 / 对应属性攻击」。',
        '<b>5. 圣遗物（Artifact，2025–2026 核心新养成）</b>：多人战随机掉落，需匹配角色的<b>属性 + 得意武器</b>才能装备（主角不能装）。重点留带「伤害上限 / 与伤 / 追伤 / 技能伤害 / 奥义上限 / 减 CD」的 3 组词条，可用道具强化和微调！'
      ]
    },
    {
      id: 'jobs_2026',
      title: '③ 主角职业怎么练？（C4 → ML30 → C5 → 2026 起源职业）',
      badge: '2026 重点更新',
      summary: '主角没有 LB 网格，靠的是「职业等级 + 大师等级（ML30）+ 极致职 + 起源职业 Lv50」。练满其他职业还会给主角提供永久全职业被动属性！',
      diagramType: 'job_tree',
      points: [
        '<b>入门必开</b>：遗物破坏者（Relic Buster，1 键全队满奥义打蓝箱/日课神职）、剑豪（Kengo，奥义轴核心，需做无铭金重）、伐木工（Lumberjack，新手最稳 FA 续航）。',
        '<b>C5 优先解锁</b>：圣骑士（Paladin，高难承伤神职）、维京（Viking，短轴爆发）、魔导潜士（Manadiver，配小精灵全场景万金油）、<b>夜魔（Boogeyman，NGA 2026 强烈推荐的高难与长轴强职）</b>、阴阳师（Onmyoji，多段/弱体/驱散解试炼）。',
        '<b>大师等级（ML30）与极致职</b>：把常用 C4/EX2 升到 ML30 可解锁 Lv20 新被动与 Lv30 一技能质变（本站点击主角卡片即可查 GameWith 优先度）。',
        '<b>2026 起源职业（Origin Classes）</b>：由 C1 进化而来的顶阶职业（已实装<b>战士起源 Fighter Origin</b>、<b>2026-07 法师起源 Wizard Origin</b>、<b>2026-10 游侠起源 Ranger Origin</b> 等），需通过 Rank 200+ 的 <b>7★ 职业试炼（Mastery Trials）</b> 与古战场勋章道具「天醒之苍玉」突破至 Lv50，是当前天元/极法/极妈的绝对主力。'
      ]
    },
    {
      id: 'summons_sub',
      title: '④ 召唤石怎么摆？（主召/友召 + 4 副召 + 2 副加护槽）',
      badge: '常被忽略',
      summary: '召唤石不只是看召唤主动效果，更关键的是「主召加护」与「副召加护（Sub-Aura）」。',
      diagramType: 'summon_grid',
      points: [
        '<b>主召 & 友召</b>：方阵盘常规走「双面方阵（主/友都是超限方阵召，适合堆暴击与 3.0 星醒词条）」或「单面方阵 + 路西法/巴哈/属召/辉夜/黄龙」。',
        '<b>2 个副加护专属槽（Sub-Aura）</b>：放在右边两个小槽里的召唤石<b>不能主动召唤，但副加护生效</b>！优先塞：<b>天司召（突破伤害上限）</b>、<b>六龙召（放大方阵/老王加护 20%～40%）</b>、<b>塔罗与伤召（如太阳/死神/恶魔/月亮等，满破+10% 独立伤害）</b>、<b>贝利亚（全队固定+3万与伤，极强！）</b>。',
        '<b>高功能主动召</b>：巴布（驱散+穿甲+白字，日常/高难唯一神）、000（解回数/充能/全能）、时龙 Orologia（回转/多段 Hit）、妈召/破坏召、雅典娜/神盾/提丰（高难保命）。',
        '<b>千万别拆的免费召</b>：Side Story 的<b>玛吉（Maggie）</b>、塔罗牌 10 召唤石、各类天司/六龙/限定召——拆错血亏！'
      ]
    },
    {
      id: 'sandbox_ten',
      title: '⑤ 十天众 / 十贤者 / 2026 沙盒月替任务',
      badge: '2026-09 改版',
      summary: '免费强力角色核心来源，2026 年改版后获取效率比以前高得多，不用像老玩家那样盲目坐牢。',
      diagramType: 'eternal_evoker',
      points: [
        '<b>免费送的别选错</b>：《虚空、心身》送十天众（新手首选 <b>10 姐</b>掉宝 或 <b>8 爷</b>奥义）；《…and you》+ 特别训练送贤者素材，<b>首选水贤者月亮妈（Haaselia）</b>，其次土贤者凯姆（Caim）、风贤者老头（Katzelia）、火贤者太阳（Alanaan）。',
        '<b>150 超限十天众怎么选</b>：NGA 2026 指南特别提醒——不要盲目跟风先做 1505（光五妹），如果你没有荷鲁斯/科斯莫斯打光天元，优先按自己<b>主力属性</b>从 1505（五妹）/ 1506（暗六）/ 1508（土八）里选！',
        '<b>2026-09 新版「沙盒月替任务」</b>：已正式取代旧的「贤者外传」！每月按属性轮换，打完稳定送贤者 EXPOSE、石英、戒指、辉光、理念和半红，是现阶段做终突贤者与新世界武器最省力的渠道。'
      ]
    },
    {
      id: 'resources_traps',
      title: '⑥ 抽卡与稀有素材避坑红线（萌新最容易后悔的事）',
      badge: '血泪防坑',
      summary: 'GBF 很多顶阶素材一年只有几个，花错一次可能卡半年进度：',
      diagramType: 'traps_strip',
      points: [
        '<b>抽卡铁律：攒够 300 抽（一井）再下 6% 池（月底 Legfes / 月中 Flash）</b>，平时 3% 普池一抽都别碰！年末转盘（12月）与周年庆（3月）送大量免费抽，是最佳井池时机。',
        '<b>五大绝不可乱花的素材</b>：① <b>黑钢（大马士革钢）</b>只喂决定玩老王的顶级 LM 武器，绝不喂方阵/普池武器；② <b>金刚晶</b>只给不可井神召/天司/六龙/贤者必用；③ <b>蓝纸（苍穹之蓝）</b>用于十天 130/150 超限，产量极低必须提前规划；④ <b>沙漏</b>优先方阵召 250 / 路西法巴哈超限 / 终末 250；⑤ <b>石英</b>中期极缺，非必要不乱拆乱用。',
        '<b>金月（150 金月石油武）</b>：新手绝对不要急着换！先留着等明确主玩属性（如暗斧埃列什基伽勒猎金、水枪赫拉斯韦尔格等）且配套角色齐全再考虑。'
      ]
    }
  ],

  /* 三、不会配队 & 不会打 Boss 实战课堂（配游戏内角色头像 + Boss 图标 + 天元阵容图解） */
  combat: {
    teamFormula: [
      {
        slot: '1号位',
        role: '主角（MC）',
        img: 'assets/mc/jobs/130401.webp',
        isPortrait: true,
        example: '例：魔导潜士 / 剑豪 / 起源斗士',
        desc: '全队灵魂：负责补齐队伍最缺的功能（破甲、驱散、奥义加速、减伤，或作为主输出）。速刷选遗物破坏者/维京/起源战士；奥义轴选剑豪/起源法师；高难抗压选圣骑/夜魔/阴阳师。'
      },
      {
        slot: '2号位',
        role: '引擎 / 辅助',
        img: 'assets/charsmall/3040341000.jpg',
        example: '例：涅槃 / 月亮妈 / 巫妖',
        desc: '提供全队充能、连击（TA）、追伤、攻防 Buff 或减 CD，让全队技能和奥义顺畅运转起来。'
      },
      {
        slot: '3号位',
        role: '主 C / 解试炼手',
        img: 'assets/charsmall/3040425000.jpg',
        example: '例：限定炎帝 / 科斯莫斯 / 暗六',
        desc: '负责打出核心爆发或解除 Boss V2 予兆（如多段 Hit、高频技伤、多次驱散、高额奥义）。'
      },
      {
        slot: '4号位',
        role: '生存 / 奶 / 驱散',
        img: 'assets/charsmall/3040376000.jpg',
        example: '例：菲迪埃尔 / 五妹 / 帕伊拉',
        desc: 'FA（全自动）与高难稳过的关键：提供回血、净化、护盾、无敌、复活或嘲讽。打不过 Boss 时把纯输出换成奶/盾常立刻能过！'
      },
      {
        slot: '5–6号位',
        role: '后排光环位',
        img: 'assets/charsmall/3040164000.jpg',
        example: '例：凯姆 / 月亮妈 / 天司角色',
        desc: '即使不上场也会生效「副位置被动」的角色！如各属天司、十贤者、掉宝/加防/开局 Buff 挂件。'
      }
    ],
    v1v2: [
      {
        mode: 'V1 传统战斗（M1/M2/大巴/超巴/路西法 HL 等）',
        icon: 'assets/icons/raid-ultimate-bahamut-hl.png',
        rules: [
          '关注 <b>Boss 豆子（CT）</b> 与 <b>血量特动（如 75% / 50% / 25%）</b>，满豆或过血线会放强力特殊技。',
          '应对手段：用<b>延迟（Slow）</b>控豆、用<b>重力</b>加豆上限、用<b>幻影/全队无敌/70%+ 减伤</b>硬吃特动、用<b>驱散</b>清掉 Boss 的高危 Buff。',
          '大部分中低难 V1 本（M2、六龙之前）只要血量够高 + 带个奶/伐木工，开 <b>FA（全自动）</b> 就能稳刷。'
        ]
      },
      {
        mode: 'V2 予兆战斗（六龙/M3/机神/禁祸/天元/极法/极妈）',
        icon: 'assets/icons/hexadark.png',
        rules: [
          'Boss 释放特动前 1 回合会在血条下方亮出<b>「予兆（Omen）」</b>，写明解除条件（如：30 Hit、造成 2000 万伤害、4 次奥义、使用 5 次技能、施加 10 个弱体、发动 FC 等）。',
          '<b>能解就解，解不掉就按 Guard（防御）！</b> 按住全员 Guard 会大幅减伤（通常减 90%），但注意<b>白字无属性伤害</b>不吃 Guard，需提前抬血。',
          '<b>FC 槽（Fatal Chain）</b>：全队放奥义积攒，满 100% 可释放一次强力攻击，高难本很多关键予兆（如天元 15%、土/水段）强制要求交 FC，<b>千万别有就乱按，留给对应予兆！</b>',
          '<b>青箱线（Blue Chest）</b>：M3、六龙、机神、猎金本的核心掉落看「贡献度达到青箱线」，不用自己打死 Boss！学会打够贡献就开救援或进别人房蹭蓝箱，效率翻 5 倍。'
        ]
      }
    ],
    bossLadder: [
      { step: '1', icon: 'assets/icons/raid-europa.png', name: 'M1 / M2 / 九柱神', goal: '过渡与补插件', tip: '特别训练送完基础盘后，M2 直接用每日 Pro 扫荡；九柱神按需补荷鲁斯刀/拉斧/阿图姆枪等强力插件。', q: '九柱神' },
      { step: '2', icon: 'assets/icons/six-dragon-wilnas.png', name: '六龙（Six Dragons）', goal: '六龙武 + 耳饰 + 龙鳞', tip: '先过单人本开六龙 Pro 扫荡，18 人 HL 拿六龙武器与角色耳饰。', q: '威尔纳斯' },
      { step: '3', icon: 'assets/icons/raid-colossus-ira-omega.png', name: '方阵 3.0（M3）', goal: '现代方阵基石（3-2-2）', tip: 'Rank 151+ 第一优先级！参考 NGA《萌新农3.0武器盘简单配队指南》，不用卷 1T 秒杀，稳吃蓝箱即可。', q: 'M3' },
      { step: '4', icon: 'assets/icons/raid-cosmos.png', name: '机神（Revans）', goal: '高难核心毕业武', tip: '用 3.0 盘子按 NGA《基于方阵3.0盘的萌新农机神作业》逐个攻克（优先农自己主力属性的机神）。', q: '科斯莫斯' },
      { step: '5', icon: 'assets/icons/raid-odious-prosperity.png', name: '18 人禁祸（Verboten）', goal: '方阵 3.0 进阶补充', tip: '紫箱活动期重点刷，光属技炼收益极高，风属可替代七剑。', q: '禁祸' },
      { step: '6', icon: 'assets/icons/hexadark.png', name: '极巴 / 天元 / 极法 / 极妈', goal: 'U武5★ / 龙武真化 / 终末250 / 妈武', tip: '6 人协作 V2 最高难，务必先看对应属性的机制拆解和固定轴，练熟木桩/单人演练再进共斗房！', q: '天元' }
    ],
    hexaCase: {
      title: '实战案例拆解：2026 NGA 热门「光虚诈起源天元」入门原理',
      source: 'NGA 精华 tid=46837912（2026-05-28 更新）',
      url: 'https://bbs.nga.cn/read.php?tid=46837912',
      bossIcon: 'assets/icons/hexadark.png',
      teamIcons: [
        { img: 'assets/mc/jobs/100501.webp', name: '起源斗士', sub: '破晓充能', isPortrait: true },
        { img: 'assets/charsmall/3040467000.jpg', name: '科斯莫斯', sub: 'S2/S3充能解试炼' },
        { img: 'assets/charsmall/3040518000.jpg', name: '泳装荷鲁斯', sub: '4C续眼/再发动' },
        { img: 'assets/charsmall/3040034000.jpg', name: '150 五妹', sub: '高扬/奶/复活' }
      ],
      summonIcons: [
        { img: 'assets/summons/2040080000.jpg', name: '宙斯 220+', sub: '高扬+40%承伤' },
        { img: 'assets/summons/2040425000.jpg', name: '000 零零零', sub: '白翼5Hit/全能' },
        { img: 'assets/summons/2040433000.jpg', name: '时龙', sub: '15+11Hit补回数' }
      ],
      summary: '很多新手抄高难作业只照着按键却不知道为什么翻车。以 2026 最火的入门天元队（起源战士 + 科斯莫斯 + 泳装荷鲁斯 + 150 五妹）为例，看懂高难配队的 4 条底层逻辑：',
      bullets: [
        '<b>① 核心循环（为什么要每回合 4C 奥义）</b>：靠 4 次奥义不断续上荷鲁斯的「荷鲁斯之眼」（奥义再发动、回合末全队+10%充能与回血、刷减 CD），同时帮五妹减 3 技 CD 并续 Buff、快速攒满 FC 槽。',
        '<b>② 怎么抵消虚诈法武的 -100% 充能惩罚</b>：通过「U 武 3 技奥义获取 + 终末 2 技 + 五妹 >90% 血被动」把奥义获取量拉回正数，配合 220+ 宙斯高扬、五妹 3 技高扬，以及主角破晓 / 科斯莫斯 2&3 技 / 荷鲁斯 3 技主动充能完成永动。',
        '<b>③ 看懂阶段予兆而不是死背键位</b>：光暗段留技能解 5 技能予兆（可关奥义错开 36 Hit 与 5 技能）；土水段捏住 FC 解予兆，注意水段 5 次伤害减免/反射；火风段提前算好 200 万与多段次数（用 000 白翼 5 Hit、妈召 10 Hit、时龙 15+11 Hit 补足）。',
        '<b>④ 关键血线节点</b>：<b>40% 血线</b>必须全员 Guard 并交宙斯/神盾召吃下特动；40%→15% 解 18 奥义/18 TA 试炼（单人练习需等 5 分钟龙气消散再解），按 6 技能前先抬血防 2 万白字；<b>15% 血线</b>留好 FC 解除并按「科斯莫斯 → 主角 → 荷鲁斯」顺序利用五妹复活打完最后斩杀。'
      ]
    }
  },

  /* 四、每日 / 每周 / 每月日课速查表（配游戏内小图标） */
  routines: {
    daily: [
      { id: 'd_pro', icon: 'assets/icons/raid-europa.png', text: '一键扫荡 Pro：M2 Pro + 星本（Angel Halo）Pro + 六龙单人 Pro（2 分钟清完）' },
      { id: 'd_host', icon: 'assets/icons/raid-colossus-ira-omega.png', text: '自发当前最缺的副本：M3 方阵 3.0（刷 3-2-2）或 六龙 HL / 机神（优先自发房拿自发箱）' },
      { id: 'd_arc', icon: 'assets/summons/2040243000.jpg', text: '清沙盒（Replicant Sandbox）AAP 自然回复，推进本月「沙盒月替任务」' },
      { id: 'd_casino', icon: 'assets/jobs/Icon_job_450301.png', text: '共斗每日任务（拿 50 宝晶石与半红）+ 商店每日半红/种兑换' },
      { id: 'd_event', icon: 'assets/icons/raid-odious-knowledge.png', text: '当期活动每日任务（剧情活动 / 四象 / 神灭战 / 古战场每日 5 次救援或自发）' }
    ],
    weekly: [
      { id: 'w_skyscope', icon: 'assets/summons/2040425000.jpg', text: '完成 Skyscope（天空准镜）每周 15 个常规任务（拿 100 宝晶石与素材）' },
      { id: 'w_pendant', icon: 'assets/weapons_framed/1040007200.jpg', text: '刷满每周荣誉/武勋之辉上限（换月限素材、武器或职业之证）' },
      { id: 'w_ubaha', icon: 'assets/icons/raid-super-ultimate-bahamut.png', text: '按需跟车或自发大巴 HL / 阿卡夏 / 超巴 HL / 极巴（攒金砖、终末与 U 武素材）' }
    ],
    monthly: [
      { id: 'm_sandbox', icon: 'assets/charsmall/3040168000.jpg', text: '【2026-09 新增】刷完当月「沙盒月替任务」（拿贤者 EXPOSE、石英、戒指、辉光、理念、半红）' },
      { id: 'm_skyscope', icon: 'assets/icons/six-dragon-wilnas.png', text: '完成 Skyscope 月常轮换属性任务（M3 / 六龙 / 禁祸对应属性奖励）' },
      { id: 'm_shop', icon: 'assets/weapons_framed/1040315100.jpg', text: '月初清空积分/武勋/骑空团/星本商店的半红、豆子、月钢、戒指与黑钢碎' }
    ]
  },

  /* 五、2026 全网精选攻略直达库（严格 2026 年更新内容） */
  resources: [
    {
      cat: 'NGA 碧蓝幻想板块 · 2026 精华帖（强烈推荐）',
      items: [
        {
          title: '[萌新指南·DLC] 2026了我还要玩GBF之萌新保姆级游戏指南/阶段规划',
          date: '2026-06-07 发帖 · 配套 PPT 更新至 2026-09-02',
          author: 'NGA · ztn951025（版头精华）',
          desc: '2026 最全 4 阶段（Rank 150/200/300/425）总规划，涵盖特别训练、Side Story、Pro 扫荡、沙盒月替、M3、机神、18 人禁祸、龙武、破坏之标与起源职业。',
          links: [
            { label: 'NGA 原帖 (tid=46939195)', url: 'https://bbs.nga.cn/read.php?tid=46939195' },
            { label: '配套 33 页金山文档 (2026-09-02)', url: 'https://www.kdocs.cn/l/cqEZXOSI79Ns' }
          ]
        },
        {
          title: '2026了我还要玩GBF之萌新Rank200前简单发育指南',
          date: '2026-01-11 发帖 · 2026-02-09 更新',
          author: 'NGA · ztn951025（版头置顶）',
          desc: '专攻 Rank 200 前系统扫盲：沙盒掉落、角色 LB/觉醒/戒指/耳饰、Rank 与 ML 练级法、Pro 扫荡与 Extra 编队、贤者制作顺序、C5 夜魔推荐。',
          links: [
            { label: 'NGA 原帖 (tid=45969924)', url: 'https://bbs.nga.cn/read.php?tid=45969924' },
            { label: '配套金山文档', url: 'https://www.kdocs.cn/l/cr4FnS5hECIU' }
          ]
        },
        {
          title: '萌新农3.0武器盘简单配队指南',
          date: '持续更新至 2026-03-17',
          author: 'NGA · ztn951025',
          desc: '手把手教缺季限/缺老王的新手用平民角色刷六属方阵 3.0 蓝箱，含 2026-03 最新时龙/妈召与角色替换思路。',
          links: [
            { label: 'NGA 原帖 (tid=45832255)', url: 'https://bbs.nga.cn/read.php?tid=45832255' },
            { label: '配套金山文档', url: 'https://www.kdocs.cn/l/chRiSBn0Nbz2' }
          ]
        },
        {
          title: '基于方阵3.0盘的萌新农机神系列作业分享',
          date: '2026-03-23 发帖 · 2026-03-26 更新',
          author: 'NGA · ztn951025',
          desc: '用 3.0 方阵盘打六大机神（Revans）的过渡桥梁指南，除水荷鲁斯与泳装马格斯外几乎全普池/LM，适合萌新稳拿蓝箱。',
          links: [
            { label: 'NGA 原帖 (tid=46427708)', url: 'https://bbs.nga.cn/read.php?tid=46427708' },
            { label: '机神作业 Part 1', url: 'https://www.kdocs.cn/l/cevaQQeiLvqq' },
            { label: '机神作业 Part 2', url: 'https://www.kdocs.cn/l/ccUMelHhd9ej' }
          ]
        },
        {
          title: '写给转盘士看的光虚诈起源天元入门原理简析',
          date: '2026-05-23 发帖 · 2026-05-28 更新',
          author: 'NGA · UID 6758124',
          desc: '讲透 2026 最流行的「光虚诈起源」天元开荒原理（4C 循环、充能计算、各属性段予兆与 40%/15% 轴），帮你从抄作业进化到看懂高难机制。',
          links: [
            { label: 'NGA 原帖 (tid=46837912)', url: 'https://bbs.nga.cn/read.php?tid=46837912' },
            { label: 'NGA 碧蓝幻想主板 (fid=560)', url: 'https://bbs.nga.cn/thread.php?fid=560' }
          ]
        }
      ]
    },
    {
      cat: 'GBF Wiki & 灰机 Wiki · 2026 权威系统词条',
      items: [
        {
          title: 'GBF Wiki · 新手检查清单 & 基础/进阶武器盘（Basic & Advanced Grids）',
          date: '2026 持续维护',
          author: 'gbf.wiki',
          desc: '英文权威维基的新手每日/一次性任务清单、谢洛学院过渡盘到 M3/老王进阶盘完整图谱。',
          links: [
            { label: 'New Player Checklist', url: 'https://gbf.wiki/New_Player_Checklist' },
            { label: 'Basic Grids', url: 'https://gbf.wiki/Basic_Grids' },
            { label: 'Advanced Grids', url: 'https://gbf.wiki/Advanced_Grids' }
          ]
        },
        {
          title: 'GBF Wiki · 2025–2026 新系统百科（谢洛学院 / 起源职业 / 圣遗物 / 全 Raid 导航）',
          date: '2026 持续维护',
          author: 'gbf.wiki',
          desc: '查阅最新系统数值机制：谢洛科特特别训练、起源职业解锁与 7★ 职业试炼、圣遗物词条池、以及含显现·破坏之化身（Versusia）在内的完整副本导航。',
          links: [
            { label: '谢洛学院', url: 'https://gbf.wiki/Sierokarte%27s_Knickknack_Academy' },
            { label: '起源职业', url: 'https://gbf.wiki/Classes' },
            { label: '圣遗物 Artifacts', url: 'https://gbf.wiki/Artifacts' },
            { label: '完整 Raids 列表', url: 'https://gbf.wiki/Raids' }
          ]
        },
        {
          title: '灰机 Wiki · 碧蓝幻想中文维基（名词/角色/禁祸/机制中文查询）',
          date: '2026 持续维护',
          author: 'gbf.huijiwiki.com',
          desc: '中文技能翻译、角色评价参考、方阵 3.0 与禁祸系列中文机制说明。',
          links: [
            { label: '打开灰机 Wiki 首页', url: 'https://gbf.huijiwiki.com/wiki/%E9%A6%96%E9%A1%B5' }
          ]
        }
      ]
    },
    {
      cat: 'B站 & YouTube · 2026 视频教程精选',
      items: [
        {
          title: '【B站】《【GBF】2026年的碧蓝幻想怎么玩》& 新手入坑现状系列',
          date: '2026 年更新',
          author: 'B站 · 空寂寥_ 等 UP 主',
          desc: '适合边看画面边学：2026 版本环境总览、新号/回坑开荒顺序、各属性现状与肝度规划。',
          links: [
            { label: 'B站直达搜索《2026年的碧蓝幻想怎么玩》', url: 'https://search.bilibili.com/all?keyword=2026%E5%B9%B4%E7%9A%84%E7%A2%A7%E8%93%9D%E5%B9%BB%E6%83%B3%E6%80%8E%E4%B9%88%E7%8E%A9' },
            { label: 'B站搜索「碧蓝幻想 2026 新手 攻略」', url: 'https://search.bilibili.com/all?keyword=%E7%A2%A7%E8%93%9D%E5%B9%BB%E6%83%B3%202026%20%E6%96%B0%E6%89%8B%20%E6%94%BB%E7%95%A5' }
          ]
        },
        {
          title: '【B站】2026 年末武器/LM 自选券 & 限定武器兑换优先度详解',
          date: '2026-12 更新',
          author: 'B站 · 凛雪鸦MIO / 坐等火锅',
          desc: '针对 2026 年底自选券与限定武器（LM）在方阵 3.0 与老王盘中的泛用度、优先度与所需本数讲解，避免选错自选。',
          links: [
            { label: 'B站搜「26/12/21 年末武器 Limit自选券」', url: 'https://search.bilibili.com/all?keyword=%E7%A2%A7%E8%93%9D%E5%B9%BB%E6%83%B3%20%E5%B9%B4%E6%9C%AB%E6%AD%A6%E5%99%A8%20Limit%E8%87%AA%E9%80%89' },
            { label: 'B站搜「送LM武器券 限定武器兑换优先度」', url: 'https://search.bilibili.com/all?keyword=GBF%20LM%E6%AD%A6%E5%99%A8%20%E5%85%91%E6%8D%A2%E4%BC%98%E5%85%88%E5%BA%A6' }
          ]
        },
        {
          title: '【B站】2026 六属方阵 3.0 摆盘 & 农机神/六龙/高难 FA 实操视频',
          date: '2026 年更新',
          author: 'B站 GBF 攻略区',
          desc: '对照视频看懂实际战斗节奏、按键顺序和 FA 稳定性，配合作业网的武器盘一起看效果最好。',
          links: [
            { label: 'B站搜「碧蓝幻想 方阵3.0 摆盘 2026」', url: 'https://search.bilibili.com/all?keyword=%E7%A2%A7%E8%93%9D%E5%B9%BB%E6%83%B3%20%E6%96%B9%E9%98%B53.0%202026' },
            { label: 'B站搜「GBF 萌新 农机神 FA」', url: 'https://search.bilibili.com/all?keyword=GBF%20%E8%90%8C%E6%96%B0%20%E6%9C%BA%E7%A5%9E%20FA' }
          ]
        },
        {
          title: '【YouTube】Granblue Fantasy Beginner\'s Guide (UPDATED) & 2026 Progression',
          date: '2025–2026 持续更新',
          author: 'YouTube · dy_dk 等英文创作者',
          desc: '英文圈口碑最高的新手全程带学视频，细致讲解谢洛学院、抽卡井规划、武器盘与日课节奏。',
          links: [
            { label: 'YouTube 搜索 dy_dk GBF Beginner Guide', url: 'https://www.youtube.com/results?search_query=dy_dk+Beginner%27s+Guide+to+Granblue+Fantasy' },
            { label: 'YouTube 搜索 Granblue Fantasy 2026 Progression Guide', url: 'https://www.youtube.com/results?search_query=Granblue+Fantasy+2026+progression+guide' }
          ]
        }
      ]
    }
  ]
};

/* 攻略站完整度与覆盖审计报告（2026-12-26 实测数据） */
window.SITE_AUDIT_2026 = {
  auditedAt: '2026-12-26',
  summary: [
    { label: '当前独立 Boss 数', value: '68 个', sub: '已将天元 6 卡合并为 1 卡（原 73 条）' },
    { label: '配队方案总数', value: '225 套', sub: '含 157 套已恢复原站更新日期' },
    { label: '完整武器盘（≥10格）', value: '176 套', sub: '30 套原站仅列阵容/无逐格盘，19 套 2–9 格' },
    { label: '原站明确替代条目', value: '29 条', sub: '已修正徽章计数，不再虚算程序推断项' }
  ],
  fixedNow: [
    '修正【跨 Boss 错配】：将误放在「至高秩序（Grand Order HL）」下的 Kamigame 风天元剑豪队（天元たる六色の理-風）移回「天元六色之理」。',
    '统一【天元六色之理】分类：将拆散的 6 张属性卡片合并为 1 张 Boss 卡（内部按火/水/土/风/光/暗分堆），与极巴、极法、路西法 HL 保持一致。',
    '修正【官方星级分类】：三大天司（米迦勒/加百列/乌利尔）归回「标准 Raid · 天司（5★）」，林德沃姆归回「高难 Raid（4★）」，土 3.0 补全「（M3·土）」后缀。',
    '诚实标注【六龙 Kamigame 单人本】：28 套来源 URL 为 `/クエスト/フリークエスト/` 的六龙配队全部加注「单人六龙讨伐战，非 18 人六龙 HL」，避免误导。',
    '恢复【原站更新日期】：从缓存重新写入 157 套配队的 `guide_published / guide_updated`，日期色条与筛选恢复生效。',
    '修正【UI 与数据细节】：标题栏「替代 N」不再虚计 1,992 条程序推断替代；侧边栏补齐 `GameRanbu` 与 `其他来源` 筛选；清理 `dataset.js` 中 5 处 `gbf.huijiwiki.com` 脏译名。'
  ],
  missingBosses: [
    { tier: 'Unlimited（最高难）', name: '显现·破坏之化身 / 极妈（Destruction Incarnate / Versusia）', reason: 'Rank 300+ 六人终极高难，gbfguide / NGA 已有六属攻略，本站尚未抓取。' },
    { tier: '高难 Raid · 7★ 职业试炼（3 个）', name: 'Martial / Esoteric / Virtuosic Mastery Trial', reason: '2025–2026 起源职业突破与 C5 职武核心素材本，本站尚未收录。' },
    { tier: '高难 Raid · 7★ 禁祸 Hard（3 个）', name: 'Belmervolk / Nihuyvintae / Zamalvoch (Hard)', reason: '禁祸高难进阶版本，本站目前仅收录 6 个 6★ 常规禁祸。' },
    { tier: '标准 5★ / 高难 4★ 天司（2 个）', name: '拉斐尔（Raphael）& 四大天司 HL（The Four Primarchs）', reason: '四大天司单本独缺风天司拉斐尔，高难合集本四大天司 HL 亦缺。' },
    { tier: '标准 1★–4★ 低难本 & 活动本', name: 'M1 普通/EX、3★ 旧召（雅典娜等）、古战场/神灭战', reason: '低难新手本未收；历期古战场与神灭战已归档于 data/_archive_*.json，未在主列表展示。' }
  ],
  sourceGaps: [
    { site: 'GBF Guide（英）', status: '已收 42 页 / 82 套', gap: '漏录土 3.0（Yggdrasil Arbos）、齐格飞（Siegfried）、破坏化身（Versusia）、禁祸系列，以及暗黑被提 零（Luci0）其余 5 属性；另有约 20 套短期爆发页原站本身未给逐格武器盘。' },
    { site: 'Kamigame（日）', status: '已收 18 页 / 76 套', gap: '仅抓了极少页面，且极法/极巴/路西法 HL/阿卡夏多只抓了单属性；六龙 28 套实为单人 Free Quest 页；未抓取 M2/M3/九柱神/机神/天元常规多人页。' },
    { site: 'gbf.wiki', status: '已收 32 套（全为科斯莫斯）', gap: '仅专门抓取了科斯莫斯（Cosmos）1 个 Boss 就塞入 34 套（含 X/YouTube 作业），其余 5 个机神仅有 1–2 套，体量极不均衡。' },
    { site: '其他日站（GameRanbu / Teku2gr / GameWith 等）', status: '共 35 套', gap: '主要用于补齐 M1 HL、玛利斯、禁祸等空缺，部分旧贴缺少召唤石或仅 9 格武器；现已接入侧边栏来源筛选。' }
  ]
};
