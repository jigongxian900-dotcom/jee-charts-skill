# 分组率与处理范围

同一个总体变化，可能需要逐组判断，也可能需要跨组排查。先确认题目给出的分组门槛和相应动作。没有业务规则，展示分布和变化，不自行下指令。

逐组独立执行时设 `rule.independent=true`，提供 `countLabel` 说明分子和分母，`rule.triggerLabel` 为命中时的短动作，`rule.localAction` 用 `{groups}` 指明对象，`rule.noAction` 写其余组的动作。不要填写联合动作或最少组数。此时单图逐行标出动作、变化、两期率及计数。缺报组单列待核，保留已知组的判定，缺报时不推算总体。若写解读 `reading`，按本次分母和规则另行校核。

- 传入同口径的两期分组分子、分母和规则；分子和分母必须是整数计数。只有互斥、完整的分组才用 completePartition: true 显示加权总体。缺报传 null，分母为 0 不当零率。不从命中门槛推定根因。
- 按原始分子分母判断百分点阈值和是否含等号，不用显示值触发。题面另有联合条件时才用 `minGroups` 和 `sharedAction`。已达到跨组数时，即使还有缺报也可按已有证据启动联合处理。未确认跨组且有缺报时先补证。
- 并列比较或连续翻看同口径图时，使用相同方向、净绘图区尺寸和百分点范围。报告或投影把多张同类图标同一 comparisonGroup，原生构建器按组统一范围；单图成套输出先用 axisFor 计算共享范围，再传 axisRangePp，禁止逐图独立拉满。
- 视觉焦点放在决定动作的分组及其变化；零线、门槛线、两期率与原始计数和来源同时保留。总体只作上下文。分组输入顺序变化不应改变视觉主次和动作。

逐组动作明确分成两类，且并行线路或分流符合题材时，可在单图中设 `chart.visualCue="junction"`。一条线对应一行，顺序和颜色随命中分组更新。弯向只表示动作分组，距离和宽度都没有数值含义。用下方共用量尺读幅度。遇缺报，分流图自动隐藏。跨组规则或地理走向另选对应图型。省略该字段保留常规版。

标题写要处理的对象和动作。若填写 `reading`，只解释换用总体会漏掉谁或产生什么误判，复核各组的真实分母。改数据后重算这句。

## 冷读与版面

- 独立动作图先点出需要处理的对象。仅当总体可算且会改变判断时，在图前用 `reading` 说明按均值会漏掉或误判哪些组。总体不参与逐组判定。
- 在 320 和 390 像素宽下检查短标签、分子分母和临界点。沿连续门槛线往下读，等于门槛的点应落在线上。标签和对应动作同排，数字不拆开。长组名可以单独占一行。

- 先比较变动，再核对原始水平。绝对值最高者不一定变动最大；门槛若是变动百分点，就不把门槛画在两期的绝对率上。零线、连续门槛线、实心命中点与空心未命中点共同传达含义；缺报不画点。填色只强化命中和超出部分，不连接无顺序的分组。
- 组数较少时用同尺度竖向端点，局部越线有明确的超出段，齐平的命中点共用一条门槛线。长名、多组和窄屏重排为横向轨道。切换布局时不可把不同物理长度当作同一比例来读。
- 章节以该图开场时，动作兼任章节标题，来源链接随图；投影沿用母版的纸色、文字和强调色，分析留给判断边界或例外。投影先看实际渲染；标题、名称、计数过长时换短而清晰的别名或拆页，不能截断数字。
- 遮住行动标题和正文后，先指出决定处理范围的端点、门槛方向及等号，再复述两期率和两个分母。若只能从标题猜对动作，不能算通过。

首稿入口接收 chart.kind: rateBreadth（或者不标 kind，给 groups、periods、rule），结构如下：
```json
{"kind":"rateBreadth","metric":"某项率","periods":["前期","本期"],"source":"可追溯来源","comparable":true,"completePartition":false,"groups":[{"name":"甲","before":{"count":3,"total":125},"after":{"count":5,"total":128}},{"name":"乙","before":{"count":3,"total":170},"after":null}],"rule":{"direction":"increase","operator":"atLeast","thresholdPp":"1.25","minGroups":2,"localAction":"先查{groups}","sharedAction":"联合排查共用环节","noAction":"按现有频次观察"}}
```
direction 可为 increase / decrease，operator 可为 atLeast / greaterThan。localAction 中的 {groups} 由已确认分组填写。长报告把同结构图放在正文 figures 并设 id/title。source 填报告来源 id，evidenceSource 填图内直读来源，不能只挂附表。16:9 投影用 projection: true 的 compare 页及 charts 中的 rateBreadth；最多五组，每页分析只写影响和核查，标题与核实动作相同。其他题使用[首稿入口](first-draft-entry.md)或[选图](chart-choice.md)。


## 读数选项

- 单图用 `groupLabel` 和 `groupUnit` 写对象与量词，`overallLabel` 写合计范围。已知规则时用 `rule.triggerLabel` 和 `rule.sharedLabel` 补齐触发事项和联合动作。两类动作都可用 `{groups}` 带出已确认对象。旁注为 `reading`，写其余对象怎么处理、核实与执行是否同步，前提是原材料明确给出了规则。
- `periods` 保留日期，`periodLabels` 可传两个对应短称。可选 `rateLabel`、`countLabel`、`basis` 分别写指标简称、计数含义和口径补注。全组有效且完整互斥时，全区变化按两期合计分子和分母重新计算。判断与显示精度分开，临界值保留等号含义。
- 本期率的高低容易误导时可用 `showContrast: true`，只有等级与处理次序相反、显示值可区分才补对照。单图可用 [配色表](color-system.md)的 `palette`。窄屏滚动时保留当前对象与规则，关闭脚本仍要能逐行核对。
