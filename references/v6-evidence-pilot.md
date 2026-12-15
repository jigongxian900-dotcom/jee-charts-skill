# V6 首轮：共享证据，不共享版面

- `target.period`：输入同一指标、单位、时序和实际状态；派生缺口、达成率。计划期不是零，零目标没有达成率。复用现有原量与比率组合图。
- `contribution.structure`：两期非负原值、同单位、两个独立总体与 2–5 个完整互斥分组；校验两期加总，保留每组原值与带符号贡献。金额最大和增量贡献最大可以不是同一组。分组范围真实性须在输入前核实；数值对账不能证明分组确实互斥。
- 单图：`pair-viz.draw` 的 `intent: 'target' + orderedTime: true`，或 `intent: 'contribution' + readingTask: 'scale-and-change'`。
- 长报告：章节 `chart: 'trend'` 或 `chart: 'structure'`。结构采用最近两个有完整账本的明确期间，不自动称环比。
- 16:9：`target-track` 默认，或 `signed-bridge` 加 `view: 'structure', periods: [基期名称, 本期名称]`。旧瀑布和其他出图路线保留。
- 隐藏图外标题和正文，图内保留真实标签、单位和证据；先独立冷读，再决定是否采用。
