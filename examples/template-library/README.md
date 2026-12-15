# Jee Charts · 换数模板库

[在线选图](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/) · [结构化目录与全部 A/B 输入](../../docs/templates/catalog.json) · [报告与演示制作说明](../editorial-templates/README.md) · [十个独立数据故事](../field-notes/README.md)

## 先试一次

[打开达标进出账，样例 B](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b)。固定 100 家店，连续达标 41 家、新达标 13 家、跌出 17 家、连续未达 29 家。达标店由 58 家变为 54 家。两期净差是 −4 家，改变状态的却有 30 家。

把一行数改成 **41、23、17、19**，中间用制表符分隔，或者直接复制下行，点「更新图表」。达标店现在是 64 家，净增 6 家。图带、图上的总数、原始表和导出一起更新。

~~~text
41	23	17	19
~~~

样例 A 按[原作品的 120 家模拟书店](../../docs/portfolio/data/flow.json)复算。两次达标线均为 100%，将临界和偏低合并为未达标。A 和 B 是两套数据，不是两种图。

## 按问题选图

| 分析任务 | 单图数 | 示例 |
| --- | ---: | --- |
| 比较与目标 | 9 | [不同目标下的实际量](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bullet) |
| 走势与节奏 | 11 | [名次迁移，遇并列断线](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bump) |
| 构成与占比 | 9 | [组间总量与组内比例](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/marimekko) |
| 分布与区间 | 9 | [组间分布峰值](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/ridgeline) |
| 关系与权衡 | 10 | [整体斜率与两个边际分布](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/regression-marginal) |
| 流程与迁移 | 11 | [批次未成熟与真实的零留存](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/cohort-triangle) |
| 经营拆解 | 7 | [收入的数量与价格影响](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/volume-price) |

共 **66 个可换数单图模板**。同一个图族在计算目的不同的情况下会有多个模板。例如，同群进出分解、三状态流量、行归一迁移矩阵，分别回答净差、流向与条件比例。没有把颜色、示例、语言或输出格式另算成模板。它们不是 66 套皮肤，也不等于原有图型目录中所有条目的自动化实现。

另有 [6 份三章报告、6 套四页 HTML 演示](../editorial-templates/README.md)。点击预览后可打开成品、下载 JSON；用仓库中的相应编排脚本重建。章节与单页不另计。这些模板是专为对应问题写的，独立于原有的自动选图和成品构建入口。模板库不会改变技能默认路由或版本号。

## 三种使用方式

1. **浏览器。** 下载仓库，直接双击 `docs/templates/index.html`，也可以在线打开。筛选任务或搜索字段。单图可用「样例 A / B」对照，粘贴电子表格的数据行，或导入本模板保存的 JSON。编辑单位、标题和来源，确认数据顺序和口径再更新。单图本身可脱离整个目录离线运行；报告与演示预览依赖旁边的 `editorial/` 文件夹。
2. **交付。** SVG 是独立矢量图；HTML 带原始值明细，可单独打开。JSON 可二次编辑。TSV 只提供表头，按列补完后可复制回来。计算在浏览器内完成，页面没有提交数据的接口，也不替你保存草稿。切换模板或样例前，请先保存。导出和公开文件前请检查明细、标题和来源，尤其不要把私有数据提交到公开仓库。
3. **命令行。** 在仓库根目录下使用 Node.js 20 或以上。以下命令直接从机器目录取出单图输入，写入新文件，生成 SVG，不覆盖同名文件：

~~~sh
node -e "const r=require('./docs/templates/catalog.json'); const a=r.charts.find(t=>t.id==='store-transition'); require('node:fs').writeFileSync('example.json',JSON.stringify(a.examples[1],null,2),{flag:'wx'})"
node examples/template-library/build.cjs example.json example.svg
~~~

单图的输入结构为：

~~~json
{
  "id": "store-transition",
  "title": "街角书店 · 同店达标的进与出",
  "unit": "家",
  "source": "原创模拟数据 · 样例 B",
  "rows": [[41, 13, 17, 29]]
}
~~~

- 按 `catalog.json → charts[]` 下的 `fields`、`minRows`、`maxRows` 组装数据；`hint` 提供当题计算口径，最终约束由 [charts.js](charts.js) 执行。数量是原始值，输入不要带百分号、货币符号或千分位。数值为 0 或绝对值 0.01 至 1 亿之间的有限数。比例字段按 0–100 输入；未知不自动变成 0。只有标注「或 null」的未成熟观察位允许缺值。
- 时序按输入顺序，按需先建立同一窗口；门槛、同群匹配与总量是否互斥可加，需要由供数方确认。标题、单位和来源只说明数据，不会改变算法。固定角色「甲、乙、丙」或「X、Y」应在标题或来源中解释。不支持任意改列、任意长度标签、双计量单位自动换算或把一批非同店数据连成迁移。
- 正文与读数保留必要精度，精确输入请看原始表。给定区间不自动解释为置信区间。大量重合点、极端数值或长标签，应换尺度、换图或检查实际导出再使用。

## 复现与核验

~~~sh
node examples/template-library/build.cjs
node examples/template-library/build.cjs --check
node examples/template-library/test.cjs
node examples/template-library/test.cjs --browser
node examples/editorial-templates/test.cjs
~~~

第一条从 [HTML 外壳](shell.html)、[单图引擎](charts.js) 与 [专题目录](../../docs/templates/editorial/manifest.json) 生成 `docs/templates/index.html` 和 `catalog.json`。第二条只检查是否一致。Node 测试覆盖两套输入、非法字段、几个已知算例、导出与覆盖保护。可选的浏览器测试使用现有 `playwright-core` 和 Chromium，可通过 `PLAYWRIGHT_MODULE`、`JEE_BROWSER_PATH` 指向已安装的模块与浏览器。它检查 132 次图形的 XML、文字边界、明细以及代表性键盘、导入和下载操作；页面布局在五种宽度抽查。检查不替代数据来源核实，也不为任意输入的排版作保证。

## In English

The [template library](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/) includes 66 analytical chart templates, six reports and six HTML decks. The interface is Chinese. Figures run locally: switch between A and B, paste tab-separated rows, update the caption and source, then export SVG, HTML with the raw table, or JSON. See [catalog.json](../../docs/templates/catalog.json) for field order, constraints and two sample inputs per chart. A local Node.js command rebuilds longer [reports and presentations](../editorial-templates/README.md). These are task-specific renderers, not a change to the skill’s default router.
