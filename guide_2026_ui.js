/* ===== 2026 新手进阶提升指引 & 攻略站覆盖审计 UI 控制器 ===== */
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

  function saveChecks() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(checks)); } catch (e) {}
  }

  /* ---------- 主导航切换：Boss 配队查询 / 2026 新手进阶指引 / 攻略覆盖审计 ---------- */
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
        <div class="g26-stage-top"><span class="g26-stage-badge">${esc(s.badge)}</span><span class="g26-stage-rank">${esc(s.rank)}</span></div>
        <div class="g26-stage-title">${esc(s.title)}</div>
        <div class="g26-stage-prog"><div class="g26-bar"><i style="width:${p.pct}%"></i></div><span>${p.done}/${p.total}</span></div>
      </button>`;
    }).join('');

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
    return `<div class="g26-sys-grid">${G.systems.map(sys => `
      <article class="g26-sys-card">
        <div class="g26-sys-head">
          <h3>${esc(sys.title)}</h3>
          <span class="g26-sys-badge">${esc(sys.badge)}</span>
        </div>
        <p class="g26-sys-sum">${esc(sys.summary)}</p>
        <ul class="g26-sys-list">${sys.points.map(p => `<li>${p}</li>`).join('')}</ul>
      </article>
    `).join('')}</div>`;
  }

  function renderCombatPane() {
    const c = G.combat;
    const teamCards = c.teamFormula.map(x => `
      <div class="g26-role-card">
        <div class="g26-role-name">${esc(x.role)}</div>
        <div class="g26-role-desc">${esc(x.desc)}</div>
      </div>
    `).join('');

    const vCards = c.v1v2.map(v => `
      <div class="g26-v-card">
        <h4>${esc(v.mode)}</h4>
        <ul>${v.rules.map(r => `<li>${r}</li>`).join('')}</ul>
      </div>
    `).join('');

    const ladder = c.bossLadder.map(b => `
      <div class="g26-ladder-row">
        <span class="g26-ladder-step">${esc(b.step)}</span>
        <div class="g26-ladder-main">
          <div class="g26-ladder-top"><b>${esc(b.name)}</b><span class="g26-ladder-goal">目标：${esc(b.goal)}</span></div>
          <div class="g26-ladder-tip">${esc(b.tip)}</div>
        </div>
        <button type="button" class="g26-mini-btn" data-g26-jump="${esc(b.q)}">查配队 →</button>
      </div>
    `).join('');

    const hx = c.hexaCase;
    return `
      <div class="g26-panel">
        <div class="g26-box-title">一、不会配队？记住这套「4+2 通用编队公式」</div>
        <div class="g26-role-grid">${teamCards}</div>
      </div>

      <div class="g26-panel">
        <div class="g26-box-title">二、不会打 Boss？3 分钟分清 V1 与 V2 战斗系统</div>
        <div class="g26-v-grid">${vCards}</div>
      </div>

      <div class="g26-panel">
        <div class="g26-box-title">三、该先打哪个 Boss？2026 副本开荒阶梯</div>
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
        <p class="g26-sys-sum">${esc(hx.summary)}</p>
        <ul class="g26-sys-list">${hx.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
      </div>
    `;
  }

  function renderRoutinesPane() {
    const block = (key, title, sub, list) => `
      <div class="g26-panel">
        <div class="g26-chk-head">
          <div><div class="g26-box-title" style="margin:0">${esc(title)}</div><div class="g26-ov-sub">${esc(sub)}</div></div>
          <button type="button" class="g26-mini-btn" data-g26-reset-routine="${esc(key)}">重置勾选</button>
        </div>
        <div class="g26-chk-list">
          ${list.map(it => {
            const on = !!checks[it.id];
            return `<label class="g26-chk-item ${on ? 'is-done' : ''}">
              <input type="checkbox" data-g26-chk="${esc(it.id)}" ${on ? 'checked' : ''}>
              <span class="g26-chk-txt">${esc(it.text)}</span>
            </label>`;
          }).join('')}
        </div>
      </div>
    `;
    return `
      ${block('daily', '每日必做（Daily · 建议 10～20 分钟）', '善用 Pro 扫荡，不要在低收益本上消耗热情。', G.routines.daily)}
      ${block('weekly', '每周日课（Weekly）', '周一凌晨刷新，顺手拿齐宝晶石与荣誉上限。', G.routines.weekly)}
      ${block('monthly', '每月重点（Monthly · 含 2026-09 沙盒月替）', '月初清商店，月中按自己节奏清沙盒月替与 Skyscope。', G.routines.monthly)}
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
      { id: 'systems', label: '② 系统不会用？速通手册' },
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
          <div class="g26-hero-badge">2026 最新版 · NGA 精华 + GBF Wiki + B站/YouTube 整合</div>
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
  });

  document.addEventListener('change', e => {
    const ck = e.target && e.target.dataset && e.target.dataset.g26Chk;
    if (ck) {
      checks[ck] = !!e.target.checked;
      saveChecks();
      renderGuide();
    }
  });

  // 根据 URL hash 初始化标签（#guide / #audit）
  const initHash = (location.hash || '').replace(/^#/, '');
  if (initHash === 'guide' || initHash === 'audit') {
    switchMainTab(initHash);
  }
})();
