# Jee Charts · 7.5.0

照片可以交代现场，生成图可以表现陌生场景。数值、比例、坐标和标签都由源数据绘制。移去图片后仍要读得准。纯图表能讲清问题时，可以直接交付。

外部搜图和生图取决于宿主能力及已有授权。仅向外部工具提供获准发送的描述或素材。敏感数据、真实数字和受限原件可留在本地完成合成。

Use photographs for context or generate an illustration when it helps. Keep every value, scale and label tied to the original data. A chart can stand on its own. Image search and generation are optional and depend on the host and permissions. Share only approved material with external services. Keep private data and restricted originals local.

## 7.3.0 归档说明

7.3.0 同步当时的共享版。SKILL.md、当前的原数复查、换数核验、交互和固定题库入口，保持与共享版一致。公开仓沿用历史许可证和第三方声明。

[打开本版十五份作品](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/) · [全套回归规程](evals/release-review.md) · [权利范围](LICENSE-SCOPE.md)

15 份 HTML 均取自本版冻结首稿：五份企业经营分析基于公开披露，另十份使用合成资料。另附其中五份 PDF 和三份配置；没有把其他条件的产物、复盘修订或历史研究值当作本版成果。

两位独立上下文的同类 AI 评审在这 15 道题上，对 7.3 的审美均分为 8.75、信息表达为 9.12。7.4 候选为 8.77 / 8.99；未替换正式版。不同于真人评审、跨题持续性能或客户签收，不代表稳定达 9.5。

**English.** The 7.3.0 public distribution is archived here. All fifteen pieces are the archived first submissions of the 7.3 condition, not post-review revisions. Simulated briefs and analyses of public filings are separated and the filings are linked at the point of use. Prior public releases and their licensing remain unchanged.

---

## 历史记录 · 6.0.0-rc.13.2+public.1

### 先看一张图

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

### 版本与范围 / Edition scope

本公开版基于 **6.0.0-rc.13.2** 的单图、报告与演示路径。保留已有公开案例与许可；仓库只收录选定的执行文件、说明和已检查的示例。视觉研究资料使用外链，不打包外部原图。旧案例是各自版本的作品记录，不是这次重新生成的效果承诺。公开版不是其他安装环境的逐文件镜像。

This selected public distribution brings the figure, report and HTML presentation routes from **6.0.0-rc.13.2** to the existing public repository. The three examples above use synthetic records. The figure distinguishes a strict threshold from an inclusive one; the report separates monthly movement from cumulative contribution; the slides compare original counts rather than rounded percentages. `ready` is not a visual quality score. Review source data embedded in HTML before sharing.

[许可范围 / License scope](LICENSE-SCOPE.md) · [第三方来源 / Source notes](THIRD_PARTY_NOTICES.md) · [测试示例 / Synthetic checks](scripts/test_public_evidence.cjs)
