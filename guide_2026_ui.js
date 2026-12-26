/* ===== 2026 新手进阶提升指引 & 攻略站覆盖审计 UI 控制器（v2：带游戏内图标与可视化图示） ===== */
(function () {
  const G = window.GUIDE_2026;
  const A = window.SITE_AUDIT_2026;
  if (!G) return;

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const STORE_KEY = 'gbf_2026_guide_checks_v1';
  const STAGE_KEY = 'gbf_2026_guide_stage_v1';
  let checks = {};
  try { checks = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { checks = {}; }
  let activeStage = 'mid';
  try { activeStage = localStorage.getItem(STAGE_KEY) || 'mid'; } catch (e) {}
  let activeSubTab = 'roadmap';
  let activeMenuFilter = 'all';

  function saveChecks() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(checks)); } catch (e) {}
  }

  /* ---------- 主导航切换 ---------- */
  function switchMainTab(tab) {
    const valid = ['raids', 'guide', 'audit'].includes(tab) ? tab : 'raids';
    $$('[data-main-tab]').forEach(btn => {
      const on = btn.dataset.mainTab === valid;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const raidEl = $('#raidLayout');
    const guideEl = $('#guide2026Section');
    const auditEl = $('#auditSection');
    if (raidEl) raidEl.style.display = valid === 'raids' ? '' : 'none';
    if (guideEl) guideEl.style.display = valid === 'guide' ? 'block' : 'none';
    if (auditEl) auditEl.style.display = valid === 'audit' ? 'block' : 'none';
    if (valid === 'guide' && guideEl && !guideEl.dataset.rendered) {
      renderGuide();
      guideEl.dataset.rendered = '1';
    }
    if (valid === 'audit' && auditEl && !auditEl.dataset.rendered) {
      renderAudit();
      auditEl.dataset.rendered = '1';
    }
    try {
      const h = valid === 'raids' ? '' : '#' + valid;
      if (location.hash !== h) history.replaceState(null, '', h || location.pathname + location.search);
    } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.GBF_SWITCH_TAB = switchMainTab;

  /* ---------- 游戏内可视化图示生成器 ---------- */
  function diagramHTML(type) {
    if (type === 'weapon_grid') {
      const sub9 = [
        { img: 'assets/weapons_framed/1040317400.jpg', tag: 'M3星醒①' },
        { img: 'assets/weapons_framed/1040317400.jpg', tag: 'M3星醒②' },
        { img: 'assets/weapons_framed/1040317400.jpg', tag: 'M3星醒③' },
        { img: 'assets/weapons_framed/1040026100.jpg', tag: 'M3副武①' },
        { img: 'assets/weapons_framed/1040026100.jpg', tag: 'M3副武②' },
        { img: 'assets/weapons_framed/1040423100.jpg', tag: 'M3法杖①' },
        { img: 'assets/weapons_framed/1040423100.jpg', tag: 'M3法杖②' },
        { img: 'assets/weapons_framed/1040017100.jpg', tag: '方阵终末' },
        { img: 'assets/weapons_framed/1040106700.jpg', tag: '巴武/插件' }
      ];
      const extra3 = [
        { img: 'assets/weapons_framed/1040011900.jpg', tag: 'U武 5★' },
        { img: 'assets/weapons_framed/1040815000.jpg', tag: '世界琴' },
        { img: 'assets/weapons_framed/1040311900.jpg', tag: '真化龙武' }
      ];
      return `
        <div class="g26-diag">
          <div class="g26-diag-title">图示：现代方阵 3.0 标配「10 格常规 + 3 格 Extra」结构示意（火属 3-2-2 范例）</div>
          <div class="g26-wgrid-board">
            <div class="g26-wmh">
              <span class="g26-wtag mh">主手</span>
              <img src="assets/weapons_framed/1040909300.jpg" alt="主手武器" loading="lazy">
              <small>按职业选奥义强的主手</small>
            </div>
            <div class="g26-w9">
              ${sub9.map(w => `<div class="g26-wcell"><img src="${w.img}" alt="${esc(w.tag)}" loading="lazy"><span>${esc(w.tag)}</span></div>`).join('')}
            </div>
            <div class="g26-wex">
              <div class="g26-wex-head">Extra 3 格（高难/沙盒）</div>
              <div class="g26-wex-col">
                ${extra3.map(w => `<div class="g26-wcell is-ex"><img src="${w.img}" alt="${esc(w.tag)}" loading="lazy"><span>${esc(w.tag)}</span></div>`).join('')}
              </div>
            </div>
          </div>
          <div class="g26-conflict-row">
            <div class="g26-conflict-item">
              <img src="assets/weapons_framed/1040017100.jpg" alt="终末">
              <span class="g26-vs">≠</span>
              <img src="assets/weapons_framed/1040011900.jpg" alt="U武">
              <span><b>2 技防撞红线</b>：终末 2 技与 U 武 2 技不可装同种上限插件！</span>
            </div>
            <div class="g26-conflict-item">
              <img src="assets/weapons_framed/1040311900.jpg" alt="龙武">
              <span class="g26-vs">×</span>
              <img src="assets/weapons_framed/1040017100.jpg" alt="终末">
              <span><b>真化前禁同盘</b>：龙武须打完天元「真化」后才能与终末同盘！</span>
            </div>
          </div>
        </div>`;
    }

    if (type === 'char_lb') {
      const lbs = [
        { img: 'assets/lb/29639221.jpg', name: '奥义上限', tip: '优先点满' },
        { img: 'assets/lb/3c3a3377.jpg', name: 'TA 三连率', tip: '平A核心' },
        { img: 'assets/lb/55cfe4dd.jpg', name: '暴击率', tip: '稳定增伤' },
        { img: 'assets/lb/28428b39.jpg', name: '属性攻击', tip: '独立乘区' },
        { img: 'assets/lb/e23a8562.jpg', name: '生命 HP', tip: '高难防暴毙' },
        { img: 'assets/icons/six-dragon-wilnas.png', name: '六龙耳饰', tip: '洗与伤/浑身', boss: true }
      ];
      return `
        <div class="g26-diag">
          <div class="g26-diag-title">图示：角色 LB 核心图标 & 六龙耳饰 / 圣遗物养成检查项</div>
          <div class="g26-icon-strip">
            ${lbs.map(x => `<div class="g26-ico-chip">
              <img class="${x.boss ? 'is-boss' : 'is-lb'}" src="${x.img}" alt="${esc(x.name)}" loading="lazy">
              <div><b>${esc(x.name)}</b><small>${esc(x.tip)}</small></div>
            </div>`).join('')}
          </div>
        </div>`;
    }

    if (type === 'job_tree') {
      const tiers = [
        {
          tier: '① 入门 C4 / EX2',
          jobs: [
            { img: 'assets/mc/jobs/450301.webp', ico: 'assets/jobs/Icon_job_450301.png', name: '遗物破坏者', sub: '1键满奥义' },
            { img: 'assets/mc/jobs/220301.webp', ico: 'assets/jobs/Icon_job_220301.png', name: '剑豪', sub: '奥义轴核心' },
            { img: 'assets/mc/jobs/410301.webp', ico: 'assets/jobs/Icon_job_410301.png', name: '伐木工', sub: '稳健 FA' }
          ]
        },
        {
          tier: '② 进阶 C5 强职',
          jobs: [
            { img: 'assets/mc/jobs/170401.webp', ico: 'assets/jobs/Icon_job_170401.png', name: '夜魔杀手', sub: '2026强推' },
            { img: 'assets/mc/jobs/130401.webp', ico: 'assets/jobs/Icon_job_130401.png', name: '魔导潜士', sub: '万金油输出' },
            { img: 'assets/mc/jobs/110401.webp', ico: 'assets/jobs/Icon_job_110401.png', name: '圣骑士', sub: '高难盾职' },
            { img: 'assets/mc/jobs/150401.webp', ico: 'assets/jobs/Icon_job_150401.png', name: '阴阳师', sub: '解试炼强职' }
          ]
        },
        {
          tier: '③ 2026 起源职业',
          jobs: [
            { img: 'assets/mc/jobs/100501.webp', ico: 'assets/jobs/Icon_job_100501.png', name: '起源斗士', sub: '天元/极法主力' },
            { img: 'assets/mc/jobs/130501.webp', ico: 'assets/jobs/Icon_job_130501.png', name: '起源巫师', sub: '2026-07 新增' },
            { img: 'assets/mc/jobs/190501.webp', ico: 'assets/jobs/Icon_job_190501.png', name: '起源枪兵', sub: '顶阶进化职' }
          ]
        }
      ];
      return `
        <div class="g26-diag">
          <div class="g26-diag-title">图示：主角姬塔职业练级路线（C4/EX2 → C5 → 2026 起源职业）</div>
          <div class="g26-job-flow">
            ${tiers.map(t => `<div class="g26-job-tier">
              <div class="g26-job-tier-hd">${esc(t.tier)}</div>
              <div class="g26-job-cards">
                ${t.jobs.map(j => `<div class="g26-job-mini">
                  <div class="g26-job-art"><img src="${j.img}" alt="${esc(j.name)}" loading="lazy"><img class="g26-job-emblem" src="${j.ico}" alt="" loading="lazy"></div>
                  <b>${esc(j.name)}</b><small>${esc(j.sub)}</small>
                </div>`).join('')}
              </div>
            </div>`).join('')}
          </div>
        </div>`;
    }

    if (type === 'summon_grid') {
      const subs = [
        { img: 'assets/summons/2040408000.jpg', name: '巴布', sub: '驱散穿甲神召' },
        { img: 'assets/summons/2040425000.jpg', name: '000', sub: '解试炼/充能' },
        { img: 'assets/summons/2040433000.jpg', name: '时龙', sub: '多段/回转' },
        { img: 'assets/summons/2040244000.jpg', name: '太阳', sub: '塔罗再动/与伤' }
      ];
      const auras = [
        { img: 'assets/summons/2040306000.jpg', name: '天司召', sub: '突破伤害上限' },
        { img: 'assets/summons/2040347000.jpg', name: '贝利亚/六龙', sub: '固定+3万与伤' }
      ];
      return `
        <div class="g26-diag">
          <div class="g26-diag-title">图示：召唤石「1 主 + 1 友 + 4 副召 + 2 副加护槽」黄金摆法</div>
          <div class="g26-sum-board">
            <div class="g26-sum-grp">
              <div class="g26-sum-hd">主召 & 友召（决定乘区）</div>
              <div class="g26-sum-row">
                <div class="g26-scell main"><img src="assets/summons/2040034000.jpg" alt="方阵主召" loading="lazy"><b>主召：方阵250</b><small>放大3.0盘</small></div>
                <div class="g26-scell"><img src="assets/summons/2040056000.jpg" alt="路西菲尔" loading="lazy"><b>友召：方阵/路</b><small>视副本切换</small></div>
              </div>
            </div>
            <div class="g26-sum-grp">
              <div class="g26-sum-hd">4 格主动副召（战斗可按）</div>
              <div class="g26-sum-row">
                ${subs.map(s => `<div class="g26-scell"><img src="${s.img}" alt="${esc(s.name)}" loading="lazy"><b>${esc(s.name)}</b><small>${esc(s.sub)}</small></div>`).join('')}
              </div>
            </div>
            <div class="g26-sum-grp is-aura">
              <div class="g26-sum-hd">2 格副加护专属槽（被动生效）</div>
              <div class="g26-sum-row">
                ${auras.map(s => `<div class="g26-scell aura"><img src="${s.img}" alt="${esc(s.name)}" loading="lazy"><b>${esc(s.name)}</b><small>${esc(s.sub)}</small></div>`).join('')}
              </div>
            </div>
          </div>
        </div>`;
    }

    if (type === 'eternal_evoker') {
      const picks = [
        { img: 'assets/charsmall/3040039000.jpg', name: '十姐 (艾瑟尔)', tag: '免费十天首选', sub: '后排常驻掉宝' },
        { img: 'assets/charsmall/3040037000.jpg', name: '八爷 (奥克托)', tag: '免费/150推荐', sub: '土奥义核心' },
        { img: 'assets/charsmall/3040168000.jpg', name: '月亮妈 (贤者)', tag: '免费贤者必选', sub: '水队绝对人权' },
        { img: 'assets/charsmall/3040164000.jpg', name: '凯姆 (土贤者)', tag: '高优先贤者', sub: '强力后排/终突' },
        { img: 'assets/charsmall/3040166000.jpg', name: '风老头 (贤者)', tag: '高优先贤者', sub: '风奥义/减伤' },
        { img: 'assets/charsmall/3040034000.jpg', name: '五妹 (1505)', tag: '光高难超限', sub: '有荷鲁斯再冲' },
        { img: 'assets/charsmall/3040035000.jpg', name: '暗六 (1506)', tag: '暗泛用超限', sub: '短长轴通吃' }
      ];
      return `
        <div class="g26-diag">
          <div class="g26-diag-title">图示：2026 十天众 & 十贤者推荐优先级速览</div>
          <div class="g26-pick-row">
            ${picks.map(p => `<div class="g26-pick-card">
              <img src="${p.img}" alt="${esc(p.name)}" loading="lazy">
              <span class="g26-pick-tag">${esc(p.tag)}</span>
              <b>${esc(p.name)}</b>
              <small>${esc(p.sub)}</small>
            </div>`).join('')}
          </div>
        </div>`;
    }

    if (type === 'traps_strip') {
      const items = [
        { img: 'assets/weapons_framed/1040814500.jpg', name: '哈莫尼亚等 LM', sub: '黑钢只喂顶级 LM' },
        { img: 'assets/summons/2040408000.jpg', name: '巴布 / 不可井神召', sub: '金刚晶优先给不可井' },
        { img: 'assets/summons/2040347000.jpg', name: '贝利亚 / 天司 / 六龙', sub: '千万别手滑拆解' },
        { img: 'assets/weapons_framed/1040315100.jpg', name: '150 金月石油武', sub: '萌新切勿急着换' }
      ];
      return `
        <div class="g26-diag">
          <div class="g26-diag-title">图示：这些顶级资源务必锁好，切忌萌新期乱花/误拆</div>
          <div class="g26-icon-strip">
            ${items.map(x => `<div class="g26-ico-chip">
              <img class="is-sq" src="${x.img}" alt="${esc(x.name)}" loading="lazy">
              <div><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></div>
            </div>`).join('')}
          </div>
        </div>`;
    }
    return '';
  }

  /* ---------- 2026 新手指引渲染 ---------- */
  function stageProgress(st) {
    const total = st.checklist.length;
    const done = st.checklist.filter(it => checks[it.id]).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function renderRoadmapPane() {
    const st = G.stages.find(x => x.id === activeStage) || G.stages[0];
    const allItems = G.stages.flatMap(x => x.checklist);
    const totalDone = allItems.filter(it => checks[it.id]).length;
    const totalPct = allItems.length ? Math.round((totalDone / allItems.length) * 100) : 0;
    const curProg = stageProgress(st);

    const stageBtns = G.stages.map(s => {
      const p = stageProgress(s);
      return `<button type="button" class="g26-stage-card ${s.id === st.id ? 'active' : ''}" data-g26-stage="${esc(s.id)}">
        <div class="g26-stage-top">
          <span class="g26-stage-badge">${esc(s.badge)}</span>
          <span class="g26-stage-rank">${esc(s.rank)}</span>
        </div>
        <div class="g26-stage-mid">
          ${s.icon ? `<img class="g26-stage-ico" src="${esc(s.icon)}" alt="" loading="lazy">` : ''}
          <div class="g26-stage-title">${esc(s.title)}</div>
        </div>
        <div class="g26-stage-prog"><div class="g26-bar"><i style="width:${p.pct}%"></i></div><span>${p.done}/${p.total}</span></div>
      </button>`;
    }).join('');

    const showcaseHTML = (st.showcase && st.showcase.length) ? `
      <div class="g26-showcase">
        <div class="g26-diag-title">${esc(st.showcaseTitle || '本阶段核心图标速览')}</div>
        <div class="g26-showcase-row">
          ${st.showcase.map(it => `<div class="g26-sc-item kind-${esc(it.kind || 'weapon')}">
            <img src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy">
            <b>${esc(it.name)}</b>
            <small>${esc(it.sub)}</small>
          </div>`).join('')}
        </div>
      </div>` : '';

    const focusList = st.focusNow.map((f, idx) => `<li><span class="g26-num">${idx + 1}</span><span>${esc(f)}</span></li>`).join('');

    const checkItems = st.checklist.map(it => {
      const on = !!checks[it.id];
      return `<label class="g26-chk-item ${on ? 'is-done' : ''}">
        <input type="checkbox" data-g26-chk="${esc(it.id)}" ${on ? 'checked' : ''}>
        <span class="g26-chk-tag">${esc(it.tag)}</span>
        <span class="g26-chk-txt">${esc(it.text)}</span>
      </label>`;
    }).join('');

    return `
      <div class="g26-overall">
        <div>
          <div class="g26-ov-title">30 秒自测定位：点选你现在的 Rank 阶段，立即查看下一步该做什么</div>
          <div class="g26-ov-sub">下方进度清单自动保存在本地浏览器（localStorage），勾一项少一项迷茫！</div>
        </div>
        <div class="g26-ov-stat">总进度 <b>${totalDone} / ${allItems.length}</b>（${totalPct}%）</div>
      </div>

      <div class="g26-stage-grid">${stageBtns}</div>

      <div class="g26-panel">
        <div class="g26-panel-head">
          <div>
            <span class="g26-stage-badge">${esc(st.badge)} · ${esc(st.rank)}</span>
            <h3>${esc(st.title)}</h3>
            <p class="g26-who">适用人群：${esc(st.who)}</p>
          </div>
          <button type="button" class="g26-jump-btn" data-g26-jump="${esc(st.jumpQuery)}">${esc(st.jumpLabel)} →</button>
        </div>

        ${showcaseHTML}

        <div class="g26-focus-box">
          <div class="g26-box-title">你现在最该先做的 ${st.focusNow.length} 件事</div>
          <ul class="g26-focus-list">${focusList}</ul>
        </div>

        <div class="g26-chk-head">
          <div class="g26-box-title" style="margin:0">阶段自查清单（已完成 ${curProg.done} / ${curProg.total}，${curProg.pct}%）</div>
          <button type="button" class="g26-mini-btn" data-g26-reset-stage="${esc(st.id)}">清空本阶段勾选</button>
        </div>
        <div class="g26-chk-list">${checkItems}</div>
      </div>
    `;
  }

  function renderSystemsPane() {
    return `<div class="g26-sys-stack">${G.systems.map(sys => `
      <article class="g26-sys-card">
        <div class="g26-sys-head">
          <h3>${esc(sys.title)}</h3>
          <span class="g26-sys-badge">${esc(sys.badge)}</span>
        </div>
        <p class="g26-sys-sum">${esc(sys.summary)}</p>
        ${sys.diagramType ? diagramHTML(sys.diagramType) : ''}
        <ul class="g26-sys-list">${sys.points.map(p => `<li>${p}</li>`).join('')}</ul>
      </article>
    `).join('')}</div>`;
  }

  function renderCombatPane() {
    const c = G.combat;
    const teamCards = c.teamFormula.map(x => `
      <div class="g26-role-card">
        <div class="g26-role-visual">
          <span class="g26-role-slot">${esc(x.slot || '')}</span>
          ${x.img ? `<img class="${x.isPortrait ? 'is-port' : 'is-sq'}" src="${esc(x.img)}" alt="${esc(x.role)}" loading="lazy">` : ''}
        </div>
        <div class="g26-role-name">${esc(x.role)}</div>
        ${x.example ? `<div class="g26-role-ex">${esc(x.example)}</div>` : ''}
        <div class="g26-role-desc">${esc(x.desc)}</div>
      </div>
    `).join('');

    const vCards = c.v1v2.map(v => `
      <div class="g26-v-card">
        <div class="g26-v-head">
          ${v.icon ? `<img class="g26-v-ico" src="${esc(v.icon)}" alt="" loading="lazy">` : ''}
          <h4>${esc(v.mode)}</h4>
        </div>
        <ul>${v.rules.map(r => `<li>${r}</li>`).join('')}</ul>
      </div>
    `).join('');

    const ladder = c.bossLadder.map(b => `
      <div class="g26-ladder-row">
        <span class="g26-ladder-step">${esc(b.step)}</span>
        ${b.icon ? `<img class="g26-ladder-ico" src="${esc(b.icon)}" alt="${esc(b.name)}" loading="lazy">` : ''}
        <div class="g26-ladder-main">
          <div class="g26-ladder-top"><b>${esc(b.name)}</b><span class="g26-ladder-goal">目标：${esc(b.goal)}</span></div>
          <div class="g26-ladder-tip">${esc(b.tip)}</div>
        </div>
        <button type="button" class="g26-mini-btn" data-g26-jump="${esc(b.q)}">查配队 →</button>
      </div>
    `).join('');

    const hx = c.hexaCase;
    const hxVisual = `
      <div class="g26-diag g26-hexa-diag">
        <div class="g26-diag-title">图示：光虚诈起源天元 · 实战阵容与核心召唤</div>
        <div class="g26-hexa-row">
          <div class="g26-hexa-group">
            <span class="g26-hexa-lbl">Boss</span>
            <div class="g26-hexa-boss"><img src="${esc(hx.bossIcon)}" alt="天元" loading="lazy"><b>天元六色之理</b><small>9★ 6人协作V2</small></div>
          </div>
          <div class="g26-hexa-group">
            <span class="g26-hexa-lbl">前排 4 人（4C 永动核心）</span>
            <div class="g26-hexa-cards">
              ${(hx.teamIcons || []).map(m => `<div class="g26-hexa-unit">
                <div class="g26-hexa-img ${m.isPortrait ? 'is-port' : ''}"><img src="${esc(m.img)}" alt="${esc(m.name)}" loading="lazy"></div>
                <b>${esc(m.name)}</b><small>${esc(m.sub)}</small>
              </div>`).join('')}
            </div>
          </div>
          <div class="g26-hexa-group">
            <span class="g26-hexa-lbl">关键召唤石</span>
            <div class="g26-hexa-cards">
              ${(hx.summonIcons || []).map(m => `<div class="g26-hexa-unit">
                <div class="g26-hexa-img"><img src="${esc(m.img)}" alt="${esc(m.name)}" loading="lazy"></div>
                <b>${esc(m.name)}</b><small>${esc(m.sub)}</small>
              </div>`).join('')}
            </div>
          </div>
        </div>
      </div>`;

    return `
      <div class="g26-panel">
        <div class="g26-box-title">一、不会配队？记住这套「4+2 通用编队站位图示」</div>
        <div class="g26-role-grid">${teamCards}</div>
      </div>

      <div class="g26-panel">
        <div class="g26-box-title">二、不会打 Boss？3 分钟分清 V1 与 V2 战斗系统</div>
        <div class="g26-v-grid">${vCards}</div>
      </div>

      <div class="g26-panel">
        <div class="g26-box-title">三、该先打哪个 Boss？2026 副本开荒阶梯（带游戏内 Boss 图标）</div>
        <div class="g26-ladder">${ladder}</div>
      </div>

      <div class="g26-panel g26-case-panel">
        <div class="g26-panel-head" style="margin-bottom:10px">
          <div>
            <h3 style="margin:0">${esc(hx.title)}</h3>
            <p class="g26-who" style="margin-top:4px">来源：${esc(hx.source)}</p>
          </div>
          <a class="g26-jump-btn" href="${esc(hx.url)}" target="_blank" rel="noopener">查看 NGA 原帖 →</a>
        </div>
        ${hxVisual}
        <p class="g26-sys-sum">${esc(hx.summary)}</p>
        <ul class="g26-sys-list">${hx.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
      </div>
    `;
  }

  function renderRoutinesPane() {
    const hotspots = G.routines.menuHotspots || [];
    /* 仿 GBF My Page 交互入口位置示意图：点哪个入口，下方立刻高亮/筛选对应日课 */
    const mapHTML = `
      <div class="g26-panel g26-mypage-panel">
        <div class="g26-box-title">游戏主页（My Page）入口位置示意图 — 点任意按钮筛选对应日课，照着点不迷路！</div>
        <div class="g26-mypage-mock">
          <div class="g26-mp-topbar">
            <span>GBF マイページ（主页）</span>
            <button type="button" class="g26-mp-btn is-menu ${activeMenuFilter === 'coop' ? 'active' : ''}" data-g26-menu="coop">
              <b>Menu → 共闘</b><small>右上角进共斗领 50 石</small>
            </button>
          </div>
          <div class="g26-mp-stage">
            <button type="button" class="g26-mp-side ${activeMenuFilter === 'mission' ? 'active' : ''}" data-g26-menu="mission">
              <span class="g26-mp-badge">准镜</span>
              <b>ミッション</b>
              <small>Skyscope 周常100石 / 月常</small>
            </button>
            <button type="button" class="g26-mp-banner ${activeMenuFilter === 'event' ? 'active' : ''}" data-g26-menu="event">
              <span class="g26-mp-badge">活动</span>
              <b>イベントバナー（中部活动横幅）</b>
              <small>每天点这里蹭 5 次救援领 50 宝晶石</small>
            </button>
          </div>
          <div class="g26-mp-dock">
            <button type="button" class="g26-mp-dockbtn is-primary ${activeMenuFilter === 'quest' ? 'active' : ''}" data-g26-menu="quest">
              <b>クエスト (Quest)</b><small>Pro扫荡 / M3自发 / 沙盒月替</small>
            </button>
            <div class="g26-mp-dockbtn is-dim"><b>編成 (Party)</b><small>切普通/Extra盘</small></div>
            <div class="g26-mp-dockbtn is-dim"><b>強化 (Upgrade)</b><small>LB/觉醒/圣遗物</small></div>
            <button type="button" class="g26-mp-dockbtn is-shop ${activeMenuFilter === 'shop' ? 'active' : ''}" data-g26-menu="shop">
              <b>ショップ (Shop)</b><small>每日半红 / 光辉 / 月初必换</small>
            </button>
          </div>
        </div>
        <div class="g26-mp-filters">
          ${hotspots.map(h => `<button type="button" class="g26-mini-btn ${activeMenuFilter === h.key ? 'active' : ''}" data-g26-menu="${esc(h.key)}">${esc(h.jp)} · ${esc(h.zh)}</button>`).join('')}
        </div>
      </div>`;

    const renderStepFlow = steps => {
      if (!steps || !steps.length) return '';
      return `<div class="g26-path-flow">
        ${steps.map((st, idx) => `
          <div class="g26-path-node type-${esc(st.type || 'btn')}">
            <span class="g26-path-step">${idx + 1}</span>
            <div class="g26-path-txt"><b>${esc(st.jp)}</b><small>${esc(st.zh)}</small></div>
          </div>
          ${idx < steps.length - 1 ? '<span class="g26-path-arrow">➜</span>' : ''}
        `).join('')}
      </div>`;
    };

    const block = (key, title, sub, list) => {
      const filtered = activeMenuFilter === 'all' ? list : list.filter(it => it.menu === activeMenuFilter);
      if (!filtered.length) return '';
      const doneCnt = filtered.filter(it => checks[it.id]).length;
      return `
      <div class="g26-panel">
        <div class="g26-chk-head">
          <div><div class="g26-box-title" style="margin:0">${esc(title)} <span style="font-weight:400;font-size:12px;color:#7a6a4a">（已完成 ${doneCnt}/${filtered.length}）</span></div><div class="g26-ov-sub">${esc(sub)}</div></div>
          <button type="button" class="g26-mini-btn" data-g26-reset-routine="${esc(key)}">重置勾选</button>
        </div>
        <div class="g26-rt-list">
          ${filtered.map(it => {
            const on = !!checks[it.id];
            return `<div class="g26-rt-card ${on ? 'is-done' : ''}">
              <label class="g26-rt-top">
                <input type="checkbox" data-g26-chk="${esc(it.id)}" ${on ? 'checked' : ''}>
                ${it.icon ? `<img class="g26-rt-ico-lg" src="${esc(it.icon)}" alt="" loading="lazy">` : ''}
                <div class="g26-rt-meta">
                  <div class="g26-rt-title">${esc(it.title || it.text)}</div>
                  <div class="g26-rt-badges">
                    ${it.reward ? `<span class="g26-rt-reward">奖励：${esc(it.reward)}</span>` : ''}
                    ${it.reset ? `<span class="g26-rt-reset">重置：${esc(it.reset)}</span>` : ''}
                  </div>
                </div>
              </label>
              <div class="g26-rt-body">
                <div class="g26-path-label">怎么点？（游戏内日文按钮 → 中文对照点击路径）</div>
                ${renderStepFlow(it.steps)}
                ${it.tip ? `<div class="g26-rt-tip"><b>实操贴士：</b>${esc(it.tip)}</div>` : ''}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    };

    return `
      ${mapHTML}
      ${block('daily', '每日必做（Daily · 每天 04:00 重置，约 10～20 分钟）', '按下方按钮路径逐个点完即可，善用 Pro 扫荡和发野救援！', G.routines.daily)}
      ${block('weekly', '每周日课（Weekly · 每周一 04:00 重置）', '很多周常打完日常自动达标，切记点进左侧 Mission 手动一键领取！', G.routines.weekly)}
      ${block('monthly', '每月重点（Monthly · 每月 1 日 04:00 重置，含 2026-09 沙盒月替）', '月初 3 分钟扫完商店月限，月中顺手清沙盒月替与 Skyscope 月常。', G.routines.monthly)}
    `;
  }

  function renderResourcesPane() {
    return G.resources.map(grp => `
      <div class="g26-panel">
        <div class="g26-box-title">${esc(grp.cat)}</div>
        <div class="g26-res-list">
          ${grp.items.map(it => `
            <div class="g26-res-card">
              <div class="g26-res-top">
                <h4>${esc(it.title)}</h4>
                <span class="g26-res-date">${esc(it.date)}</span>
              </div>
              <div class="g26-res-author">${esc(it.author)}</div>
              <p class="g26-res-desc">${esc(it.desc)}</p>
              <div class="g26-res-links">
                ${it.links.map(l => `<a class="g26-res-link" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function renderGuide() {
    const root = $('#guide2026Section');
    if (!root) return;
    const subTabs = [
      { id: 'roadmap', label: '① 定位 & 四阶段路线' },
      { id: 'systems', label: '② 系统不会用？图文速通' },
      { id: 'combat', label: '③ 配队 & 打Boss实战' },
      { id: 'routines', label: '④ 每日/周/月日课' },
      { id: 'resources', label: '⑤ 2026 NGA/Wiki/视频库' }
    ];
    let bodyHTML = '';
    if (activeSubTab === 'roadmap') bodyHTML = renderRoadmapPane();
    else if (activeSubTab === 'systems') bodyHTML = renderSystemsPane();
    else if (activeSubTab === 'combat') bodyHTML = renderCombatPane();
    else if (activeSubTab === 'routines') bodyHTML = renderRoutinesPane();
    else bodyHTML = renderResourcesPane();

    root.innerHTML = `
      <div class="g26-wrap">
        <div class="g26-hero">
          <div class="g26-hero-badge">2026 最新图文版 · 游戏内真实图标 + NGA 精华 + GBF Wiki + 视频整合</div>
          <h2>2026 碧蓝幻想新手进阶提升指引</h2>
          <p>${esc(G.intro)}</p>
        </div>
        <div class="g26-subtabs" role="tablist">
          ${subTabs.map(t => `<button type="button" class="g26-subtab ${t.id === activeSubTab ? 'active' : ''}" data-g26-sub="${esc(t.id)}">${esc(t.label)}</button>`).join('')}
        </div>
        <div class="g26-body">${bodyHTML}</div>
      </div>
    `;
  }

  /* ---------- 攻略覆盖审计报告渲染 ---------- */
  function renderAudit() {
    const root = $('#auditSection');
    if (!root || !A) return;
    root.innerHTML = `
      <div class="g26-wrap">
        <div class="g26-hero">
          <div class="g26-hero-badge">数据透明 · 核查时间 ${esc(A.auditedAt)}</div>
          <h2>攻略站完整度与来源覆盖审计报告</h2>
          <p>对照 <code>gbf.wiki/Raids</code> 2026 官方副本导航盒与各攻略源站逐项核验：如实呈现已修复问题、当前完整度与尚未收录的高难/源站缺口，不虚报、不掩饰。</p>
        </div>

        <div class="g26-stat-grid">
          ${A.summary.map(x => `<div class="g26-stat-card"><div class="g26-stat-val">${esc(x.value)}</div><div class="g26-stat-lbl">${esc(x.label)}</div><div class="g26-stat-sub">${esc(x.sub)}</div></div>`).join('')}
        </div>

        <div class="g26-panel">
          <div class="g26-box-title">一、本次审计已立即修复的 6 项问题（2026-12-26）</div>
          <ul class="g26-sys-list">${A.fixedNow.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>

        <div class="g26-panel">
          <div class="g26-box-title">二、对照 gbf.wiki/Raids 2026 导航盒：尚未收录的 Boss 缺口</div>
          <table class="grid-table">
            <thead><tr><th style="width:24%">官方分类</th><th style="width:32%">缺失 Boss</th><th>说明</th></tr></thead>
            <tbody>${A.missingBosses.map(m => `<tr><td><b>${esc(m.tier)}</b></td><td>${esc(m.name)}</td><td>${esc(m.reason)}</td></tr>`).join('')}</tbody>
          </table>
        </div>

        <div class="g26-panel">
          <div class="g26-box-title">三、各攻略来源网站覆盖现状与缺漏</div>
          <table class="grid-table">
            <thead><tr><th style="width:22%">来源站点</th><th style="width:20%">当前收录</th><th>与原站对比的漏录/差异说明</th></tr></thead>
            <tbody>${A.sourceGaps.map(s => `<tr><td><b>${esc(s.site)}</b></td><td>${esc(s.status)}</td><td>${esc(s.gap)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ---------- 事件绑定 ---------- */
  document.addEventListener('click', e => {
    const mt = e.target.closest && e.target.closest('[data-main-tab]');
    if (mt) { switchMainTab(mt.dataset.mainTab); return; }

    const st = e.target.closest && e.target.closest('[data-g26-sub]');
    if (st) { activeSubTab = st.dataset.g26Sub; renderGuide(); return; }

    const sg = e.target.closest && e.target.closest('[data-g26-stage]');
    if (sg) {
      activeStage = sg.dataset.g26Stage;
      try { localStorage.setItem(STAGE_KEY, activeStage); } catch (err) {}
      renderGuide();
      return;
    }

    const jmp = e.target.closest && e.target.closest('[data-g26-jump]');
    if (jmp) {
      const q = jmp.dataset.g26Jump || '';
      switchMainTab('raids');
      if (typeof window.GBF_JUMP_TO_QUERY === 'function') window.GBF_JUMP_TO_QUERY(q);
      return;
    }

    const rs = e.target.closest && e.target.closest('[data-g26-reset-stage]');
    if (rs) {
      const stage = G.stages.find(x => x.id === rs.dataset.g26ResetStage);
      if (stage) {
        stage.checklist.forEach(it => { delete checks[it.id]; });
        saveChecks();
        renderGuide();
      }
      return;
    }

    const rr = e.target.closest && e.target.closest('[data-g26-reset-routine]');
    if (rr) {
      const list = G.routines[rr.dataset.g26ResetRoutine] || [];
      list.forEach(it => { delete checks[it.id]; });
      saveChecks();
      renderGuide();
      return;
    }

    const mf = e.target.closest && e.target.closest('[data-g26-menu]');
    if (mf) {
      const k = mf.dataset.g26Menu || 'all';
      activeMenuFilter = (activeMenuFilter === k && k !== 'all') ? 'all' : k;
      renderGuide();
      return;
    }
  });

  document.addEventListener('change', e => {
    const ck = e.target && e.target.dataset && e.target.dataset.g26Chk;
    if (ck) {
      checks[ck] = !!e.target.checked;
      saveChecks();
      renderGuide();
    }
  });

  const initHash = (location.hash || '').replace(/^#/, '');
  if (initHash === 'guide' || initHash === 'audit') {
    switchMainTab(initHash);
  }
})();
