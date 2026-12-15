# 经营月报：同窗指标复核

先跑 `node scripts/annual-review.cjs facts.json audit.json`，再把 `operatingWindow.metrics` 的原值、差额、期间和分母写入现有编辑型报告。只在输入给出 `operatingWindow` 时启用，不改变旧用法。可参照 [模拟数据](../examples/period-reports/operating-window-holdout.json)。

- `through` 明确截止月。同期同比只接受上年同窗，缺报留空，不缩短窗口，不以零代替。旧年末值不能代替去年同期末值。
- `sum` 为同窗加总；`snapshot` 取截止月末而不是加总；`ratio` 用同窗分子合计除分母合计。百分点和相对变化率分开 。日店均是营业额除营业店日，不是日店均简单平均。
- 月目标、同期目标与全年目标分别给原值和达成；同一实际额的同期达成与全年进度不得用同名标签。目标缺报不补值。
- 图表先给「实绩／目标」和缺口；时间趋势并列两期，未知月份留空。整体日店均不能证明同店下滑；同店需要固定对象的独立证据。
