/* ===== 碧蓝幻想配队查询 · 交互逻辑（v2：编成面板 / 悬浮替换 / 角色三 Tab 弹窗） ===== */
(function () {
  const DATA = window.DATASET;
  const IMG = window.IMAGE_MAP || { characters: {}, weapons: {}, summons: {} };
  window.IMAGE_MAP = IMG;
  if (!DATA) { document.getElementById('bossList').innerHTML = '<div class="empty">数据加载失败</div>'; return; }
  const CDB = window.CHAR_DB || { meta: {}, lb_labels: {}, lb_icons: {}, chars: {}, jobs: {}, job_alias: {}, summons: {}, weapons_zh: {} };
  const CH = CDB.chars || {}, JOBS = CDB.jobs || {}, JOB_ALIAS = CDB.job_alias || {},
    SUMS = CDB.summons || {}, LB_ICONS = CDB.lb_icons || {}, WZH = CDB.weapons_zh || {};
  const GW_RT = window.GW_RATINGS || { meta: {}, byChar: {} };
  const JOB_MST = window.JOB_MASTERY || { meta: {}, jobs: {}, priority: {}, tips: [] };
  const WRAR = window.WEAPON_RARITY || {};
  function gbfRatingRaw(name) { return (GW_RT.byChar || {})[name] || null; }
  function gbfRating(name) {
    const r = gbfRatingRaw(name);
    if (!r) return null;
    const sc = String(r.s == null ? '' : r.s).trim();
    if (!sc) return null; // 评分表有该角色行但 rating 栏为空（十贤者/十天众等）：表中未给分
    return { score: sc, title: r.t || name, empty: false };
  }
  function masteryOf(setup) {
    const j = jobOf(setup);
    if (!j.info) return null;
    return (JOB_MST.jobs || {})[j.canon] || (JOB_MST.jobs || {})[j.info.name] || null;
  }

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const ELEMENT_ZH = { fire: '火', water: '水', earth: '土', wind: '风', light: '光', dark: '暗' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normName = s => String(s || '').toLowerCase().replace(/[\s\u30fb\u00b7_\-()（）]/g, '');

  /* ---------- 翻译层（机翻中文为主，点击「原文」查看原站原文） ---------- */
  const TR = (typeof window !== 'undefined' && window.TRANSLATIONS) || {};
  function trOf(s) { const k = String(s == null ? '' : s).trim(); return (k && TR[k]) ? TR[k] : ''; }
  function trText(s) {
    const raw = String(s == null ? '' : s);
    const key = raw.trim();
    const zh = key ? TR[key] : '';
    if (!zh) return esc(raw);
    return `<span class="tr" data-tr><span class="tr-zh">${esc(zh)}</span><span class="tr-orig" hidden>${esc(raw)}</span><button type="button" class="tr-btn" data-tr-btn aria-expanded="false" title="显示 / 收起原文">原文</button></span>`;
  }
  const trBlock = trText;
  // 武器技能/主手标注：mainhand 是原站占位符（表示仅作主手），不显示为「技能：主手」
  function skillText(s) {
    const k = String(s == null ? '' : s).trim();
    if (!k) return '';
    if (/^main\s*hand$/i.test(k)) return '<span class="skill-ph">主手武器（原站未列技能）</span>';
    return trText(s);
  }

  /* ---------- 数据查找 ---------- */
  function charInfo(name) { return CH[name] || {}; }
  // 未收录：该形态在 char_db 无官方属性/来源数据（不用基础形态模糊回退，明确标注）
  function charUnregistered(name) { const c = CH[name]; return !c || (!c.el && !c.gw); }
  // 中文名有效性：必须含汉字，排除早期抓取写入的站点域名等占位值
  const zhValid = s => !!s && /[\u4e00-\u9fff]/.test(s) && !/huijiwiki|https?:|\.com|\.jp/i.test(s);
  const NC_CHARS = (window.NAMES_CN && window.NAMES_CN.characters) || {};
  function charZh(name) {
    const c = CH[name];
    if (c && zhValid(c.zh)) return c.zh;
    const n = NC_CHARS[name];
    if (typeof n === 'string' && zhValid(n)) return n;
    if (n && zhValid(n.zh)) return n.zh;
    return name;
  }
  // 早期数据里个别角色 name_zh 被写成来源域名（gbf.huijiwiki.com），统一清空以免显示为名字
  DATA.bosses.forEach(b => b.setups.forEach(s => (s.characters || []).forEach(c => { if (c.name_zh && !zhValid(c.name_zh)) c.name_zh = ''; })));
  function charSmall(name) { const c = CH[name]; return (c && c.small) || ((IMG.characters || {})[name] || {}).small || ''; }
  function charPortrait(name) { const c = CH[name]; return (c && c.portrait) || ((IMG.characters || {})[name] || {}).portrait || ''; }
  // 主角立绘：按当前职业显示姬塔（Djeeta）官方职业立绘（灰机 wiki Profile_{jobId}_1）；无职业立绘时回退默认姬塔
  function jobPortrait(j) { const jid = j && j.info && j.info.id ? String(j.info.id).split('_')[0] : ''; return jid ? `assets/mc/jobs/${jid}.webp` : 'assets/mc/djeeta.png'; }
  function weaponImg(name) { return (IMG.weapons || {})[name] || (SUMS[name] && SUMS[name].img) || ''; }
  function weaponFramedImg(name) { return (IMG.weapons_framed || {})[name] || ''; }
  function weaponRarity(name) { return WRAR[name] || 'SSR'; }
  // 统一武器图标：优先官方带框 SSR/SR 图（gbf.wiki Weapon_s_{id}.jpg，含稀有度框+徽章+属性标）；
  // 极少数无官方带框图的条目回退旧图 + CSS 自绘框。尺寸由 sz-* 控制
  function weaponFrame(name, zh, size, imgCls) {
    const framed = weaponFramedImg(name);
    if (framed) {
      return `<span class="wp-frame wp-official ${size || 'sz-md'}"><img${imgCls ? ` class="${imgCls}"` : ''} src="${esc(framed)}" alt="${esc(zh || name)}" loading="lazy" onerror="this.closest('.wp-frame').classList.add('broken')"></span>`;
    }
    const src = weaponImg(name);
    if (!src) return `<span class="wp-frame wp-frame-ph ${size || 'sz-md'}"><span class="wp-ph wp-ph-name">${esc(zh || name)}</span></span>`;
    const r = weaponRarity(name);
    return `<span class="wp-frame r-${esc(r.toLowerCase())} ${size || 'sz-md'}" data-r="${esc(r)}"><img${imgCls ? ` class="${imgCls}"` : ''} src="${esc(src)}" alt="${esc(zh || name)}" loading="lazy" onerror="this.closest('.wp-frame').classList.add('broken')"></span>`;
  }
  function weaponZh(name, item) { return (item && item.name_zh) || WZH[name] || ''; }
  function summonInfo(raw) { return SUMS[raw] || {}; }
  function lbIcon(h) { return LB_ICONS[h] || ('assets/lb/' + h + '.jpg'); }

  /* ---------- 武器获得方式（gbf.wiki 武器页 Obtain 列表） ---------- */
  const OBTAIN = window.WEAPON_OBTAIN || {};
  const WEN = (window.CHAR_DB && window.CHAR_DB.weapons_en) || {};
  function obtainItems(name) {
    if (OBTAIN[name]) return OBTAIN[name];
    const en = WEN[name];
    if (en && OBTAIN[en]) return OBTAIN[en];
    return null;
  }
  const OB_RAID = /\((Raid|Impossible|Hard|HL)\)|Clash|Showdown|Trial|Raid\b/i;
  function obtainKind(t) {
    const s = String(t);
    if (OB_RAID.test(s)) return 'raid';
    if ((window.CHAR_DB && window.CHAR_DB.chars || {})[s]) return 'char';
    if (/\u00d7\s?\d/.test(s) || /Pendant|Shop|Point|Material|Distinction|Treasure/i.test(s)) return 'mats';
    return 'other';
  }
  const OB_ICON = window.OBTAIN_ICON || {};
  const OB_ICON_KEYS = Object.keys(OB_ICON).sort((a, b) => b.length - a.length);
  const OB_CHAR = window.OBTAIN_CHAR || {};
  function obIconOf(t) {
    const s = String(t || '');
    if (OB_ICON[s]) return OB_ICON[s];
    for (const k of OB_ICON_KEYS) if (k.length >= 4 && s.includes(k)) return OB_ICON[k];
    return '';
  }
  function obItemHTML(t) {
    const kind = obtainKind(t);
    let src = obIconOf(t);
    let cls = 'ob-ico';
    let title = '';
    if (!src && kind === 'char') { src = charSmall(t); cls = 'ob-ico ob-ico-char'; }
    else if (src) title = obIconOf.page || '';
    const ico = src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" onerror="this.classList.add('is-broken')">` : '';
    return `<span class="ob-item${src ? ' has-ico' : ''}">${ico}${trText(t)}</span>`;
  }
  function obtainGrouped(items) {
    const g = { raid: [], char: [], mats: [], other: [] };
    (items || []).forEach(t => g[obtainKind(t)].push(t));
    const T = { raid: '刷取 Boss', char: '角色武器（出自角色）', mats: '制作 / 兑换材料', other: '其他途径' };
    return ['raid', 'char', 'mats', 'other'].filter(k => g[k].length).map(k =>
      '<div class="obtain-group"><span class="obtain-k">' + T[k] + '</span><span class="obtain-v">' +
      g[k].map(t => obItemHTML(t)).join('<span class="obt-sep">；</span>') + '</span></div>').join('');
  }
  function obtainInline(name) {
    const o = obtainItems(name);
    if (!o) return '';
    if (o.summon_like) return '该条目在原站实为召唤石（与召唤石共用图标），无武器获得途径';
    const its = o.items || [];
    if (!its.length) return 'gbf.wiki 武器页未列出获得途径';
    return obtainGrouped(its) || its.map(t => trText(t)).join('<span class="obt-sep">；</span>');
  }
  function obtainHTML(name) {
    const o = obtainItems(name);
    if (!o) return '';
    const src = o.url ? `<a href="${esc(o.url)}" target="_blank" rel="noopener">gbf.wiki · ${esc(o.page || '')}</a>` : '';
    if (o.summon_like) {
      return `<div class="obtain-box"><div class="obtain-title">获得方式</div><div class="obtain-none">该条目在原站实为召唤石（与召唤石共用图标），无武器获得途径资料。</div></div>`;
    }
    const its = o.items || [];
    if (!its.length) {
      return `<div class="obtain-box"><div class="obtain-title">获得方式</div><div class="obtain-none">gbf.wiki 武器页未列出获得途径。${src ? ` ${src}` : ''}</div></div>`;
    }
    const ch = OB_CHAR[name];
    const charRow = ch ? `<div class="obtain-char">
        ${ch.img ? `<img class="obtain-char-ico" src="${esc(ch.img)}" alt="" loading="lazy">` : '<span class="obtain-char-ph">角色</span>'}
        <span class="obtain-char-txt">出自角色：<b>${esc(ch.zh || ch.name)}</b>${ch.zh && ch.zh !== ch.name ? ` <small>${esc(ch.name)}</small>` : ''}</span>
      </div>` : '';
    return `<div class="obtain-box">
      <div class="obtain-title">获得方式 <span class="tp-src-tag">gbf.wiki</span></div>
      ${charRow}
      <div class="obtain-list">${obtainGrouped(its)}</div>
      <div class="obtain-src">来源：${src}　中文为机翻，点击「原文」可查看英文原文。</div>
    </div>`;
  }

  /* ---------- 替代 / 推荐条目图标（角色 / 武器 / 召唤石） ---------- */
  function altIconHTML(kind, name, zh) {
    if (kind === 'weapon' && weaponImg(name)) return weaponFrame(name, zh || name, 'sz-xs', 'alt-ico alt-ico-weapon');
    let src = '';
    if (kind === 'char') src = charSmall(name);
    else if (kind === 'summon') src = summonInfo(name).img || '';
    if (src) return `<img class="alt-ico alt-ico-${kind}" src="${esc(src)}" alt="${esc(zh || name || '')}" loading="lazy" onerror="this.classList.add('alt-ico-broken')">`;
    return `<span class="alt-ico alt-ico-ph alt-ico-${kind}">${kind === 'summon' ? '召唤' : kind === 'weapon' ? '武器' : '角色'}</span>`;
  }
  // 把自由文本中的名称解析成 角色 / 武器 / 召唤石（通用替换指南规则用）
  function resolveEntity(text) {
    const raw = String(text || '').trim();
    if (!raw) return null;
    const cands = [raw];
    const m = raw.match(/^(.+?)[（(](.+?)[)）]$/);
    if (m) {
      cands.push(m[1].trim()); cands.push(m[2].trim());
      if (/召唤石/.test(m[2])) cands.push(m[1].trim());
    }
    const lookup = c => {
      if (CH[c]) return { kind: 'char', name: c, zh: charZh(c) };
      if ((IMG.weapons || {})[c]) return { kind: 'weapon', name: c, zh: WZH[c] || c };
      if (SUMS[c]) return { kind: 'summon', name: c, zh: SUMS[c].zh || c };
      return null;
    };
    for (const c of cands) { const r = lookup(c); if (r) return r; }
    const normLookup = c => {
      const cn = normName(c); if (!cn) return null;
      const ck = Object.keys(CH).find(k => normName(k) === cn);
      if (ck) return { kind: 'char', name: ck, zh: charZh(ck) };
      const wk = Object.keys(IMG.weapons || {}).find(k => normName(k) === cn);
      if (wk) return { kind: 'weapon', name: wk, zh: WZH[wk] || wk };
      const sk = Object.keys(SUMS).find(k => normName(k) === cn);
      if (sk) return { kind: 'summon', name: sk, zh: SUMS[sk].zh || sk };
      return null;
    };
    for (const c of cands) { const r = normLookup(c); if (r) return r; }
    return null;
  }
  function entityHTML(text) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    const parts = raw.split(/\s*[\/／、]\s*/).filter(Boolean);
    if (parts.length > 1) {
      const rs = parts.map(p => resolveEntity(p));
      if (rs.some(Boolean)) {
        return parts.map((p, i) => {
          const r = rs[i];
          if (!r) return `<span class="rname-plain">${esc(p)}</span>`;
          let label = r.zh && r.zh !== r.name ? r.zh : p;
          if (r.kind === 'summon' && !/召唤石/.test(label)) label += '（召唤石）';
          return `<span class="rname">${altIconHTML(r.kind, r.name, r.zh)}<span>${esc(label)}</span></span>`;
        }).join('<span class="rsep"> / </span>');
      }
    }
    const r = resolveEntity(raw);
    if (!r) return `<span class="rname-plain">${esc(raw)}</span>`;
    let label = r.zh && r.zh !== r.name ? r.zh : raw;
    if (r.kind === 'summon' && !/召唤石/.test(label)) label += '（召唤石）';
    return `<span class="rname">${altIconHTML(r.kind, r.name, r.zh)}<span>${esc(label)}</span></span>`;
  }

  // 职业归一：别名优先，其次忽略中点/空格/大小写做归一匹配（如「ウィザードオリジン」↔「ウィザード・オリジン」）
  const normJobKey = s => String(s == null ? '' : s).replace(/[\s\u3000\u30fb\u00b7_\-\/（）()]/g, '').toLowerCase();
  function jobOf(setup) {
    const raw = (setup.job || '').trim();
    if (!raw) return { raw, canon: '', info: null, flexible: true };
    const al = JOB_ALIAS[raw];
    let canon = al ? al.canon : '';
    let info = canon ? JOBS[canon] : null;
    if (!info) {
      const hit = JOB_NORM[normJobKey(raw)];
      if (hit) { canon = hit; info = JOBS[hit] || null; }
    }
    return { raw, canon: canon || '', info, flexible: !info };
  }

  // 反向索引：gamewith 角色名 -> 数据集角色名
  const GW2NAME = {};
  Object.keys(CH).forEach(k => { const g = CH[k].gw; if (g && g.gw_name) GW2NAME[g.gw_name] = GW2NAME[g.gw_name] || k; });
  // 日文职业名 -> 职业对象
  const JOB_BY_JP = {};
  Object.keys(JOBS).forEach(k => { const j = JOBS[k]; if (j.jpname) JOB_BY_JP[j.jpname] = j; if (j.zh) JOB_BY_JP[j.zh] = j; JOB_BY_JP[k] = j; });
  // 归一化职业名 -> 规范键（忽略中点/空格/连字符/大小写）
  const JOB_NORM = {};
  Object.keys(JOBS).forEach(k => {
    const j = JOBS[k];
    [k, j.jpname, j.zh].forEach(v => { const nk = v ? normJobKey(v) : ''; if (nk && !JOB_NORM[nk]) JOB_NORM[nk] = k; });
  });

  const SETUP_MAP = {};
  DATA.bosses.forEach(b => b.setups.forEach(s => { SETUP_MAP[s.id] = s; }));

  /* ---------- 状态与筛选 ---------- */
  const state = { q: '', el: 'all', src: 'all', style: 'all', sort: 'quality', compare: new Set(), openBosses: new Set(), activeSetup: {} };
  const styleMap = { magna: '方阵', primal: '神石', highlander: 'HL' };
  // 方/神徽章：方阵=方，神石=神；用于 .stab 右上角、配队标题、对比面板
  function styleBadge(s, extraCls) {
    const st = s && s.style;
    if (st !== 'magna' && st !== 'primal') return '';
    const isM = st === 'magna';
    const ch = isM ? '方' : '神';
    const label = isM ? '方阵编成（マグナ）' : '神石编成（primal）';
    return `<span class="style-mark ${isM ? 'mark-magna' : 'mark-primal'}${extraCls ? ' ' + extraCls : ''}" title="${label}">${ch}</span>`;
  }

  function matchSetup(s, q) {
    if (!q) return true;
    const hay = [s.boss_zh, s.boss_en, s.setup_name, s.job,
      ...s.characters.flatMap(c => [c.name, c.name_zh, charZh(c.name), ...c.alternatives.map(a => a.name)]),
      ...s.weapon_grid.flatMap(w => [w.name, w.name_zh, ...w.alternatives.map(a => a.name)]),
      ...(s.summons || []).flatMap(x => [x.name, summonInfo(x.name).zh || ''])].join(' ').toLowerCase();
    return q.split(/\s+/).every(t => hay.includes(t));
  }
  function explicitAltCount(list) {
    return (list || []).reduce((n, item) => n + (item.alternatives || []).filter(a => a.source !== 'inferred').length, 0);
  }
  function setupScore(s) {
    return (s.characters.length ? 1 : 0) + (s.weapon_grid.length ? 2 : 0)
      + explicitAltCount(s.characters)
      + explicitAltCount(s.weapon_grid)
      + (s.summons && s.summons.length ? 1 : 0);
  }
  function bossNameMatch(b, q) {
    if (!q) return true;
    const hay = [b.boss_zh, b.boss_en, b.boss_ja, b.boss_form, b.boss_id, b.boss_group].filter(Boolean).join(' ').toLowerCase();
    return q.split(/\s+/).every(t => hay.includes(t));
  }
  const MAIN_SOURCES = new Set(['gbfguide', 'kamigame', 'gbf.wiki', 'gameranbu.jp']);
  function getFilteredBosses() {
    const q = state.q.trim().toLowerCase();
    const setupFilter = state.el !== 'all' || state.src !== 'all' || state.style !== 'all';
    let bosses = DATA.bosses.map(b => {
      const setups = b.setups.filter(s => {
        if (state.el !== 'all' && s.element !== state.el) return false;
        if (state.src !== 'all') {
          if (state.src === 'other') { if (MAIN_SOURCES.has(s.source_site)) return false; }
          else if (s.source_site !== state.src) return false;
        }
        if (state.style !== 'all' && s.style !== state.style) return false;
        return matchSetup(s, q);
      });
      return Object.assign({}, b, { setups });
    }).filter(b => b.setups.length > 0 || (!setupFilter && bossNameMatch(b, q)));
    bosses.forEach(b => {
      b.setups.sort((a, z) => {
        if (state.sort === 'quality') return setupScore(z) - setupScore(a);
        if (state.sort === 'alts') {
          const f = x => explicitAltCount(x.characters) + explicitAltCount(x.weapon_grid);
          return f(z) - f(a);
        }
        if (state.sort === 'source') return String(a.source_site).localeCompare(String(z.source_site));
        return 0;
      });
    });
    return bosses;
  }

  /* ---------- 小部件 ---------- */
  function elOrb(el) { return el && ELEMENT_ZH[el] ? `<span class="el-orb ${el}" title="${ELEMENT_ZH[el]}属性">${ELEMENT_ZH[el]}</span>` : ''; }
  function skillMini(sk) {
    const nm = sk.zh || sk.ja || sk.en || '';  // zh 若来自机翻会带 mt 标，见 char_db
    return `<span class="sk-mini" title="${esc(nm)}"><img src="${esc(sk.icon)}" alt="${esc(nm)}" loading="lazy" onerror="this.parentNode.classList.add('noimg')"></span>`;
  }
  function skillChip(sk) {
    const nm = sk.zh || sk.ja || sk.en || '';
    const sub = sk.zh && sk.ja ? sk.ja : (sk.zh ? (sk.en || '') : '');
    return `<div class="sk-chip" title="${esc(nm + (sub ? ' / ' + sub : ''))}">
      <span class="sk-ico"><img src="${esc(sk.icon)}" alt="${esc(nm)}" loading="lazy" onerror="this.parentNode.classList.add('noimg')"></span>
      <span class="sk-txt"><b>${esc(nm)}${sk.mt ? '<i class="mt-tag" title="无中文 wiki 对照，为机器翻译">机翻</i>' : ''}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>
    </div>`;
  }

  /* ---------- 编成总览：主角卡 + 角色立绘卡 ---------- */
  function charCardHTML(c, idx, s) {
    const p = charPortrait(c.name), sm = charSmall(c.name);
    const zh = c.name_zh || charZh(c.name);
    const info = charInfo(c.name);
    const art = p ? `<img class="char-card-art" src="${esc(p)}" loading="lazy" alt="${esc(zh)}">`
      : (sm ? `<img class="char-card-art is-small" src="${esc(sm)}" loading="lazy" alt="${esc(zh)}">` : `<div class="char-card-ph">${esc(zh.slice(0, 1))}</div>`);
    const rarity = info.rarity ? `<span class="card-rarity">${esc(info.rarity)}</span>` : '';
    const unreg = charUnregistered(c.name) ? `<span class="card-unregistered" title="本站未收录该形态的官方属性/评价数据，未用基础形态推断">未收录</span>` : '';
    return `<div class="char-card ${c.is_core ? 'is-core' : ''}" data-char-click="${esc(c.name)}" data-hover-char="${esc(s.id)}|${idx}" tabindex="0" role="button" aria-label="${esc(zh)}">
      <div class="char-card-art-wrap">${art}
        ${elOrb(info.el)}
        ${unreg}
        ${c.is_core ? '<span class="card-star" title="核心角色">核心</span>' : ''}
        ${rarity}
        <span class="card-pos">${idx + 1}</span>
      </div>
      <div class="char-card-name">${esc(zh)}</div>
      <div class="char-card-sub">${esc(c.name)}</div>
    </div>`;
  }
  function heroCardHTML(s) {
    const j = jobOf(s);
    const icon = j.info && j.info.icon;
    const zh = j.info ? (j.info.zh || j.info.name) : (j.raw || '未写明职业');
    const sub = j.info ? (j.info.zh ? (j.info.name || j.info.jpname || '') : (j.info.jpname || '')) : (j.raw ? '职业' : '职业灵活');
    const cores = j.info ? (j.info.skills || []).filter(x => x.core) : [];
    // 主角立绘按当前职业显示姬塔（Djeeta）官方职业立绘（灰机 wiki）；左下角保留当前职业徽章
    const tip = `主角立绘为姬塔（Djeeta）当前职业「${zh}」官方立绘（无该职业立绘时回退默认姬塔）。点击查看职业技能与推荐加点（大师等级）。`;
    return `<div class="char-card hero-card" data-job-click="${esc(s.id)}" tabindex="0" role="button" aria-label="主角职业 ${esc(zh)}" title="${esc(tip)}">
      <div class="char-card-art-wrap hero-job-wrap">
        ${elOrb(s.element)}
        <span class="hero-label">主角</span>
        <img class="char-card-art hero-portrait" src="${esc(jobPortrait(j))}" alt="主角 姬塔（Djeeta）· ${esc(zh)}" loading="lazy">
        <span class="hero-job-badge" title="当前职业：${esc(zh)}">${icon ? `<img src="${esc(icon)}" alt="${esc(zh)}" loading="lazy">` : `<span class="hero-job-ph">职业</span>`}</span>
        ${s.spirit ? `<span class="hero-spirit" title="小精灵（精霊）：${esc(s.spirit)}">小精灵：${esc(s.spirit)}</span>` : ''}
      </div>
      <div class="char-card-name">${esc(zh)}</div>
      <div class="char-card-sub">${esc(sub)}</div>
      <div class="hero-skill-dots">${cores.slice(0, 4).map(skillMini).join('')}</div>
    </div>`;
  }
  function gridViewHTML(s) {
    const j = jobOf(s);
    const jzh = j.info ? (j.info.zh || j.info.name) : (j.raw || '未写明');
    const jico = j.info && j.info.icon ? `<img class="ghero-job" src="${esc(j.info.icon)}" alt="" loading="lazy">` : `<span class="ghero-job ghero-job-ph">职业</span>`;
    return `<div class="team-grid-view">
      <div class="gcard hero-gcard" data-job-click="${esc(s.id)}" title="主角职业：${esc(jzh)}">
        <div class="ghero-art"><img class="hero-grid-art" src="${esc(jobPortrait(j))}" alt="主角 姬塔（Djeeta）· ${esc(jzh)}" loading="lazy">${jico}</div>
        <div class="gname">${esc(jzh)}</div>
      </div>
      ${s.characters.map((c, i) => {
        const sm = charSmall(c.name), zh = c.name_zh || charZh(c.name);
        return `<div class="gcard ${c.is_core ? 'is-core' : ''}" data-char-click="${esc(c.name)}" data-hover-char="${esc(s.id)}|${i}">
          ${sm ? `<img src="${esc(sm)}" loading="lazy" alt="${esc(zh)}">` : `<span class="gph">${esc(zh.slice(0, 1))}</span>`}
          <div class="gname">${esc(zh)}</div>${c.is_core ? '<span class="gstar">核心</span>' : ''}</div>`;
      }).join('')}
    </div>`;
  }
  function teamOverviewHTML(s) {
    return `<div class="team-overview">${heroCardHTML(s)}${s.characters.map((c, i) => charCardHTML(c, i, s)).join('')}</div>`;
  }

  /* ---------- 武器盘：主手大卡 + 3×3 ---------- */
  function mainhandOf(s) {
    const ws = s.weapon_grid || [];
    if (!ws.length) return null;
    let idx = ws.findIndex(w => /mainhand|メイン武器|main weapon/i.test(w.skills || ''));
    if (idx < 0) idx = ws.findIndex(w => w.is_core && (w.count || 1) === 1);
    if (idx < 0) idx = 0;
    return { w: ws[idx], idx };
  }
  function weaponPanelHTML(s) {
    const ws = s.weapon_grid || [];
    if (!ws.length) {
      const lang = s.source_lang === 'ja' ? '日文' : (s.source_lang === 'zh' ? '中文' : '英文');
      const src = s.source_url ? `<a href="${esc(s.source_url)}" target="_blank" rel="noopener">${esc(s.source_label || '来源原文')}</a>` : '来源页';
      return `<div class="panel-block weapon-panel"><div class="panel-title">武器盘</div><div class="panel-empty">该${lang}来源仅提供角色、旋转顺序与武器盘标签（如方阵/神石/主手选项），<b>未提供逐格武器盘配置</b>；未按他站配队推断填补。此配队的角色与召唤石均出自同一来源，完整配置见 ${src}。</div></div>`;
    }
    const mh = mainhandOf(s);
    const main = mh.w, mainIdx = mh.idx;
    let slots = [];
    ws.forEach((w, i) => {
      if (i === mainIdx) return;
      const n = Math.max(1, Math.min(parseInt(w.count || 1, 10) || 1, 10));
      for (let k = 0; k < n; k++) slots.push({ w, i });
    });
    if (slots.length > 15) slots = slots.slice(0, 15);
    const cells = slots.map((o, idx) => {
      const w = o.w, zh = weaponZh(w.name, w) || w.name;
      return `<div class="wg-cell ${w.is_core ? 'is-core' : ''} ${idx >= 9 ? 'wg-extra' : ''}" data-weapon-click="${esc(s.id)}|${o.i}" data-hover-weapon="${esc(s.id)}|${o.i}" title="${esc(zh)}（${esc(w.name)}）${w.skills ? ' · ' + esc(w.skills) : ''}">
        ${weaponFrame(w.name, zh, 'sz-fill')}
        ${(w.count || 1) > 1 ? `<span class="wg-cnt">×${w.count}</span>` : ''}
      </div>`;
    }).join('');
    const fillers = slots.length < 9 ? '<div class="wg-cell is-empty"></div>'.repeat(9 - slots.length) : '';
    const more = slots.length > 9 ? `<button class="wg-more" type="button" data-wg-expand="${esc(s.id)}">展开 +${slots.length - 9} 件</button>` : '';
    const mainZh = weaponZh(main.name, main) || main.name;
    return `<div class="panel-block weapon-panel">
      <div class="panel-title">武器盘 <span class="panel-sub">${ws.length} 种 · 主手 + 3×3</span></div>
      <div class="weapon-layout">
        <div class="mainhand-card ${main.is_core ? 'is-core' : ''}" data-weapon-click="${esc(s.id)}|${mainIdx}" data-hover-weapon="${esc(s.id)}|${mainIdx}">
          <div class="mh-tag">主手</div>
          <div class="mh-img">${weaponFrame(main.name, mainZh, 'sz-lg')}</div>
          <div class="mh-name">${esc(mainZh)}</div>
          <div class="mh-sub">${skillText(main.skills || '')}</div>
        </div>
        <div class="wg-wrap">
          <div class="wg-grid ${slots.length > 9 ? 'is-collapsed' : ''}" data-wg-grid="${esc(s.id)}">${cells}${fillers}</div>
          <div class="wg-foot">
            <div class="wg-legend"><span class="lg lg-main"></span>主手 <span class="lg lg-core"></span>核心</div>
            ${more}
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- 召唤石：主召大卡 + 好友 + 副召 4 格 + 空槽补齐 ---------- */
  function splitSummons(sms) {
    const g = { main: [], friend: [], sub: [], support: [] };
    (sms || []).forEach(x => {
      const p = String(x.position || '').toLowerCase();
      if (p.includes('friend')) g.friend.push(x);
      else if (p.includes('main')) g.main.push(x);
      else if (p.includes('support')) g.support.push(x);
      else g.sub.push(x);
    });
    return g;
  }
  function sumCardHTML(x, label, big) {
    if (!x) return `<div class="sum-card ${big ? 'is-main' : ''} is-empty"><div class="sum-slot-label">${esc(label)}</div><div class="sum-img-ph">空</div><div class="sum-name">空槽</div></div>`;
    const info = summonInfo(x.name), zh = info.zh || x.name, img = info.img;
    return `<div class="sum-card ${big ? 'is-main' : ''}" data-summon-click="${esc(x.name)}" data-hover-summon="${esc(x.name)}">
      <div class="sum-slot-label">${esc(label)}${x.count > 1 ? ` <b>×${x.count}</b>` : ''}</div>
      <div class="sum-img">${img ? `<img src="${esc(img)}" loading="lazy" alt="${esc(zh)}">` : `<span class="sum-ph">${esc(String(zh).slice(0, 1))}</span>`}</div>
      <div class="sum-name">${esc(zh)}</div>
    </div>`;
  }
  function summonPanelHTML(s) {
    const g = splitSummons(s.summons);
    if (!s.summons || !s.summons.length) {
      const src = s.source_url ? `<a href="${esc(s.source_url)}" target="_blank" rel="noopener">${esc(s.source_label || '来源原文')}</a>` : '来源页';
      return `<div class="panel-block summon-panel"><div class="panel-title">召唤石</div><div class="panel-empty">该来源未列出召唤石配置（仅有角色与职业），未按他站推断补位；完整配置见 ${src}。</div></div>`;
    }
    const main = g.main[0], friend = g.friend[0];
    const subs = g.sub.slice(0, 4);
    while (subs.length < 4) subs.push(null);
    const extras = g.sub.slice(4);
    const extraMain = g.main.slice(1);
    const extraBlock = (extras.length || extraMain.length || g.support.length)
      ? `<div class="sum-extra">
          ${extraMain.length ? `<div>其他主召候选：${extraMain.map(x => `${esc(summonInfo(x.name).zh || x.name)}${x.count > 1 ? '×' + x.count : ''}`).join('、')}</div>` : ''}
          ${g.support.length ? `<div>副召加护：${g.support.map(x => `${esc(summonInfo(x.name).zh || x.name)}${x.count > 1 ? '×' + x.count : ''}`).join('、')}</div>` : ''}
          ${extras.length ? `<div>更多副召：${extras.map(x => `${esc(summonInfo(x.name).zh || x.name)}${x.count > 1 ? '×' + x.count : ''}`).join('、')}</div>` : ''}
        </div>` : '';
    return `<div class="panel-block summon-panel">
      <div class="panel-title">召唤石 <span class="panel-sub">主召 1 · 好友 1 · 副召 4</span></div>
      <div class="sum-layout">
        ${sumCardHTML(main, '主召', true)}
        ${sumCardHTML(friend, '好友', false)}
        <div class="sum-subgrid">${subs.map((x, i) => sumCardHTML(x, '副召 ' + (i + 1), false)).join('')}</div>
      </div>
      ${extraBlock}
      ${(!s.summons || !s.summons.length) ? '<div class="panel-empty">该来源未列出召唤石</div>' : ''}
    </div>`;
  }

  /* ---------- 主角技能 ---------- */
  function heroSkillPanelHTML(s) {
    const j = jobOf(s);
    if (!j.info) {
      return `<div class="panel-block hero-skill-panel">
        <div class="panel-title">主角技能</div>
        <div class="panel-empty">原攻略未写明该套配队的职业${j.raw ? `（原文：${esc(j.raw)}）` : ''}，无职业自带技能可展示；不推断 EX 技能。</div>
      </div>`;
    }
    const cores = j.info.skills.filter(x => x.core);
    const extras = j.info.skills.filter(x => !x.core);
    return `<div class="panel-block hero-skill-panel">
      <div class="panel-title">主角技能 <span class="panel-sub">${esc(j.info.zh || j.info.name)} · 职业自带技能（gbf.wiki）</span></div>
      <div class="sk-chips">${cores.map(skillChip).join('') || '<span class="panel-empty">该职业页未解析到主动技能</span>'}</div>
      ${extras.length ? `<details class="sk-extra"><summary>展开进阶 / 追加技能（${extras.length} 个）</summary><div class="sk-chips" style="margin-top:6px">${extras.map(skillChip).join('')}</div></details>` : ''}
      <div class="hsp-note">中文名来源：灰机 wiki《职业目录》${j.info.zh ? '；技能中文名仅剑豪有中文 wiki 对照，其余带「机翻」标为机器翻译并保留日/英原名' : ''}。推荐 EX 技能：所给攻略站未提供逐套资料，按红线不推断。<a href="${esc(j.info.source_url)}" target="_blank" rel="noopener">职业页</a></div>
    </div>`;
  }

  function altListHTML(alts, kind) {
    const site = alts.filter(a => a.source !== 'inferred');
    const row = a => {
      const an = a.name_zh ? `${esc(a.name_zh)}（${esc(a.name)}）` : esc(a.name);
      return `<li class="alt-item"><span class="alt-item-ico">${altIconHTML(kind, a.name, a.name_zh)}</span><span class="alt-item-txt"><b>${an}</b><span class="alt-tag">原站明确</span><br><span class="alt-reason">理由：${trText(a.reason)}</span>${kind === 'weapon' ? `<br><span class="alt-obtain"><b>获得方式：</b>${obtainInline(a.name)}</span>` : ''}</span></li>`;
    };
    return `<ul class="alt-list">${site.map(row).join('')}</ul>`;
  }
  function renderWeapons(ws) {
    if (!ws.length) return '<div class="no-alt">该来源未提供武器盘</div>';
    let h = '<table class="grid-table"><thead><tr><th style="width:34%">武器（本数）</th><th>替代方案及理由</th></tr></thead><tbody>';
    ws.forEach(w => {
      const core = w.is_core ? '<span class="core-dot" title="核心武器"></span>' : '';
      const zh = weaponZh(w.name, w);
      const thumb = weaponImg(w.name) ? `<span class="weapon-thumb-wrap">${weaponFrame(w.name, zh || w.name, 'sz-md')}</span>`
        : `<span class="weapon-thumb-ph">武器</span>`;
      const nm = zh ? `<span class="name-primary">${esc(zh)}</span><span class="name-sub">${esc(w.name)}</span>` : `<span class="name-primary">${esc(w.name)}</span>`;
      const cnt = `<span class="cnt-badge">×${w.count}</span>`;
      const sk = w.skills ? `<div class="skill-txt">${esc(w.skills)}</div>` : '';
      let alt = '';
      if (w.alternatives.length) alt = altListHTML(w.alternatives);
      else alt = '<span class="no-alt">原攻略未列出替代 · 建议参考同技能武器</span>';
      h += `<tr><td><div class="weapon-cell">${thumb}<div>${core}${nm}${cnt}${sk}</div></div></td><td>${alt}</td></tr>`;
    });
    return h + '</tbody></table>';
  }

  /* ---------- 配队标签：同一 Boss 下各套配队按「主角职业 · 核心角色 / 主手武器」命名，点击切换 ---------- */
  function jobLabelOf(s) {
    const j = jobOf(s);
    if (j.info) return j.info.zh || j.info.name;
    return s.job ? s.job : '职业灵活';
  }
  function shortSetupName(s) {
    const zh = trOf(s.setup_name) || s.setup_name || '';
    const t = String(zh).replace(/[（(][^）)]*[）)]/g, '').trim();
    return t || String(zh).trim();
  }
  function charFeature(c) { return { kind: 'char', name: c.name_zh || charZh(c.name) || c.name, raw: c.name }; }
  function weaponFeature(w) { return { kind: 'weapon', name: weaponZh(w.name, w) || w.name, raw: w.name }; }
  function featureCandidates(s) {
    const out = [];
    const cores = (s.characters || []).filter(c => c.is_core);
    if (cores.length) out.push(charFeature(cores[0]));
    const mh = mainhandOf(s);
    if (mh && mh.w) out.push(weaponFeature(mh.w));
    if (s.style) out.push({ kind: 'style', name: styleMap[s.style] || s.style, raw: '' });
    const sn = shortSetupName(s);
    if (sn) out.push({ kind: 'name', name: sn, raw: s.setup_name || '' });
    const other = (s.characters || []).filter(c => !c.is_core);
    if (!cores.length && other.length) out.push(charFeature(other[0]));
    out.push({ kind: 'src', name: s.source_label || '备选方案', raw: '' });
    return out;
  }
  function setupTabs(b) {
    const used = new Set();
    return (b.setups || []).map((s, i) => {
      const job = jobLabelOf(s), j = jobOf(s);
      const cands = featureCandidates(s);
      let feat = cands[0];
      for (const c of cands) { if (!used.has(job + '|' + c.name)) { feat = c; break; } }
      let key = job + '|' + feat.name;
      if (used.has(key)) {
        let n = 2;
        while (used.has(job + '|' + feat.name + '·' + n)) n++;
        feat = { ...feat, name: feat.name + '·' + n };
        key = job + '|' + feat.name;
      }
      used.add(key);
      return { s, i, job, jobInfo: j.info, feat };
    });
  }
  function setupTabsHTML(b, activeId) {
    const tabs = setupTabs(b);
    const items = tabs.map(t => {
      const s = t.s, on = s.id === activeId;
      const ji = t.jobInfo && t.jobInfo.icon ? `<img src="${esc(t.jobInfo.icon)}" alt="" loading="lazy">` : `<span class="stab-ph">无</span>`;
      let fi = '';
      if (t.feat.kind === 'char' && t.feat.raw) {
        const sm = charSmall(t.feat.raw);
        if (sm) fi = `<img class="is-char" src="${esc(sm)}" alt="" loading="lazy">`;
      } else if (t.feat.kind === 'weapon' && t.feat.raw) {
        if (weaponImg(t.feat.raw)) fi = weaponFrame(t.feat.raw, t.feat.name, 'sz-tiny', 'is-weapon');
      }
      const isK = s.source_site === 'kamigame';
      const fk = t.feat.kind === 'char' ? '（核心角色）' : t.feat.kind === 'weapon' ? '（主手武器）' : '';
      const gi = guideDateInfo(s);
      const tip = `主角职业：${t.job}｜特点：${t.feat.name}${fk}｜原方案名：${trOf(s.setup_name) || s.setup_name || ''}｜来源：${s.source_label || ''}｜上传：${gi.pub || '未标注'}｜更新：${gi.upd || '未标注'}`;
      return {
        el: s.element || 'other',
        html: `<button type="button" class="stab ${on ? 'active' : ''} ${isK ? 'is-kami' : ''} age-${gi.cls}" role="tab" aria-selected="${on}" data-setup-tab="${esc(s.id)}" title="${esc(tip)}">
        ${styleBadge(s, 'stab-mark')}
        <span class="stab-jico">${ji}</span>
        <span class="stab-txt"><span class="stab-job">${esc(t.job)}</span><span class="stab-feat">${fi}<span class="stab-feat-t">${esc(t.feat.name)}</span></span><span class="stab-date ${gi.cls}">${gi.upd ? '攻略更新 ' + esc(gi.upd) : '未标注更新日期'}</span></span>
      </button>`
      };
    });
    /* 同一 Boss 下按属性分堆：火/水/土/风/光/暗 各一组，组内保持原有排序 */
    const EL_ORDER = ['fire', 'water', 'earth', 'wind', 'light', 'dark', 'other'];
    const byEl = {};
    items.forEach(it => { (byEl[it.el] = byEl[it.el] || []).push(it.html); });
    const groups = EL_ORDER.filter(e => byEl[e] && byEl[e].length);
    const multi = groups.length > 1;
    const btns = multi
      ? groups.map(e => `<div class="stabs-group stabs-group-${e}">
          <div class="stabs-el">${esc(ELEMENT_ZH[e] || '其他')}属性 · ${byEl[e].length} 套</div>
          <div class="stabs" role="tablist" aria-label="${esc(ELEMENT_ZH[e] || '其他')}属性配队">${byEl[e].join('')}</div>
        </div>`).join('')
      : `<div class="stabs" role="tablist" aria-label="同一 Boss 的配队方案">${items.map(i => i.html).join('')}</div>`;
    return `<div class="stabs-wrap">
      <div class="stabs-head"><b>配队方案</b><span>${tabs.length} 套 · 标签＝主角职业 · 核心角色 / 主手武器，点击切换；切换后点面板内「+对比」可勾选多套并排对比</span><span class="stabs-legend"><i class="gdate-dot new"></i>1 年内 <i class="gdate-dot mid"></i>1–2 年 <i class="gdate-dot old"></i>2 年以上 <i class="gdate-dot unknown"></i>原站未标注</span></div>
      <div class="stabs-wrap-body">${btns}</div>
    </div>`;
  }
  function activeSetupOf(b) {
    const want = state.activeSetup[b.boss_id];
    return (want && b.setups.some(s => s.id === want)) ? want : (b.setups[0] && b.setups[0].id);
  }

  /* ---------- 来源攻略上传 / 更新时间（取自原站页面日期，避免抄到过老攻略） ---------- */
  function guideDateInfo(s) {
    const upd = s.guide_updated || '', pub = s.guide_published || '';
    let cls = 'unknown', ageTxt = '';
    if (upd) {
      const ts = Date.parse(upd + 'T00:00:00');
      if (!isNaN(ts)) {
        const days = Math.floor((Date.now() - ts) / 86400000);
        cls = days <= 365 ? 'new' : days <= 730 ? 'mid' : 'old';
        ageTxt = days <= 365 ? '1 年内' : days <= 730 ? '1–2 年前' : '2 年以上';
      }
    }
    return { upd, pub, cls, ageTxt, txt: upd ? ('攻略更新 ' + upd) : '原站未标注更新日期' };
  }
  function guideDateBadge(s) {
    const g = guideDateInfo(s);
    const tip = `来源攻略页上传时间：${g.pub || '未标注'}；最后更新时间：${g.upd || '未标注'}`;
    return `<span class="badge gdate ${g.cls}" title="${esc(tip)}">${esc(g.txt)}${g.ageTxt ? `（${g.ageTxt}）` : ''}</span>`;
  }

  /* ---------- 单套配队 ---------- */
  function setupHTML(s) {
    const isCmp = state.compare.has(s.id);
    const nAlt = explicitAltCount(s.characters) + explicitAltCount(s.weapon_grid);
    const el = s.element ? `<span class="badge el ${s.element}">${ELEMENT_ZH[s.element] || s.element}</span>` : '';
    const st = s.style ? `${styleBadge(s)}<span class="badge style">${styleMap[s.style] || esc(s.style)}</span>` : '';
    const srcClass = s.source_site === 'kamigame' ? 'kamigame' : '';
    return `<div class="setup" data-setup="${s.id}">
      <div class="setup-head">
        <span class="setup-name">${trText(s.setup_name)}</span>
        ${s.job ? `<span class="badge style">职业:${esc((jobOf(s).info && (jobOf(s).info.zh || jobOf(s).info.name)) || s.job)}</span>` : ''}
        ${el}${st}
        <span class="badge src ${srcClass}">${esc(s.source_label)}</span>
        <span class="badge q ${s.quality}">质量:${s.quality}</span>
        ${guideDateBadge(s)}
        <span class="badge style">替代 ${nAlt}</span>
        <button class="view-btn" type="button" data-view-toggle="${esc(s.id)}">网格视图</button>
        <span class="cmp"><button class="cmp-btn ${isCmp ? 'on' : ''}" data-cmp="${s.id}">${isCmp ? '已对比' : '+对比'}</button></span>
      </div>
      <div class="setup-body">
        <div class="sec-title">编成总览 <span class="cnt">${s.characters.length} 名角色 + 主角 · 金框=核心 · 点击角色看加点/遗物/提示 · 悬浮看替换</span></div>
        <div class="team-wrap" data-team-wrap="${esc(s.id)}">
          ${teamOverviewHTML(s)}
          ${gridViewHTML(s)}
        </div>
        <div class="loadout-row">
          ${weaponPanelHTML(s)}
          ${summonPanelHTML(s)}
        </div>
        ${heroSkillPanelHTML(s)}
        ${s.notes ? `<div class="notes-box"><b>备注：</b>${trBlock(s.notes)}</div>` : ''}
        <div class="src-line">数据来源：<a class="src-link" href="${esc(s.source_url)}" target="_blank" rel="noopener">${esc(s.source_label)} 原文</a><span class="src-date ${guideDateInfo(s).cls}">${s.guide_published ? `原标题上传 ${esc(s.guide_published)}` : '原标题上传时间未标注'}${s.guide_updated && s.guide_updated !== s.guide_published ? ` · 最后更新 ${esc(s.guide_updated)}` : ''}</span><span class="src-hint">悬浮角色 / 武器 / 召唤石卡片可查看可替换建议；点击卡片可查看加点 / 遗物 / 提示。</span></div>
      </div>
    </div>`;
  }

  /* ---------- Boss 列表与懒渲染 ---------- */
  function bossRefsHTML(b) {
    const note = b.form_note ? `<div class="boss-form-note">${esc(b.form_note)}</div>` : '';
    const refs = (b.refs || []).map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label || r.url)}</a></li>`).join('');
    return `${note}${refs ? `<div class="boss-refs"><b>来源页：</b><ul>${refs}</ul></div>` : ''}`;
  }
  function bossBodyHTML(b, activeId) {
    const aid = activeId || activeSetupOf(b);
    const s = (b.setups || []).find(x => x.id === aid) || (b.setups || [])[0];
    if (!s) return `<div class="boss-empty-form"><div class="panel-empty">该形态暂无配队数据（仅用于区分 Boss 形态，不与其他形态混用）</div>${bossRefsHTML(b)}</div>`;
    return setupTabsHTML(b, s.id) + `<div class="setup-stage" data-stage="${esc(b.boss_id)}">${setupHTML(s)}</div>`;
  }
  function render() {
    const bosses = getFilteredBosses();
    const totalSetups = bosses.reduce((n, b) => n + b.setups.length, 0);
    $('#resultCount').textContent = `显示 ${bosses.length} 个 Boss / ${totalSetups} 套配队`;
    $('#topStat').textContent = `共 ${DATA.meta.total_bosses} Boss · ${DATA.meta.total_setups} 配队`;
    $('#bossList').style.display = bosses.length ? 'block' : 'none';
    $('#emptyState').style.display = bosses.length ? 'none' : 'block';
    let lastCat = null;
    const html = bosses.map(b => {
      // 无任何配队来源页的形态：不可展开，Boss 立绘不变灰，其余灰显并标「暂无攻略」
      const noGuide = !(b.setups && b.setups.length);
      const open = !noGuide && (state.openBosses.has(b.boss_id) || (state.q ? true : false));
      const elem = b.element_zh ? `<span class="tag">${esc(b.element_zh)}属性队</span>` : '';
      const srcs = (b.sources || []).map(s => s === 'gbfguide' ? 'GBF Guide' : s === 'kamigame' ? 'Kamigame' : s).join(' + ');
      const catHeader = (b.category && b.category !== lastCat) ? `<div class="cat-header">${esc(b.category)}</div>` : '';
      lastCat = b.category;
      const refsInline = noGuide && (b.refs || []).length ? `<div class="boss-nog-links">来源页：${b.refs.map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label || r.url)}</a>`).join(' · ')}</div>` : '';
      if (noGuide) {
        return catHeader + `<div class="boss-card no-guide" data-boss="${b.boss_id}">
        <div class="boss-head no-guide-head">
          <div class="boss-icon">${b.icon ? `<img src="${esc(b.icon)}" alt="${esc(b.boss_zh)}" loading="lazy">` : `<span>${esc(b.boss_zh.slice(0, 4))}</span>`}</div>
          <div class="boss-titles">
            <div class="boss-name">${esc(b.boss_zh)} <small>${esc(b.boss_en)}</small></div>
            <div class="boss-meta">${b.boss_form ? `<span class="tag tag-form">${esc(b.boss_form)}</span>` : ''}${b.boss_ja ? `<span class="tag tag-ja">${esc(b.boss_ja)}</span>` : ''}${elem}${b.wiki_taxonomy ? `<span class="tag tag-wiki" title="分类体系取自 gbf.wiki Raid Navigation（标准/高难 · 系列 · 星级），非本站自拟">wiki: ${esc((b.wiki_taxonomy.tier === 'Event' ? '活动' : b.wiki_taxonomy.tier === 'Standard' ? '标准 Raid' : '高难 Raid'))}${b.wiki_taxonomy.family ? ' · ' + esc(b.wiki_taxonomy.family) : ''}${b.wiki_taxonomy.star ? ' · ' + esc(b.wiki_taxonomy.star) + '★' : ''}</span>` : ''}<span class="tag tag-no-data">暂无攻略</span><span class="tag">${esc(b.boss_id)}</span></div>
            ${refsInline}
          </div>
          <div class="boss-count">0 套</div>
          <div class="boss-nog-badge">暂无攻略</div>
        </div>
      </div>`;
      }
      return catHeader + `<div class="boss-card ${open ? 'open' : ''}" data-boss="${b.boss_id}">
        <div class="boss-head" data-toggle="${b.boss_id}">
          <div class="boss-icon">${b.icon ? `<img src="${esc(b.icon)}" alt="${esc(b.boss_zh)}" loading="lazy">` : `<span>${esc(b.boss_zh.slice(0, 4))}</span>`}</div>
          <div class="boss-titles">
            <div class="boss-name">${esc(b.boss_zh)} <small>${esc(b.boss_en)}</small></div>
            <div class="boss-meta">${b.boss_form ? `<span class="tag tag-form">${esc(b.boss_form)}</span>` : ''}${b.boss_ja ? `<span class="tag tag-ja">${esc(b.boss_ja)}</span>` : ''}${elem}${b.wiki_taxonomy ? `<span class="tag tag-wiki" title="分类体系取自 gbf.wiki Raid Navigation（标准/高难 · 系列 · 星级），非本站自拟">wiki: ${esc((b.wiki_taxonomy.tier === 'Event' ? '活动' : b.wiki_taxonomy.tier === 'Standard' ? '标准 Raid' : '高难 Raid'))}${b.wiki_taxonomy.family ? ' · ' + esc(b.wiki_taxonomy.family) : ''}${b.wiki_taxonomy.star ? ' · ' + esc(b.wiki_taxonomy.star) + '★' : ''}</span>` : ''}${srcs ? `<span class="tag">来源:${esc(srcs)}</span>` : `<span class="tag tag-no-data">配队未收录</span>`}<span class="tag">${esc(b.boss_id)}</span></div>
          </div>
          <div class="boss-count">${b.setups.length} 套</div>
          <div class="boss-arrow">${open ? '收起' : '展开'}</div>
        </div>
        <div class="boss-body" data-body="${b.boss_id}">${open ? bossBodyHTML(b) : '<div class="lazy-hint">展开后加载编成面板…</div>'}</div>
      </div>`;
    }).join('');
    $('#bossList').innerHTML = html;
    BOSS_FILTERED = {};
    bosses.forEach(b => { BOSS_FILTERED[b.boss_id] = b; });
    updateCompareBtn();
  }
  let BOSS_FILTERED = {};

  /* ---------- 悬浮替换浮层 ---------- */
  let hoverTimer = null, hoverEl = null;
  function altRowsForTip(alts, kind) {
    // 红线：悬浮/弹窗只展示原站明确（source=site）的替代，且每条带图标
    if (!alts || !alts.length) return '';
    const site = alts.filter(a => a.source !== 'inferred');
    const rowHTML = a => `<div class="tip-alt">
        <div class="tip-alt-name"><span class="tip-alt-ico">${altIconHTML(kind, a.name, a.name_zh)}</span><span class="tip-alt-txt">${esc(a.name_zh || a.name)}${a.name_zh ? ` <small>${esc(a.name)}</small>` : ''}
          <span class="alt-tag">原站明确</span></span></div>
        <div class="tip-alt-reason">${trText(a.reason || '')}</div>
        ${kind === 'weapon' ? `<div class="tip-alt-obtain"><b>获得方式：</b>${obtainInline(a.name)}</div>` : ''}
      </div>`;
    return site.map(rowHTML).join('');
  }
  function tipHTMLFor(target) {
    if (target.dataset.hoverChar) {
      const [sid, idx] = target.dataset.hoverChar.split('|');
      const s = SETUP_MAP[sid]; if (!s) return '';
      const c = s.characters[+idx]; if (!c) return '';
      const zh = c.name_zh || charZh(c.name);
      const alts = (c.alternatives || []).filter(a => a.source !== 'inferred');
      return `<div class="tip-head"><span class="tip-head-ico">${altIconHTML('char', c.name, zh)}</span><span class="tip-title">${esc(zh)}</span> <small>${esc(c.name)}</small>${c.is_core ? '<span class="tip-core">核心</span>' : ''}</div>
        <div class="tip-sub">点击卡片可查看：加点建议 / 遗物 / 提示</div>
        <div class="tip-sec">可替换角色建议 ${alts.length ? '' : '（原攻略未列出）'}</div>
        ${alts.length ? altRowsForTip(alts, 'char') : '<div class="tip-none">原攻略未列出该角色的替换建议；按红线不额外推断新替换。</div>'}`;
    }
    if (target.dataset.hoverWeapon) {
      const [sid, idx] = target.dataset.hoverWeapon.split('|');
      const s = SETUP_MAP[sid]; if (!s) return '';
      const w = s.weapon_grid[+idx]; if (!w) return '';
      const zh = weaponZh(w.name, w) || w.name;
      const alts = (w.alternatives || []).filter(a => a.source !== 'inferred');
      return `<div class="tip-head"><span class="tip-head-ico">${altIconHTML('weapon', w.name, zh)}</span><span class="tip-title">${esc(zh)}</span> <small>${esc(w.name)}</small>${w.is_core ? '<span class="tip-core">核心</span>' : ''}${w.count > 1 ? `<span class="tip-cnt">×${w.count}</span>` : ''}</div>
        <div class="tip-sub">${skillText(w.skills || '')}</div>
        <div class="tip-obtain"><b>获得方式：</b>${obtainInline(w.name)}</div>
        <div class="tip-sec">可替换武器建议 ${alts.length ? '' : '（原攻略未列出）'}</div>
        ${alts.length ? altRowsForTip(alts, 'weapon') : '<div class="tip-none">原攻略未列出该武器的替换建议；按红线不额外推断新替换。</div>'}`;
    }
    if (target.dataset.hoverSummon) {
      const raw = target.dataset.hoverSummon;
      const info = summonInfo(raw);
      const zh = info.zh || raw;
      return `<div class="tip-head"><span class="tip-head-ico">${altIconHTML('summon', raw, zh)}</span><span class="tip-title">${esc(zh)}</span> <small>${esc(raw)}</small></div>
        <div class="tip-sec">召唤石替换建议</div>
        <div class="tip-none">所给攻略站（gbfguide / kamigame）未列出召唤石的下位替代方案；按红线不自行推断。可在下方“名词对照表”核对名称与图标。</div>`;
    }
    return '';
  }
  function showTip(html, el) {
    if (!html) return;
    const tip = $('#hoverTip');
    tip.innerHTML = html;
    tip.style.display = 'block';
    const r = el.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = r.left, y = r.bottom + 8;
    if (x + tw > window.innerWidth - 10) x = window.innerWidth - tw - 10;
    if (x < 10) x = 10;
    if (y + th > window.innerHeight - 10) y = r.top - th - 8;
    if (y < 10) y = 10;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }
  function hideTip() {
    const tip = $('#hoverTip');
    if (tip) tip.style.display = 'none';
    hoverEl = null;
  }
  function findHoverTarget(node) {
    return node && node.closest ? node.closest('[data-hover-char],[data-hover-weapon],[data-hover-summon]') : null;
  }

  /* ---------- 弹窗基础 ---------- */
  function openModal(title, html, wide) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    const box = $('#modal .modal-box');
    if (box) box.classList.toggle('modal-wide', !!wide);
    $('#modal').style.display = 'flex';
    $('#modalBody').scrollTop = 0;
  }
  function closeModal() { $('#modal').style.display = 'none'; }

  /* ---------- 角色弹窗：三 Tab ---------- */
  function lbPaneHTML(name, info) {
    const gw = info.gw;
    if (!gw) return `<div class="empty-note">gamewith 未收录该角色页（多为合体角色 / 联动角色 / 旧页面未收录），暂无加点建议资料。</div>`;
    if (!gw.variants || !gw.variants.length) {
      return `<div class="empty-note">gamewith 该角色页没有「オススメの振り方」加点网格画面，说明该角色的加点建议尚未发布。按约定：不显示、不推断、不生成空网格。
        <div class="note-link"><a href="${esc(gw.url)}" target="_blank" rel="noopener">查看 gamewith 角色页</a></div></div>`;
    }
    const vars = gw.variants;
    const renderVar = (v, i) => {
      const cells = (v.cells || []).map(c => {
        const on = c.s > 0, st = Math.max(0, Math.min(3, c.s || 0));
        return `<div class="lb-cell ${on ? 'on' : ''}">
          <div class="lb-ico"><img src="${esc(lbIcon(c.h))}" alt="${esc(c.zh || '')}" loading="lazy" onerror="this.parentNode.classList.add('noimg')"></div>
          <div class="lb-stars" title="${st ? '推荐投入 ' + st + ' 点' : '不推荐投入'}">${'<i class="on"></i>'.repeat(st)}${'<i></i>'.repeat(3 - st)}</div>
          <div class="lb-name">${esc(c.zh || '词条名待核对')}</div>
          <div class="lb-ja">${esc(c.ja || '')}</div>
        </div>`;
      }).join('');
      return `<div class="lb-variant" data-variant="${i}" ${i === 0 ? '' : 'style="display:none"'}>
        ${vars.length > 1 ? `<div class="lb-vtitle">方案：${trText(v.title || '推荐加点')}</div>` : ''}
        <div class="lb-meta">強化数：<b>${v.points != null ? v.points : '—'}</b> <span class="muted">（来源 gamewith；实心圆=推荐投入点数，空心圆=不推荐）</span></div>
        <div class="lb-grid">${cells}</div>
        ${v.comment_ja ? `<div class="ja-box"><div class="ja-title">加点思路解说（中文机翻）</div><div class="ja-text">${trBlock(v.comment_ja)}</div></div>` : ''}
        ${v.after_ja ? `<div class="ja-box"><div class="ja-title">之后继续投入的 LB 候选（中文机翻）</div><div class="ja-text">${trBlock(v.after_ja)}</div></div>` : ''}
      </div>`;
    };
    const tabs = vars.length > 1
      ? `<div class="lb-vtabs">${vars.map((v, i) => `<button type="button" class="lb-vtab ${i === 0 ? 'active' : ''}" data-lb-vtab="${i}">${esc(trOf(v.title) || v.title || ('方案 ' + (i + 1)))}</button>`).join('')}</div>`
      : '';
    return `${tabs}${vars.map(renderVar).join('')}
      <div class="pane-src">来源：<a href="${esc(gw.url)}" target="_blank" rel="noopener">gamewith · ${esc(gw.gw_name || '')}</a>　中文为机翻，点击「原文」查看日文原文；未改写、未推断。</div>`;
  }
  function relicPaneHTML() {
    return `<div class="empty-note">已核对 gbfguide / kamigame / 灰机 wiki / gamewith：<b>目前均无逐角色的遗物词条推荐</b>。按红线（一切指导以所给网站资料为准）本站不自行编造“某角色适合某词条”。</div>
      <div class="relic-box">
        <div class="rb-title">遗物通用机制（来源：gbf.wiki · Artifacts）</div>
        <ul>
          <li>遗物（Artifacts）于 2025-03-10 实装。</li>
          <li>每名角色对应 1 件专属遗物，属性与得意武器与角色一致。</li>
          <li>每件遗物有 4 个词条槽：2 × Group I + 1 × Group II + 1 × Group III。</li>
          <li>主角不能装备遗物。</li>
          <li>词条为条件触发类效果（需满足条件才生效）。</li>
        </ul>
        <div class="rb-src">来源：<a href="https://gbf.wiki/Artifacts" target="_blank" rel="noopener">gbf.wiki · Artifacts</a>　（通用机制，不是该角色专属推荐）</div>
      </div>
      <div class="pane-src">待来源站发布逐角色遗物推荐后，再按站点资料补充。</div>`;
  }
  function listBlock(title, items, cls) {
    if (!items || !items.length) return '';
    return `<div class="tp-block ${cls || ''}"><div class="tp-title">${esc(title)}</div>
      ${items.map(it => `<div class="tp-item"><div class="tp-item-t">${trText(it.t)}</div>${it.d ? `<div class="tp-item-d">${trText(it.d)}</div>` : ''}</div>`).join('')}</div>`;
  }
  function synIcons(kind, name) {
    if (kind === 'jobs') {
      const j = JOB_BY_JP[name];
      if (j && j.icon) return `<img class="syn-ico job" src="${esc(j.icon)}" alt="${esc(name)}">`;
      return '<span class="syn-ico-ph">职</span>';
    }
    if (kind === 'chars') {
      const n = GW2NAME[name];
      const sm = n ? charSmall(n) : '';
      if (sm) return `<img class="syn-ico" src="${esc(sm)}" alt="${esc(name)}">`;
      return '<span class="syn-ico-ph">角</span>';
    }
    return '<span class="syn-ico-ph">武</span>';
  }
  function synBlock(gw) {
    const syn = gw.synergy || {};
    const blocks = [];
    const synName = (kind, name) => {
      if (kind === 'jobs') { const j = JOB_BY_JP[name]; if (j && j.zh) return { zh: j.zh, orig: (j.name || name), mt: !!j.mt }; }
      if (kind === 'chars') { const n = GW2NAME[name]; if (n) { const z = charZh(n); if (z && z !== name) return { zh: z, orig: name }; } }
      const z = trOf(name);
      if (z && z !== name) return { zh: z, orig: name };
      return { zh: name, orig: '' };
    };
    [['jobs', '相性好的职业', 'jobs'], ['chars', '相性好的角色', 'chars'], ['weapons', '相性好的武器', 'weapons']].forEach(([k, title, kind]) => {
      const arr = syn[k];
      if (!arr || !arr.length) return;
      blocks.push(`<div class="tp-block"><div class="tp-title">${title}</div>
        ${arr.map(x => { const nm = synName(kind, x.name); return `<div class="syn-row" data-char-click="${kind === 'chars' && GW2NAME[x.name] ? esc(GW2NAME[x.name]) : ''}">
          ${synIcons(kind, x.name)}<div class="syn-body"><b>${esc(nm.zh)}</b>${nm.orig ? ` <small class="syn-orig">${esc(nm.orig)}</small>` : ''}${nm.mt ? ' <span class="mt-tag">机翻</span>' : ''}${x.note ? `<div class="syn-note">${trText(x.note)}</div>` : ''}</div></div>`; }).join('')}</div>`);
    });
    return blocks.join('');
  }
  function ringBlock(gw) {
    if (!gw.ring || !gw.ring.values) return `<div class="tp-block"><div class="tp-title">戒指 / 耳饰 / 觉醒类型</div><div class="tp-none">gamewith 该角色页未列出戒指/耳饰/觉醒推荐。</div></div>`;
    const mapZh = (CDB.meta && CDB.meta.ring_zh) || {};
    const rows = Object.keys(gw.ring.values).map(k => `<tr><th>${esc(mapZh[k] || k)}</th><td>${trText(gw.ring.values[k])}</td></tr>`).join('');
    return `<div class="tp-block"><div class="tp-title">戒指 / 耳饰 / 觉醒类型 <span class="tp-src-tag">gamewith</span></div>
      <table class="ring-table"><tbody>${rows}</tbody></table>
      ${gw.ring.note ? `<div class="ring-note">${trText(gw.ring.note)}</div>` : ''}</div>`;
  }
  function tipsPaneHTML(info, name) {
    const gw = info.gw;
    const wr = name ? gbfRating(name) : null;
    if (!gw) return `<div class="empty-note">gamewith 未收录该角色页，暂无评价与提示资料。${wr ? `<br>gbf.wiki 评分表评分：<b>${esc(wr.score)}/10</b>（来源：gbf.wiki《Character Tier List/Gamewith/Ratings》）` : (gbfRatingRaw(name) ? '<br>gbf.wiki 评分表中有该角色行，但该行评分栏为空（表中未给分）。' : '')}</div>`;
    const hasScore = gw.score != null && gw.score !== '';
    const role = gw.role_zh || gw.role || '';
    const reasons = (gw.reasons || []).map(r => `<li>${trText(r)}</li>`).join('');
    const scoreHTML = hasScore
      ? `<div class="score-big" title="来源：gamewith 角色页評価点">${esc(String(gw.score))}<small>/10</small><span class="sb-src">gamewith 角色页</span></div>`
      : '';
    const wrRow = gbfRatingRaw(name);
    const wikiScoreHTML = wr
      ? `<div class="tp-wiki-score">gbf.wiki 评分：<b>${esc(wr.score)}/10</b> <small>（来源：gbf.wiki《Character Tier List/Gamewith/Ratings》${wr.title && wr.title !== name ? '，评分表页名：' + esc(wr.title) : ''}）</small></div>`
      : (wrRow ? `<div class="tp-wiki-score is-na">gbf.wiki 评分：<b>表中未给分</b> <small>（评分表有该角色行「${esc(wrRow.t || name)}」，但 rating 栏为空；来源：gbf.wiki《Character Tier List/Gamewith/Ratings》）</small></div>` : '');
    const roleHTML = role ? `<div class="tp-role">定位：<b>${esc(role)}</b>${gw.role ? ` <small>${esc(gw.role)}</small>` : ''}</div>` : '';
    const naHTML = !hasScore ? '<div class="tp-role tp-na">gamewith 该角色页未给出数值评分（旧版页面），以下为页面列出的强项与综合评价。</div>' : '';
    return `<div class="tp-overview">
        ${scoreHTML}
        <div class="tp-ov-body">
          ${roleHTML}${naHTML}${wikiScoreHTML}
          ${reasons ? `<ul class="tp-reasons">${reasons}</ul>` : ''}
          ${gw.role_zh ? '<div class="tp-note">定位中文为对照翻译，括号内为 gamewith 原文（日文）。</div>' : ''}
        </div>
      </div>
      ${listBlock('强项（強い点）', gw.strong, '')}
      ${listBlock('综合评价（総合評価）', gw.summary, '')}
      ${synBlock(gw)}
      ${ringBlock(gw)}
      <div class="pane-src">来源：<a href="${esc(gw.url)}" target="_blank" rel="noopener">gamewith · ${esc(gw.gw_name || '')}</a>　中文为机翻（点击「原文」查看日文原文），未改写。</div>`;
  }
  function charScoresHTML(name, info) {
    const wr = gbfRating(name), wrRow = gbfRatingRaw(name);
    const gws = info.gw && info.gw.score != null && info.gw.score !== '' ? String(info.gw.score) : '';
    const wikiTip = wr
      ? `来源：gbf.wiki《Character Tier List/Gamewith/Ratings》（对应评分表页名：${wr.title}）；数值原样抄录，未改写。`
      : (wrRow
        ? `来源：gbf.wiki《Character Tier List/Gamewith/Ratings》评分表有该角色行（页名：${wrRow.t || name}），但该行 rating 栏为空，表中未给出数值评分。`
        : '来源：gbf.wiki《Character Tier List/Gamewith/Ratings》评分表中没有该角色的评分行。');
    const gwTip = gws
      ? `来源：gamewith 角色页${info.gw && info.gw.gw_name ? '（' + info.gw.gw_name + '）' : ''}的評価点；数值原样抄录。`
      : '来源：gamewith 角色页未给出数值评分（旧版页面或未收录）。';
    return `<div class="cm-scores" aria-label="两个来源的角色评分">
      <div class="cm-score-box wiki ${wr ? '' : 'na'}" title="${esc(wikiTip)}">
        <span class="cs-src">gbf.wiki</span>
        <span class="cs-val">${wr ? `${esc(wr.score)}<small>/10</small>` : '无评分'}</span>
        <span class="cs-note">${wr ? 'Gamewith Ratings 表' : (wrRow ? '表内未给分' : '评分表未收录')}</span>
      </div>
      <div class="cm-score-box gw ${gws ? '' : 'na'}" title="${esc(gwTip)}">
        <span class="cs-src">gamewith</span>
        <span class="cs-val">${gws ? `${esc(gws)}<small>/10</small>` : '无评分'}</span>
        <span class="cs-note">${gws ? '角色页评分' : '角色页未给分'}</span>
      </div>
    </div>`;
  }
  function openCharModal(name) {
    const info = charInfo(name);
    const zh = charZh(name);
    if (!info || (!info.gw && !info.small)) { openModal('角色', `<div class="empty-note">未找到角色资料：${esc(name)}</div>`); return; }
    const portrait = charPortrait(name), sm = charSmall(name);
    const head = `<div class="cm-head">
        <div class="cm-art">${portrait ? `<img src="${esc(portrait)}" alt="${esc(zh)}">` : (sm ? `<img class="is-small" src="${esc(sm)}" alt="${esc(zh)}">` : `<div class="cm-ph">${esc(zh.slice(0, 1))}</div>`)}</div>
        <div class="cm-info">
          <div class="cm-name">${esc(zh)} ${elOrb(info.el)} ${info.rarity ? `<span class="cm-rarity">${esc(info.rarity)}</span>` : ''}</div>
          <div class="cm-en">${esc(name)}${info.gw && info.gw.gw_name ? ` · gamewith：${esc(info.gw.gw_name)}` : ''}</div>
          <div class="cm-hint">点击下方标签切换：加点建议 / 遗物 / 提示。数据均来自所给攻略站，未推断。</div>
        </div>
        ${charScoresHTML(name, info)}
      </div>`;
    const body = `${head}
      <div class="cm-tabs">
        <button type="button" class="cm-tab active" data-cm-tab="lb">加点建议</button>
        <button type="button" class="cm-tab" data-cm-tab="relic">遗物</button>
        <button type="button" class="cm-tab" data-cm-tab="tips">提示</button>
      </div>
      <div class="cm-pane" data-cm-pane="lb">${lbPaneHTML(name, info)}</div>
      <div class="cm-pane" data-cm-pane="relic" style="display:none">${relicPaneHTML()}</div>
      <div class="cm-pane" data-cm-pane="tips" style="display:none">${tipsPaneHTML(info, name)}</div>`;
    openModal(`角色 · ${zh}`, body, true);
    $$('#modalBody [data-cm-tab]').forEach(btn => btn.addEventListener('click', () => {
      const k = btn.dataset.cmTab;
      $$('#modalBody [data-cm-tab]').forEach(x => x.classList.toggle('active', x === btn));
      $$('#modalBody [data-cm-pane]').forEach(p => { p.style.display = p.dataset.cmPane === k ? 'block' : 'none'; });
    }));
    $$('#modalBody [data-lb-vtab]').forEach(btn => btn.addEventListener('click', () => {
      const i = btn.dataset.lbVtab;
      $$('#modalBody [data-lb-vtab]').forEach(x => x.classList.toggle('active', x === btn));
      $$('#modalBody [data-variant]').forEach(v => { v.style.display = v.dataset.variant === i ? 'block' : 'none'; });
    }));
    $$('#modalBody [data-char-click]').forEach(el => el.addEventListener('click', e => {
      if (el.dataset.charClick) { e.stopPropagation(); openCharModal(el.dataset.charClick); }
    }));
  }

  /* ---------- 主角推荐加点：职业大师等级（マスターレベル，gamewith） ---------- */
  function masteryHTML(s) {
    const j = jobOf(s);
    const meta = JOB_MST.meta || {};
    const srcLine = `<div class="pane-src">来源：<a href="${esc(meta.source || '')}" target="_blank" rel="noopener">gamewith · ${esc(meta.title || 'マスターレベル')}</a>　中文为机翻，点击「原文」查看日文原文；未改写、未推断。</div>`;
    if (!j.info) return `<div class="mst-box"><div class="mst-head"><b>主角推荐加点（职业强化）</b></div><div class="tp-none">原攻略未写明该套配队的职业${j.raw ? `（原文：${esc(j.raw)}）` : ''}，无法对应 gamewith 的职业「マスターレベル」资料；按红线不推断。</div>${srcLine}</div>`;
    const jobKey = j.canon || j.info.name;
    const m = (JOB_MST.jobs || {})[jobKey] || (JOB_MST.jobs || {})[j.info.name] || null;
    const zhJob = j.info.zh || j.info.name;
    const priGrp = m && m.priority ? ((JOB_MST.priority || {}).groups || []).find(g => g.key === m.priority) : null;
    const priEntry = priGrp ? (priGrp.jobs || []).find(x => x.name === jobKey || x.name === j.info.name) : null;
    const priHTML = priEntry
      ? `<div class="mst-pri is-${esc(m.priority)}"><b>gamewith 推荐优先度：</b>${m.priority === 'high' ? '强化收益特别大的职业（优先练）' : '高难 / 单人常用时优先候选'}<div class="mst-pri-desc">${trText(priEntry.desc)}</div></div>`
      : `<div class="mst-pri is-none">gamewith 的「强化收益特别大 / 高难优先」名单里没有该职业；其强化内容仍列在下方。</div>`;
    const cards = m ? `<div class="mst-grid">
        <div class="mst-card lv30stat"><div class="mst-k">Lv30 累计属性强化</div><div class="mst-v">${m.lv30_stats ? trText(m.lv30_stats) : '<span class="mst-na">gamewith 未列出</span>'}</div><div class="mst-t">Lv1~30 每升 1 级按职业自动增加属性（无需分配点数）</div></div>
        <div class="mst-card lv20"><div class="mst-k">Lv20 新支援能力（自动习得）</div><div class="mst-v">${m.lv20_support ? trText(m.lv20_support) : '<span class="mst-na">gamewith 未列出</span>'}</div></div>
        <div class="mst-card lv30skill"><div class="mst-k">Lv30 一技能强化</div><div class="mst-v">${m.lv30_skill ? trText(m.lv30_skill) : '<span class="mst-na">gamewith 未列出</span>'}</div></div>
      </div>` : `<div class="tp-none">gamewith 的「マスターレベル毎のジョブ別強化内容」表中没有解析到「${esc(zhJob)}」这一职业（该表只收录 Class IV / EX2 职业）。</div>`;
    const tips = ((JOB_MST.priority || {}).tips || []).map(t => `<li>${trText(t.text)}</li>`).join('');
    const C5ZH = { 'ヴァイキング': '维京', 'パラディン': '圣骑士', 'マナダイバー': '魔导潜士', 'パナケイア': '帕纳刻亚' };
    const class5 = ((JOB_MST || {}).class5 || []).map(c => `<li><b>${esc(C5ZH[c.target] || trOf(c.target) || c.target)}</b>（${esc(c.target)}） ← ${(c.from || []).map(x => trText(x)).join(' + ')}</li>`).join('');
    const overview = ((JOB_MST || {}).overview || []).map(x => `<li>${trText(x)}</li>`).join('');
    const unlock = ((JOB_MST || {}).unlock || []).map(x => `<li>${trText(x)}</li>`).join('');
    return `<div class="mst-box">
      <div class="mst-head"><b>推荐加点 · 职业大师等级（マスターレベル）</b><span class="tp-src-tag">gamewith</span><span class="mst-job">当前职业：${esc(zhJob)}${j.info.name && j.info.name !== zhJob ? ` · ${esc(j.info.name)}` : ''}</span></div>
      <div class="mst-note">主角与角色不同：主角没有角色「LB 加点」网格。游戏内主角的加点对应职业「マスターレベル」——练级自动加属性（Lv1~30），Lv20 习得新支援能力，Lv30 强化一技能。以下为 gamewith 实际刊载的该职业技能强化内容与优先度，未改写、未推断。</div>
      ${priHTML}
      ${cards}
      <details class="mst-more"><summary>大师等级系统说明 / 优先练级要点 / Class V 前置（gamewith）</summary>
        ${overview ? `<div class="mst-sub">系统概要</div><ul class="mst-list">${overview}</ul>` : ''}
        ${unlock ? `<div class="mst-sub">解放条件</div><ul class="mst-list">${unlock}</ul>` : ''}
        ${tips ? `<div class="mst-sub">优先练级的要点</div><ul class="mst-list">${tips}</ul>` : ''}
        ${class5 ? `<div class="mst-sub">Class V 取得所需大师等级的职业</div><ul class="mst-list">${class5}</ul>` : ''}
        <div class="mst-sub">Lv1 → Lv30 所需经验合计：${esc((JOB_MST || {}).exp_total || '—')}</div>
      </details>
      ${srcLine}
    </div>`;
  }

  /* ---------- 职业 / 武器 / 召唤石 弹窗 ---------- */
  function openJobModal(setupId) {
    const s = SETUP_MAP[setupId]; if (!s) return;
    const j = jobOf(s);
    if (!j.info) {
      openModal('主角职业', `<div class="empty-note">原攻略未写明该套配队的职业${j.raw ? `（原文：${esc(j.raw)}）` : ''}，没有职业图标与技能资料，按红线不推断。</div>`);
      return;
    }
    const info = j.info;
    const core = info.skills.filter(x => x.core), extra = info.skills.filter(x => !x.core);
    const rows = list => list.map(sk => `<div class="job-skill-row">
        <span class="sk-ico"><img src="${esc(sk.icon)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('noimg')"></span>
        <div class="js-body"><b>${esc(sk.zh || sk.ja || sk.en)}</b>${sk.mt ? ' <span class="alt-tag alt-tag-infer" title="无中文 wiki 对照，为机器翻译">机翻</span>' : ''}${sk.zh ? '' : ' <span class="alt-tag alt-tag-infer">无中文 wiki 对照</span>'}
          <div class="js-sub">${esc(sk.en || '')}${sk.ja ? ' / ' + esc(sk.ja) : ''}${sk.obtain ? ' · 习得：' + esc(sk.obtain) : ''}</div></div>
      </div>`).join('');
    const html = `<div class="job-modal-head">
        ${info.icon ? `<img class="job-modal-ico" src="${esc(info.icon)}" alt="">` : '<span class="job-modal-ph">?</span>'}
        <div><div class="jm-name">${esc(info.zh || info.name)}${info.mt ? ' <span class="mt-tag">机翻</span>' : ''} <small>${esc(info.name)}${info.jpname ? ' / ' + esc(info.jpname) : ''}</small></div>
        <div class="jm-src">职业中文名：灰机 wiki《职业目录》；技能：<a href="${esc(info.source_url)}" target="_blank" rel="noopener">gbf.wiki 职业页</a></div></div>
      </div>
      ${masteryHTML(s)}
      <div class="tp-title">职业自带主动技能</div>
      ${rows(core) || '<div class="tp-none">未解析到主动技能</div>'}
      ${extra.length ? `<div class="tp-title" style="margin-top:12px">进阶 / 追加技能</div>${rows(extra)}` : ''}
      <div class="pane-src">EX 技能：所给攻略站未提供逐套 EX 技能推荐，按红线不推断。</div>`;
    openModal(`主角职业 · ${info.zh || info.name}`, html);
  }
  function openWeaponModal(sid, idx) {
    const s = SETUP_MAP[sid]; if (!s) return;
    const w = s.weapon_grid[idx]; if (!w) return;
    const zh = weaponZh(w.name, w) || w.name;
    const html = `<div class="item-modal-head">
        <div class="item-img">${weaponFrame(w.name, zh, 'sz-modal')}</div>
        <div><div class="im-name">${esc(zh)} <small>${esc(w.name)}</small></div>
          <div class="im-meta">${w.is_core ? '<span class="alt-tag">核心</span>' : ''} <span class="cnt-badge">×${w.count}</span></div>
          ${w.skills ? `<div class="skill-txt">技能：${skillText(w.skills)}</div>` : ''}</div>
      </div>
      ${obtainHTML(w.name)}
      <div class="tp-title">可替换武器建议</div>
      ${(w.alternatives || []).some(a => a.source !== 'inferred')
        ? altListHTML(w.alternatives, 'weapon')
        : '<div class="tip-none">原攻略未列出该武器的替换建议；按红线不额外推断。</div>'}
      <div class="pane-src">来源：<a href="${esc(s.source_url)}" target="_blank" rel="noopener">${esc(s.source_label)} 原文</a></div>`;
    openModal(`武器 · ${zh}`, html);
  }
  function openSummonModal(raw) {
    const info = summonInfo(raw);
    const zh = info.zh || raw;
    const html = `<div class="item-modal-head">
        <div class="item-img">${info.img ? `<img src="${esc(info.img)}" alt="${esc(zh)}">` : '<span class="sum-ph">?</span>'}</div>
        <div><div class="im-name">${esc(zh)} <small>${esc(raw)}</small></div>
          <div class="im-meta">${info.id ? `<span class="cnt-badge">ID ${esc(info.id)}</span>` : ''}</div></div>
      </div>
      <div class="tp-title">召唤石替换建议</div>
      <div class="tip-none">所给攻略站（gbfguide / kamigame）未列出召唤石的下位替代方案；按红线不自行推断。</div>`;
    openModal(`召唤石 · ${zh}`, html);
  }

  /* ---------- 对比面板 ---------- */
  function findSetup(id) { return SETUP_MAP[id] || null; }
  function showCompare() {
    $('#comparePanel').style.display = 'flex';
    const list = [...state.compare].map(findSetup).filter(Boolean);
    $('#compareCount').textContent = `(${list.length})`;
    if (!list.length) { $('#compareBody').innerHTML = '<div class="empty">未选择配队</div>'; return; }
    const rows = [];
    const add = (title, fn) => rows.push(`<tr><th>${title}</th>${list.map(s => `<td>${fn(s)}</td>`).join('')}</tr>`);
    add('Boss', s => `${esc(s.boss_zh)} <small>${esc(s.boss_en)}</small>`);
    add('方案名', s => `<b>${trText(s.setup_name)}</b>`);
    add('来源 / 年份', s => `${esc(s.source_label)}<br>${esc(s.freshness || '—')}<br><a href="${esc(s.source_url)}" target="_blank">原文</a>`);
    add('原站上传 / 更新', s => `${esc(s.guide_published || '未标注')} / ${esc(s.guide_updated || '未标注')}`);
    add('属性 / 风格 / 职业', s => {
      const j = jobOf(s);
      const jzh = j.info ? (j.info.zh || j.info.name) : (s.job || '—');
      return `<div class="cmp-job" data-job-click="${esc(s.id)}" title="主角立绘为姬塔（Djeeta）当前职业立绘；点击查看职业与推荐加点">
          <img class="cmp-mc" src="${esc(jobPortrait(j))}" alt="主角 姬塔（Djeeta）· ${esc(jzh)}">
          <div class="cmp-job-txt"><b>${esc(jzh)}</b><span>${ELEMENT_ZH[s.element] || '—'} / ${styleBadge(s)}${esc(styleMap[s.style] || s.style || '—')}</span></div>
        </div>`;
    });
    add('推荐阵容', s => {
      const hj = jobOf(s), hjzh = hj.info ? (hj.info.zh || hj.info.name) : (s.job || '职业');
      const hero = `<div class="cmp-char is-hero" data-job-click="${esc(s.id)}" title="主角（姬塔 · ${esc(hjzh)}）· 点击查看职业与推荐加点">
          <div class="cmp-char-art"><img src="${esc(jobPortrait(hj))}" alt="主角 姬塔（Djeeta）· ${esc(hjzh)}"></div>
          <div class="cmp-char-name">主角</div></div>`;
      const chars = s.characters.map((c, i) => {
        const zh = c.name_zh || charZh(c.name), p = charPortrait(c.name), sm = charSmall(c.name);
        const art = p ? `<img src="${esc(p)}" alt="${esc(zh)}">` : (sm ? `<img class="is-small" src="${esc(sm)}" alt="${esc(zh)}">` : `<span class="cmp-char-ph">${esc(zh.slice(0, 1))}</span>`);
        return `<div class="cmp-char ${c.is_core ? 'is-core' : ''}" data-char-click="${esc(c.name)}" data-hover-char="${esc(s.id)}|${i}" title="${esc(zh)}${c.name ? '（' + esc(c.name) + '）' : ''}｜点击看加点 / 悬浮看替换">
          <div class="cmp-char-art">${art}${elOrb(charInfo(c.name).el)}${c.is_core ? '<span class="card-star">核心</span>' : ''}</div>
          <div class="cmp-char-name">${esc(zh)}</div></div>`;
      }).join('');
      return `<div class="cmp-team">${hero}${chars}</div>`;
    });
    add('角色替代数', s => explicitAltCount(s.characters));
    add('武器盘', s => {
      const mh = mainhandOf(s);
      return s.weapon_grid.map((w, i) => {
        const zh = weaponZh(w.name, w) || w.name;
        return `<div class="cmp-item ${i === (mh ? mh.idx : -1) ? 'is-main' : ''}" data-weapon-click="${esc(s.id)}|${i}" data-hover-weapon="${esc(s.id)}|${i}" title="${esc(zh)}（${esc(w.name)}）×${w.count}｜点击看获得方式 / 悬浮看替换">
          ${weaponFrame(w.name, zh, 'sz-xs')}<span class="cmp-item-txt">${esc(zh)}${w.count > 1 ? ` <b>×${w.count}</b>` : ''}</span></div>`;
      }).join('') || '—';
    });
    add('武器替代数', s => explicitAltCount(s.weapon_grid));
    add('召唤石', s => (s.summons || []).map(x => {
      const info = summonInfo(x.name), zh = info.zh || x.name;
      return `<div class="cmp-item" data-summon-click="${esc(x.name)}" data-hover-summon="${esc(x.name)}" title="${esc(zh)}｜点击看详情 / 悬浮看替换">
        ${info.img ? `<img class="cmp-sum-ico" src="${esc(info.img)}" alt="${esc(zh)}">` : '<span class="cmp-sum-ph">召唤</span>'}<span class="cmp-item-txt">${esc(zh)}${x.count > 1 ? ` <b>×${x.count}</b>` : ''}</span></div>`;
    }).join('') || '—');
    add('备注', s => s.notes ? trText(s.notes) : '—');
    $('#compareBody').innerHTML = `<table class="cmp-table"><thead><tr><th>对比项</th>${list.map(s => `<th class="cmp-col-title">${esc(s.boss_zh)}<br>${esc((trOf(s.setup_name) || s.setup_name).slice(0, 18))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
  }
  function updateCompareBtn() {
    const b = $('#compareBtn');
    b.textContent = `对比模式（${state.compare.size}）`;
    b.classList.toggle('on', state.compare.size > 0);
  }

  /* ---------- 事件委托 ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    // 译文「原文」切换（在悬浮浮层与弹窗内均可用）
    const trb = t.closest && t.closest('[data-tr-btn]');
    if (trb) {
      const wrap = trb.closest('.tr');
      const orig = wrap && wrap.querySelector('.tr-orig');
      if (orig) {
        const show = orig.hasAttribute('hidden');
        if (show) orig.removeAttribute('hidden'); else orig.setAttribute('hidden', '');
        trb.textContent = show ? '收起原文' : '原文';
        trb.setAttribute('aria-expanded', show ? 'true' : 'false');
      }
      return;
    }
    // 配队标签切换（同一 Boss 下同级标签）
    const stab = t.closest('[data-setup-tab]');
    if (stab) {
      const sid = stab.dataset.setupTab;
      const card = stab.closest('.boss-card');
      const bid = card && card.dataset.boss;
      if (bid && sid && state.activeSetup[bid] !== sid) {
        const b = BOSS_FILTERED[bid] || DATA.bosses.find(x => x.boss_id === bid);
        state.activeSetup[bid] = sid;
        const body = card.querySelector('.boss-body');
        if (b && body) { body.innerHTML = bossBodyHTML(b, sid); body.dataset.loaded = '1'; }
      }
      hideTip();
      return;
    }
    // Boss 展开/收起
    const head = t.closest('[data-toggle]');
    if (head) {
      const id = head.dataset.toggle, card = head.closest('.boss-card');
      const opening = !card.classList.contains('open');
      card.classList.toggle('open');
      const arrow = card.querySelector('.boss-arrow');
      if (arrow) arrow.textContent = opening ? '收起' : '展开';
      if (opening) {
        state.openBosses.add(id);
        const body = card.querySelector('.boss-body');
        if (body && body.dataset.loaded !== '1') {
          const b = BOSS_FILTERED[id] || DATA.bosses.find(x => x.boss_id === id);
          if (b) { body.innerHTML = bossBodyHTML(b); body.dataset.loaded = '1'; }
        }
      } else state.openBosses.delete(id);
      hideTip();
      return;
    }
    // 对比
    const cmp = t.closest('.cmp-btn');
    if (cmp) {
      e.stopPropagation();
      const id = cmp.dataset.cmp;
      if (state.compare.has(id)) state.compare.delete(id); else state.compare.add(id);
      render();
      if (state.compare.size) showCompare();
      return;
    }
    // 视图切换
    const vt = t.closest('[data-view-toggle]');
    if (vt) {
      const sid = vt.dataset.viewToggle;
      const wrap = document.querySelector(`[data-team-wrap="${sid}"]`);
      if (wrap) {
        const grid = wrap.classList.toggle('grid-mode');
        vt.textContent = grid ? '大卡视图' : '网格视图';
      }
      return;
    }
    // 武器展开
    const wg = t.closest('[data-wg-expand]');
    if (wg) {
      const grid = document.querySelector(`[data-wg-grid="${wg.dataset.wgExpand}"]`);
      if (grid) {
        const collapsed = grid.classList.toggle('is-collapsed');
        wg.textContent = collapsed ? `展开 +${grid.querySelectorAll('.wg-extra').length} 件` : '收起';
      }
      return;
    }
    // 角色卡片 -> 角色弹窗
    const cc = t.closest('[data-char-click]');
    if (cc && cc.dataset.charClick) { hideTip(); openCharModal(cc.dataset.charClick); return; }
    // 主角卡 -> 职业弹窗
    const jc = t.closest('[data-job-click]');
    if (jc) { hideTip(); openJobModal(jc.dataset.jobClick); return; }
    // 武器 -> 弹窗
    const wc = t.closest('[data-weapon-click]');
    if (wc) {
      const [sid, idx] = wc.dataset.weaponClick.split('|');
      hideTip(); openWeaponModal(sid, +idx); return;
    }
    // 召唤石 -> 弹窗
    const sc = t.closest('[data-summon-click]');
    if (sc) { hideTip(); openSummonModal(sc.dataset.summonClick); return; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); hideTip(); $('#comparePanel').style.display = 'none'; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-char-click],[data-job-click]')) {
      e.preventDefault(); e.target.click();
    }
  });
  // 悬浮
  document.addEventListener('mouseover', e => {
    const tg = findHoverTarget(e.target);
    if (!tg || tg === hoverEl) return;
    if (hoverTimer) clearTimeout(hoverTimer);
    hoverEl = tg;
    hoverTimer = setTimeout(() => {
      if (hoverEl === tg && document.body.contains(tg)) showTip(tipHTMLFor(tg), tg);
    }, 300);
  });
  document.addEventListener('mouseout', e => {
    const tg = findHoverTarget(e.target);
    if (!tg) return;
    const rt = e.relatedTarget;
    if (rt && rt.closest && rt.closest('#hoverTip')) return; // 移入浮层内（点击「原文」）不隐藏
    const to = rt && findHoverTarget(rt);
    if (to === tg) return;
    if (hoverTimer) clearTimeout(hoverTimer);
    hideTip();
  });
  const tipBox = $('#hoverTip');
  if (tipBox) {
    tipBox.addEventListener('mouseenter', () => { if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; } });
    tipBox.addEventListener('mouseleave', () => hideTip());
  }
  window.addEventListener('scroll', () => { hideTip(); }, true);
  // 关闭弹窗
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalMask').addEventListener('click', closeModal);
  $('#closeCompare').addEventListener('click', () => { $('#comparePanel').style.display = 'none'; });
  $('#clearCompare').addEventListener('click', () => { state.compare.clear(); render(); $('#comparePanel').style.display = 'none'; });

  // 静态筛选
  $('#searchBox').addEventListener('input', e => { state.q = e.target.value; render(); });
  $('#elementFilter').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#elementFilter .chip').forEach(x => x.classList.remove('active')); b.classList.add('active');
    state.el = b.dataset.el; render();
  });
  $('#sourceFilter').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#sourceFilter .chip').forEach(x => x.classList.remove('active')); b.classList.add('active');
    state.src = b.dataset.src; render();
  });
  $('#styleFilter').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#styleFilter .chip').forEach(x => x.classList.remove('active')); b.classList.add('active');
    state.style = b.dataset.style; render();
  });
  $('#sortSel').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('#compareBtn').addEventListener('click', showCompare);

  // 通用替换指南
  $('#openGuide').addEventListener('click', () => {
    const ga = DATA.globalAlternatives || { characters: [], weapons: [], method_notes: [] };
    const ruleRows = rules => rules.map(r => {
      const scope = r.boss_scope === 'all' ? '<span class="badge style">通用</span>' : `<span class="badge style">${esc(r.boss_scope)}</span>`;
      return `<tr><td>${scope}</td><td>${entityHTML(r.original)}</td><td><b>→ ${entityHTML(r.replacement)}</b></td><td>${trText(r.reason)}</td><td><a href="${esc(r.source_url)}" target="_blank">原文</a></td></tr>`;
    }).join('');
    const notes = (ga.method_notes || []).map(n => `<li style="margin:4px 0">${esc(n)}</li>`).join('');
    openModal('通用替换指南（跨配置规则）', `
      <div class="notice-box" style="margin-bottom:12px"><div class="notice-title">替换原则</div><ul style="padding-left:18px;font-size:12px;color:#555">${notes}</ul></div>
      <div class="sec-title">角色替换规则 <span class="cnt">${ga.characters.length} 条</span></div>
      <table class="grid-table"><thead><tr><th>范围</th><th>原角色</th><th>替换为</th><th>理由</th><th>来源</th></tr></thead><tbody>${ruleRows(ga.characters)}</tbody></table>
      <div class="sec-title" style="margin-top:14px">武器替换规则 <span class="cnt">${ga.weapons.length} 条</span></div>
      <table class="grid-table"><thead><tr><th>范围</th><th>原武器</th><th>替换为</th><th>理由</th><th>来源</th></tr></thead><tbody>${ruleRows(ga.weapons)}</tbody></table>
    `, true);
  });

  // 名词对照表（带图标）
  $('#openNames').addEventListener('click', () => {
    const N = window.NAMES_CN || { bosses: [], characters: {}, weapons: {} };
    const bossRows = (DATA.bosses || []).map(b => `<tr><td>${b.icon ? `<img class="nt-ico boss" src="${esc(b.icon)}" alt="" loading="lazy">` : ''}${esc(b.boss_zh)}</td><td>${esc(b.boss_en)}</td><td>${esc((N.bosses || []).find(x => x.en === b.boss_en)?.ja || '')}</td></tr>`).join('');
    const charKeys = Object.keys(CH);
    const charRows = charKeys.map(k => {
      const c = CH[k], sm = charSmall(k);
      return `<tr><td>${sm ? `<img class="nt-ico" src="${esc(sm)}" alt="" loading="lazy">` : ''}${esc(c.zh || '')}</td><td>${esc(k)}</td><td>${c.gw && c.gw.gw_name ? esc(c.gw.gw_name) : ''}</td></tr>`;
    }).join('');
    const wpEntries = Object.keys(IMG.weapons || {});
    const wpRows = wpEntries.map(k => `<tr><td>${(IMG.weapons_framed || {})[k] || IMG.weapons[k] ? `<img class="nt-wico" src="${esc((IMG.weapons_framed || {})[k] || IMG.weapons[k])}" alt="" loading="lazy">` : ''}${esc(WZH[k] || '')}</td><td>${esc(k)}</td></tr>`).join('');
    const sumKeys = Object.keys(SUMS);
    const sumRows = sumKeys.map(k => `<tr><td>${SUMS[k].img ? `<img class="nt-ico" src="${esc(SUMS[k].img)}" alt="" loading="lazy">` : ''}${esc(SUMS[k].zh || '')}</td><td>${esc(k)}</td></tr>`).join('');
    openModal('名词对照表（中文名来自灰机 wiki；带图标）', `
      <div class="nt-note">中文名以灰机 wiki 译名为准，灰机未收录/未查到译名的条目保留原名（英文/日文）。召唤石中文名部分来自灰机 wiki《召唤石》与通用译名，未确认者保留原名。</div>
      <div class="sec-title">Boss 名称 <span class="cnt">${DATA.bosses.length} 条</span></div>
      <table class="grid-table"><thead><tr><th>图标 / 中文</th><th>英文</th><th>日文</th></tr></thead><tbody>${bossRows}</tbody></table>
      <div class="sec-title" style="margin-top:14px">角色名称 <span class="cnt">${charKeys.length} 条</span></div>
      <table class="grid-table"><thead><tr><th>图标 / 中文名</th><th>原名</th><th>gamewith 名</th></tr></thead><tbody>${charRows}</tbody></table>
      <div class="sec-title" style="margin-top:14px">武器名称 <span class="cnt">${wpEntries.length} 条</span></div>
      <table class="grid-table"><thead><tr><th>图标 / 中文名</th><th>原名</th></tr></thead><tbody>${wpRows}</tbody></table>
      <div class="sec-title" style="margin-top:14px">召唤石名称 <span class="cnt">${sumKeys.length} 条</span></div>
      <table class="grid-table"><thead><tr><th>图标 / 中文名</th><th>原名</th></tr></thead><tbody>${sumRows}</tbody></table>
    `, true);
  });

  window.GBF_JUMP_TO_QUERY = function (q) {
    state.q = String(q || '');
    state.el = 'all'; state.src = 'all'; state.style = 'all';
    const sb = document.querySelector('#searchBox'); if (sb) sb.value = state.q;
    Array.from(document.querySelectorAll('#elementFilter .chip')).forEach(x => x.classList.toggle('active', x.dataset.el === 'all'));
    Array.from(document.querySelectorAll('#sourceFilter .chip')).forEach(x => x.classList.toggle('active', x.dataset.src === 'all'));
    Array.from(document.querySelectorAll('#styleFilter .chip')).forEach(x => x.classList.toggle('active', x.dataset.style === 'all'));
    render();
  };

  // 可选：URL 参数深链 / 调试（?boss=id1,id2&char=角色名&tab=lb）
  try {
    const usp = new URLSearchParams(location.search);
    if (usp.get('q')) { state.q = usp.get('q'); $('#searchBox').value = state.q; }
    if (usp.get('el')) state.el = usp.get('el');
    if (usp.get('boss')) usp.get('boss').split(',').forEach(id => state.openBosses.add(id));
  } catch (e) { /* ignore */ }
  render();
  try {
    const usp = new URLSearchParams(location.search);
    if (usp.get('char')) {
      openCharModal(usp.get('char'));
      const tab = usp.get('tab');
      if (tab) { const b = document.querySelector(`#modalBody [data-cm-tab="${tab}"]`); if (b) b.click(); }
    }
    if (usp.get('job')) openJobModal(usp.get('job'));
  } catch (e) { /* ignore */ }
})();
