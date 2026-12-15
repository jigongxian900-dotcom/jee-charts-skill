# Jee Charts

**[见数 · 六个数据现场 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/)**　 **[换数模板库](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/)**　 [图型目录](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/catalog.html#inventory)　 [安装](#安装与第一次使用)　 [English](README.en.md)

**剧场还剩 48 张票，能卖给 24 对观众吗？**

[![最后一排：342 个座位逐一排开，橙线连起可同坐的 10 对，另 28 张票无法再配对](docs/portfolio/images/seats.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/)

最多 **10 对**，其中 6 对得坐最后一排。把同行人数换成 4，整场只够坐 3 组。[换个场次试试 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) · [核对原始座位](docs/portfolio/data/seats.json)

Jee Charts 是给 AI 助手用的数据可视化技能。它可以把数据做成交互单图、连续报告或 16:9 演示。六个现场都用原创模拟数据，点图直接操作，也可以下载单文件 HTML 离线打开。

## 换一组数据，判断还成立吗？

[66 个单图模板](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart)　 [6 篇连续报告](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report)　 [6 套 HTML 演示](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck)

| 达标进出账 · 单图 | 赤潮标尺 · 报告 | 群星排班 · 演示 |
| --- | --- | --- |
| [![100 家同店：13 家新达标，17 家跌出](docs/templates/transition.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [![用颜色与缺测标记判断连续越线](docs/templates/editorial/tide.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [![同一晚的可用观测时间窗](docs/templates/editorial/observatory.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |
| [达标净减 4 家，实际换了多少家？](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [空白读数会改变预警吗？](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [只挑最高分，会错过什么组合？](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |

单图能直接粘贴表格，换数后导出 SVG、HTML 和 JSON。连续报告与演示采用各自的编排脚本，替换 JSON 后在本地生成。[单图字段与使用说明](examples/template-library/README.md) · [报告与演示重建方法](examples/editorial-templates/README.md)

## 选一个问题，动手改条件

| 02　几点能连录三小时海浪？ | 03　两个月达标的都是那 58 家吗？ |
| --- | --- |
| [![海岛录音：逐小时风速与连续达标日数](docs/portfolio/images/wind.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html) | [![同店迁移：九条流向与对应门店数](docs/portfolio/images/flow.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) |
| 凌晨一点开机有 21 天达标，早上六点只有 7 天。[改变风速上限](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html) · [672 个读数](docs/portfolio/data/wind.json) | 连续达标的只有 41 家。17 家进，17 家出。[追踪九条流向](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) · [120 家店](docs/portfolio/data/flow.json) |

## 05　白沙线 · 三章连续报告

[![白沙线月报：四条航线的两期票款、规模与增减](docs/portfolio/images/ferry.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html)

白沙线多开六班，票款多收 9,600 元，平均每班却少卖 15 张票。先看四条航线各自增减，再把客流变化拆到班次和售票率，最后决定下一轮怎么试。[读完三章 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) · [查看数据和计算口径](docs/portfolio/data/ferry.json)

## 单图与演示

| 04　苗圃复查 · 单图 | 06　巷尾修理铺 · 演示 |
| --- | --- |
| [![五个品种的出芽率和复查阈值](docs/portfolio/images/seeds.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) | [![六月收件、完工与积压的数量核对](docs/portfolio/images/repair-2.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) [![超期 114 件中有 86 件在等零件](docs/portfolio/images/repair-4.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair) |
| 总体出芽率上升，薄荷和鼠尾草为什么要复查？[查看边界值](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) · [输入](docs/portfolio/data/seeds.json) | 六月末 312 件没修完，先处理哪批？[横屏放映](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) · [手机逐页读](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair) · [输入](docs/portfolio/data/repair.json) |

### 作品怎样生成

当前公开版 **6.0.0-rc.13.2+public.1**。[六件作品的构建与复核](examples/field-notes/README.md) · [版本说明](PUBLIC-RELEASE.md) · [往期案例](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/)

- **01–03 定制图形**：制作入口判断需要单独设计。剧场座席、风速窗口、同店迁移分别用独立代码绘制，保留输入和交互计算。
- **04–06 原生输出**：把新数据与内容计划交给同一个入口，直接生成阈值单图、连续报告、HTML 演示。浏览器实拍用于预览，完整作品和数据均可打开。

## 安装与第一次使用

在项目根目录运行安装命令，再选择你正在用的 Agent。

```sh
npx skills add jigongxian900-dotcom/jee-charts-skill --skill jee-charts
```

也可以用 Git 安装整个技能目录。

**Codex**

```sh
git clone https://github.com/jigongxian900-dotcom/jee-charts-skill.git .agents/skills/jee-charts
```

**Claude Code**

```sh
git clone https://github.com/jigongxian900-dotcom/jee-charts-skill.git .claude/skills/jee-charts
```

把数据交给 Agent，在 Codex 中点名 `$jee-charts`，在 Claude Code 中使用 `/jee-charts`。也可以直接把下面的请求和数据一起交给 Agent。

```text
用 jee-charts 把这份运营数据做成带交互的 16:9 HTML 演示。
开场回答一个经营问题，两期原值和走势先给全，再拆主要变化。
最后给出动作和复核时点。
```

[安装、更新和排错](docs/usage.md) · [技能入口](SKILL.md)

## 配置与依赖

查看单文件 HTML 用现代浏览器，无需额外配置。制作入口使用 Node.js 或 Python，按所选入口准备。自动比较报告或演示首稿需要 Playwright 和 Chromium，可用 `JEE_BROWSER_PATH` 指定浏览器。可编辑 PPTX 交给原生演示工具制作并保存复核。

## 图表与制作索引

| 入口 | 可以找到什么 |
| --- | --- |
| [在线图表目录](https://jigongxian900-dotcom.github.io/jee-charts-skill/) · [选图依据](docs/catalog.md) | KPI、比较、趋势、分布、结构、关系和目标达成 |
| [图形与动效图谱](https://jigongxian900-dotcom.github.io/jee-charts-skill/diagram-atlas.html) · [交互示例](https://jigongxian900-dotcom.github.io/jee-charts-skill/motion-gallery.html) | 路径、时序、状态、区间和对象连续变换 |
| [同数据多种图形](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-shapes.html) | 同一比较关系用不同形态表达，可下载 SVG |
| [报告与演示版式](references/report-layouts.md) | A4 单页、连续阅读和会议演示的制作入口 |

从判断任务、口径和缺失值开始。每张图承载一个需要证据的问题，页面负责把这些问题串起来。动效跟着数据关系走，交互用于切换比较、展开明细和追踪对象。

<a id="autonomous-examples"></a>

## 复杂业务案例

[应收交叉核对](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/receivables-reconciliation.html) · [租户与房源匹配](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/tenant-unit-allocation.html) · [市政请求与工作量](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/civic-request-overlap.html) · [六个回归案例及输入](examples/regression/README.md)

## 范围与许可

现行原创新增与修改使用 [PolyForm Noncommercial 1.0.0](LICENSE)，商用另行授权。已有 MIT 授权范围见 [历史授权边界](LICENSE-SCOPE.md)。[商用说明](COMMERCIAL.md) · [贡献指南](CONTRIBUTING.md)
