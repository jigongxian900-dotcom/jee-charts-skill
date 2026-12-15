---
name: jee-charts
description: 当用户要把表格、论文、PDF、截图或网页材料做成图表、流程图、连续 HTML 报告、16:9 数据演示、看板或信息图时使用。适用于经营变化、技术评测及复杂证据表达；不用于纯取数、纯文字分析或已有 PPTX 的常规编辑。
metadata:
  version: "6.0.0-rc.13.2+public.1"
  keywords:
    - Jee Charts
    - 见数
    - data charts master
---

# Jee Charts

## 先定读者和成品

先排除用户明确不要的形式，分清素材、用途和最终成品。明确读者要做的判断、材料能证明什么、最终怎么读。题意已明就直接做，不依赖用户先指定图型。只在缺失信息会改变核心判断且无法补齐时问一句。

| 成品 | 默认怎么做 |
| --- | --- |
| 单图、信息图 | 让图内证据独立成立；[选图](references/chart-choice.md)和[制作入口](references/production-routes.md) |
| 连续报告（“帮我看看”且材料足够也走此路） | [自读 HTML](references/professional-reports.md)：先给判断，按新问题逐章推进，正文保留决策原值。默认不放附表；按要求另给审计或延伸明细 |
| 16:9 会场演示 | [原生演示](references/professional-reports.md#完整-html-演示)：开场、密集证据、动作各有读序；不缩印报告，不强制页页有大数 |
| 周/月/年复盘 | [周期报告](references/report-layouts.md)或[年度复盘](references/annual-review.md)；先核[同窗指标](references/operating-window.md) |
| 技术评测、看板、地图、知识图 | 分别查[技术报告](references/model-technical-report.md)、[看板](references/dashboard-mode.md)、[地图](references/geospatial-maps.md)、[知识图](references/knowledge-visuals.md)；没有地理读题就不画地图 |

## 三个质量模块，不叠流程

1. **内容叙事与编排。** 先写读者要做的决定和改变决定的那一笔数。图内注释贴住拐点、例外或边界。正文只补图上看不出的判断。把关键限制落到比较对象、核查动作或停止条件。见[证据与洞察](references/data-story-and-insights.md)。
2. **图表创作。** 用形状直接承载本题关系，再用旁边的原值核对。想知道谁大、谁涨得多、谁涨得快，不用同一个量尺兼当两种单位；想知道净额为何不变，先核两期总额，再画贡献。见[图内全貌](references/whole-figure.md)。
3. **审美设计。** 先从数据独立构思，再[看专业图稿](references/visual-study.md)校准主图。按实际读距自主决定最有表现力且能复核的一版。比较关系改变时，焦点要跟着证据变化。见[审美验收](references/editorial-taste-check.md)及[三模块约束](references/three-quality-engines.md)。

## 从干净输入进入已验证的路径

先[核对原值与口径](references/start-from-materials.md)。输入具备成图结构时，使用[首稿入口](references/first-draft-entry.md)判断已就绪、需编排还是证据不足；不保证只靠自然语言拆好任意表。缺计划不把实际画零；缺报或无效分母不画成通过；分组对不上就显示分组和独立总体，不画成已证实的归因。
- [实际与目标](references/v6-evidence-pilot.md)：实绩、计划、缺口分工，完成率另用比例尺。
- [C25 两期比较与净额](references/c25-decision.md)：保留直读、两端对账和错账分支。连续追问增减相抵与结构变化，用[两期增减与占比](references/change-and-mix.md)。
- [分组率与处理范围](references/rate-breadth.md)：用共用零线、连续门槛和带符号的端点区分局部与普遍变化。遮住动作标题，还要能从图上找到对象、幅度和触发依据。
- 读者要从两期收入判断是否扩容，且给出次数、容量、使用量和试验额度时，走[供给与使用分析](references/capacity-analysis.md)。先核合计，分开看规模、使用率和每次收入，试验方案单列。
- [连续期阈值](references/threshold-run.md)：严格越线、自然月连续、待补数区分；已触发不自动恢复。
- 其他场景按[制作入口](references/production-routes.md)选择已有组件，必要时查[专项图](references/specialty-figures.md)、[图解索引](references/diagram-atlas.md)或[专项参数索引](references/specialist-entry-index.md)。只有同一证据要发布到多端时才用[三种版式](references/three-format-editions.md)。

时间、范围、连续门槛或多端图先[试读量尺与例外](references/scale-and-intervals.md)。让读者沿同一参照看见差距。用真实比例表达长短，分段分别核算。窄屏先核最容易误判的一行，底纹边线避开字形。

## 放行前只验真正影响决定的事

- **证据：** 复算原值、时间、单位、分母和关键边界。没证据时缩窄判断，不换图绕过。
- **冷读：** 遮住正文后，图本身仍让人说清谁/何时/差多少、哪些缺数和限制会改变决定。正文解释洞察，不复述读数。
- **成品：** 在实际画幅实渲。检查图数同位、字号、裁切、读序、跨页节奏；有互动才验互动。动效结束后仍能读图。按[成品门槛](references/production-gate.md)核验；自动检查通过不等于审美通过。
- 需要具体实现时查[灵感库](references/inspiration-use.md)。已有输出只修受影响处。
