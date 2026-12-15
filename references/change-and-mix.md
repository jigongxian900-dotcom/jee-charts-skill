# 两期增减与占比

读者既要解释总体为何变化，又要判断增量大者是否已占主导时，从同一张核对过的分项表生成两章。单问净额或排名时用 [C25](c25-decision.md)。时间跨度更多、分组不能相加或含负值时走[连续报告](professional-reports.md)。

1. 在[首稿入口](first-draft-entry.md)用 delivery=report。plan 给 format=report、scope、title、changeAndMix 和两个 chapters。changeAndMix 沿用 C25 的 metric、unit、periods、rows、reported、source，核实后才写 comparable=true、additive=true、partition=exclusive-and-complete。
2. 使用 2–6 个分项，每项 label 最多 8 字，before、after 是非负数，独立 reported.before、reported.after 均为正。两期分项分别对账。若缺数或不平，保留独立总体，走常规报告解释差异，禁止补造平衡项。原值太长时先统一换算单位。
3. 每章提供唯一 id、导航 label、结论 title 及 blocks。首章用 {"type":"evidence","refs":["change"]}，沿输入次序解释累计增减。次章用 {"type":"evidence","refs":["mix"]}，按本期规模排序，占比与百分点分别编码。每章按需接 {"type":"text","heading":"…","paragraphs":["…"]}，末段写能改变决定的条件。数据只存一份，图外自拟数字仍须复算。
4. 运行 node scripts/test_change_mix_entry.cjs 可查看最小计划的合同和跨形态回归。实际成品从首稿入口生成后，在桌面、窄屏各核一次增减顺序、零线、刻度与原值。窄屏改为横向瀑布，百分点直接贴到对应行。
