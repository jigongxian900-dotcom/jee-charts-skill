# 五个可分别调用的图表制作提示词

这不是第二个图表引擎。这些提示词是可独立取用的能力，不是固定流程。需要时只传当前问题、相关证据和输出条件；可跳过、并行或自行换路，最终验收不变。正式取数、定义指标、仪表盘与其他未覆盖交付不经过本入口。没有外部服务，无需安装依赖，无用户确认步骤。

| 阶段 | 何时用 | 交接结果（各项一句具体的本题判断） |
|---|---|---|
| analysis | 新问题或证据变化 | 可证结论、反例、边界、缺数 |
| chart | 数据关系或读者任务变化 | 首选、备选、尺度/基准、排除原因 |
| design | 需要定读数和强调对象 | 主读点、视觉编码、直标、窄幅回退 |
| compose | 新页/换交付端 | 阅读顺序、主证、分析、行动边界 |
| review | 已有成品 | 原值、几何、实际读回、放行/修正/不能证明 |

## 使用
从 Skill 根目录运行。例如：
```text
node scripts/prompt-compiler.cjs freeze examples/prompt-production/brief.json
node scripts/prompt-compiler.cjs analysis examples/prompt-production/brief.json p1
node scripts/prompt-compiler.cjs chart examples/prompt-production/brief.json p1 analysis-handoff.json
node scripts/prompt-compiler.cjs compose examples/prompt-production/brief.json p1
node scripts/prompt-compiler.cjs review examples/prompt-production/brief.json p2
```
标准输出是 UTF-8 JSON。freeze 将整套共用的语义（强调色角色、字阶、主读关系）、项目问题和原文件摘要编译成一次性母稿；保存 JSON 并在 brief.master 填相对路径即可在之后每次调用核对母稿。母稿没有逐页版式。每页只传该页 scope、问题和 refs；跨页不传上一页画面。需要单独调某阶段时省略上一阶段参数；如需可追溯串行生产，把输出的 handoff 保存为独立 JSON，填实 result 的四个字段，再将它作为下一步最后一个参数。校验对象、页、目的地、事实版本、母稿和相邻阶段，history 摘要可复核是否为同一条实际交接；缺少的阶段不能冒称已执行。摘要不是身份签名，也不能证明模型遵照交接完成了设计。

**数据**：见可运行 [brief](../examples/prompt-production/brief.json) 与 [原始输入](../examples/prompt-production/source.json)。source 指向独立冻结的 JSON；如来自 CSV/Excel，把有出处的原表快照导出，不能把从文案抄回的数字称作原始证据。每个事实用 JSON Pointer 或白名单公式，数字严格按数值而非格式化字符串比较；unitAt、identity 可额外验证真实单位及对象、期间字段。calc 支持 sum、delta（新减旧）、pp（百分率相减）、rate（部分÷总体×100），decimals 是显示四舍五入的小数位。不能将逐组率简单平均成总体率。仅声明的公式可复核，其他派生主张须另证；文本 scope 不等于总体可比或因果已证。证据不足时收窄结论。

**选图和成图**：可选 page.chartTask 复用已有 operating-chart-match.recommend；rows 的 actual/target/before/after/delta 和可选 totalDelta 都是本页 fact ID，不另填数。报告的 compose 把结果交给 build_editorial_report.cjs，投影的 compose 交给 build_evidence_deck.cjs（标准原生投影设 projection=true）。检查继续使用 check_editorial_report.cjs 或该投影版式自己的检查器，不能拿编译输出当最终图。各渲染器的既有 plan 格式不变。只有标准投影使用可选的下面附加核验：页顺序须一致、refs 使用渲染计划的事实 ID；只校验登记的引用与数量，不覆盖未登记数字或像素。
```text
node scripts/prompt-compiler.cjs audit-deck brief.json finished.html
```
特殊投影版式（如折尺）仍需其原生检查；自定义 HTML 不伪报本核验通过。审核要带原始数表、最终投影/纸面图与读回记录；文字未裁切、端点位置和行动范围要另外核对，不能拿哈希或出图成功代替。没有新功能时按原命令工作，无需迁移数据或报告。

**周期图可选组件。** 如果主问题是「何时越上限」，有原始计数且不需要两道独立量趋势，优先用原生投影的率线＋原值列；量走势本身是问题时保留三道图。先按 [周期证据对齐](period-evidence.md) 生成共用坐标；根据真实件数核定是否越线。不要另加提示词或确认步骤。这个组件不改变标准渲染器。
