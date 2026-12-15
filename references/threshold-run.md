# 连续自然月阈值图
先明确分子、分母、同一月份和同一分组。仅当存在明确连续月规则时使用，不能从两个极值推断连续。如果业务问走势而没有阈值规则，用普通趋势。若没有可信的原值，拒绝自动判线。
输入：title、from/through（YYYY-MM，3–8 自然月）、threshold（百分数值，例 4.5）、consecutive（默认 2）、numeratorLabel/denominatorLabel/unit/sourceLabel、可选 ruleAction、groups（1–3 个；各 name、rows:[{period,numerator,denominator}]）。金额可传原始十进制字符串，最多六位小数；空值显式 null，也支持缺行作为缺报。百分率来自原值而非输入舍入率。
单图运行 node scripts/threshold-run.cjs input.json output.html。报告在 figures 里用 kind=thresholdRun 并按正常章节引用图 id。只强调首个已确认连续窗口；图中文字和旁注共同说清规则和决定。未核实只补证；无窗口不等同批准扩张；已触发不自动恢复。
