# Jee Charts · 6.0.0-rc.13.2+public.1

## 先看一张图

两台设备的一次通过率都在降，先查谁？甲机从 99/100 变为 190/200，下降 4 个百分点；乙机从 95/100 变为 94/100，恰好下降 1 个百分点。检验规则是「下降超过 1 个百分点」：只查甲机。把条件改成「至少」时，两台都要查。本例为合成数据。

安装后在仓库根目录用 Node.js 运行。下方三个示例只依赖 Node 内置模块；为避免覆盖成品，请为每次运行使用新的输出文件名。单图入口还会主动拒绝覆盖。

```sh
node scripts/first-draft-entry.cjs examples/first-draft/quality.json --inspect
node scripts/first-draft-entry.cjs examples/first-draft/quality.json out/figure.html
node scripts/build_editorial_report.cjs examples/operating-story/retail-audit.json out/report.html
node scripts/build_evidence_deck.cjs examples/briefing/rate-ledger-native.json out/deck.html
```

| 读者问题 | 如何核对 |
| --- | --- |
| [单图：哪台设备需要复核？](examples/first-draft/quality.json) | 改 `rule.operator`：`greaterThan` 和 `atLeast` 在边界上应给出不同结论。 |
| [连续报告：哪个片区拖累了验收？](examples/operating-story/retail-audit.json) | 看每月的变化，再看各片区对净额的贡献。改变月份顺序会影响趋势，但不应改变累计总额。 |
| [投影：同为 4%，真的都达标吗？](examples/briefing/rate-ledger-native.json) | 40/1000 恰好达线，40/999 实际超出上限 1 件。以原始件数判定，不对显示值二次计算。 |

首稿入口接收已核实的结构化输入，不会自行猜测缺报、分母或事实。输出状态为 `ready` 仅表示可生成 HTML，并不代表通过视觉验收。阅读[输入说明](references/first-draft-entry.md)与[成品检查](references/production-gate.md)。生成的 HTML 可能内嵌输入数据，公开前应核对全部字段和读者权限。

## 版本与范围 / Edition scope

本公开版基于 **6.0.0-rc.13.2** 的单图、报告与演示路径。保留已有公开案例与许可；仓库只收录选定的执行文件、说明和已检查的示例。视觉研究资料使用外链，不打包外部原图。旧案例是各自版本的作品记录，不是这次重新生成的效果承诺。公开版不是其他安装环境的逐文件镜像。

This selected public distribution brings the figure, report and HTML presentation routes from **6.0.0-rc.13.2** to the existing public repository. The three examples above use synthetic records. The figure distinguishes a strict threshold from an inclusive one; the report separates monthly movement from cumulative contribution; the slides compare original counts rather than rounded percentages. `ready` is not a visual quality score. Review source data embedded in HTML before sharing.

[许可范围 / License scope](LICENSE-SCOPE.md) · [第三方来源 / Source notes](THIRD_PARTY_NOTICES.md) · [测试示例 / Synthetic checks](scripts/test_public_evidence.cjs)
