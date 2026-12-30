<p align="center">
  <img src="assets/site-icon-512.png" width="128" alt="碧蓝幻想 2026 攻略站图标（Nier Classic Sky Gold）" />
</p>

# 碧蓝幻想（Granblue Fantasy）Boss 配队查询台 & 2026 新手进阶提升指引

一个纯静态、开箱即用的《碧蓝幻想（GBF）》中文攻略查询网站，整合 **68 个常驻/高难 Boss、225 套公开配队与武器盘**，并新增 **「2026 新手进阶提升指引」** 与 **「攻略站覆盖审计报告」** 两大板块，支持直接托管到 GitHub Pages 在线访问。

- **GitHub 仓库**：[Ariel-popcorn/-gbf--guide-2026](https://github.com/Ariel-popcorn/-gbf--guide-2026)
- **在线访问（开启 GitHub Pages 后）**：`https://ariel-popcorn.github.io/-gbf--guide-2026/`

---

## 核心功能一览

### 1. Boss 配队 · 武器盘查询台
- **覆盖范围**：涵盖标准 Raid（4★–6★）与高难 Raid（1★–9★），包括 M1 HL、M2（Regalia）、九柱神（Ennead）、Malice & Menace、方阵 3.0（Omega Rebirth）、六龙（Six Dragons）、禁祸（Odious）、大巴/超巴/阿卡夏/至高秩序、别西卜/贝利尔/世界 HL/路西法 HL、机神（Revans）、极巴（Super Ultimate Bahamut）、天元六色之理（六属合一）、暗黑被提 零（Dark Rapture Zero）等 **68 个 Boss / 225 套配队**。
- **多维筛选与对比**：支持按关键词（Boss / 角色 / 武器）、六属性、数据来源（GBF Guide / Kamigame / gbf.wiki / GameRanbu / 其他日站）、配队风格（方阵 / 神石）检索，支持多套方案并排对比。
- **可视化编成面板**：
  - 主角卡按当前职业显示姬塔（Djeeta）官方立绘，点击可查看职业自带技能与 GameWith 大师等级（Master Level）推荐优先度；
  - 角色卡片支持「大卡立绘 / 网格头像」切换，点击查看 **gbf.wiki + GameWith 双来源评分**、LB 加点网格、强项/相性评价与原站原文切换；
  - 武器盘采用「主手大卡 + 3×3 网格」展示官方稀有度带框图标，点击可查技能与 **gbf.wiki 获得方式**，悬浮可看原站明确的替换建议；
  - 标注来源攻略的**发布与最后更新日期**（色条区分 1 年内 / 1–2 年 / 2 年以上），避免抄到过时作业。

### 2. 2026 新手进阶提升指引（全新板块）
针对「不知道怎么提升自己、系统太多不会用、不会配队、不会打 Boss」的痛点，严格整合 **2026 年最新环境内容**（NGA 2026 精华帖与配套金山文档、GBF Wiki 2026 词条、B站/YouTube 2026 视频攻略）：
- **30 秒阶段定位 + 可勾选进度清单**（`localStorage` 自动保存）：覆盖入门（Rank 1–150）→ 进阶（Rank 150–200）→ 精通（Rank 200–300）→ 终极（Rank 300–425）四阶段目标。
- **核心系统速通手册**：武器盘 10+3 格乘区与红线（U武/终末冲突、龙武真化）、角色养成 5 件套（含 2025–2026 新系统 **圣遗物 Artifact**）、主角职业与 **2026 起源职业（Origin Classes）**、召唤石副加护（Sub-Aura）、**2026-09 沙盒月替任务** 与抽卡/稀有素材避坑指南。
- **配队与打 Boss 实战课堂**：4+2 通用编队公式、V1 与 V2 予兆（Omen）/ Guard / FC / 青箱线速懂、副本开荒阶梯（带一键跳转查配队）、以及 2026 热门 **光虚诈起源天元入门原理** 拆解。
- **每日 / 每周 / 每月日课清单** 与 **2026 全网精选攻略直达库**（NGA / GBF Wiki / 灰机 Wiki / B站 / YouTube）。

### 3. 攻略站覆盖审计报告
在站点内公开透明地展示 2026-12-26 核查结果：已修复的数据错配与 UI Bug、对照 `gbf.wiki/Raids` 2026 导航盒尚未收录的高难 Boss（如显现·破坏之化身/极妈 Versusia、7★ 职业试炼、7★ 禁祸 Hard、拉斐尔、四大天司 HL 等）以及各源站收录差异。

---

## 本地预览与 GitHub Pages 部署

本项目 `site/` 目录为**纯静态前端站点**（无后端依赖，全部使用相对路径）：

1. **本地启动预览**：
   ```bash
   cd site
   python -m http.server 8080
   # 浏览器访问 http://localhost:8080
   ```
2. **部署到 GitHub Pages**：
   - 将仓库推送到 GitHub 后，进入仓库 **Settings → Pages**；
   - Source 选择 **Deploy from a branch**，分支选 `main`（或 `master`），目录选择 `/ (root)`（如果直接以站点文件作为仓库根目录）或 `/docs`；
   - 保存后等待 1–2 分钟即可通过 `https://<用户名>.github.io/<仓库名>/` 访问。

---

## 数据来源与声明
- **配队来源**：[GBF Guide](https://gbfguide.com/)、[Kamigame](https://kamigame.jp/)、[gbf.wiki](https://gbf.wiki/)、GameRanbu、GameWith 等公开攻略站；
- **角色评分与加点**：[GameWith](https://xn--bck3aza1a2if6kra4ee0hf.gamewith.jp/)、[gbf.wiki Ratings](https://gbf.wiki/)；
- **中文译名与立绘图标**：[灰机 Wiki（碧蓝幻想）](https://gbf.huijiwiki.com/)、[gbf.wiki](https://gbf.wiki/)；
- **2026 进阶指引**：[NGA 碧蓝幻想板块 (fid=560)](https://bbs.nga.cn/thread.php?fid=560) 2026 精华帖（`tid=46939195` / `45969924` / `45832255` / `46427708` / `46837912`）、GBF Wiki 与 B站/YouTube 2026 视频教程。
- 本项目仅作个人学习与攻略检索整合之用，游戏素材版权归 Cygames 所有。
