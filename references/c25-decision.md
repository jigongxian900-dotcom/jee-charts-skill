# C25：从同一账本回答两种问题

执行：`node scripts/question-figure.cjs input.json auto --html`。输入包含 question（原始问题）、metric、periods（两个可比窗）、unit、rows（label/before/after，缺报用 null）；若解释整体，还需独立 reported 合计、additive: true 及 partition: "exclusive-and-complete"。

- 规模与分组变动：原量、绝对差、增速分别读，规模至少有本期值，增速只以正基期为分母。二者不要求按独立总体对平。
- 解释净额：先逐期对账；用零起累计变化几何、独立总量及正负合计。未确认可加、缺报或对不上时保留可用事实，不画假桥。
- 这是有限语义入口：匹配 C25 的两类问题及测试中的改写；不识别时报告而非猜测。未甄选通用任意问题；只改隔离版单图入口。
