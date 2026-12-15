# 首稿入口
先看最终要交的形式。报告里的一张插图按图件做，包含插图的整份报告按报告做。明确指定 delivery 时用该成品，多个独立成品各给一份输入。

这个入口接收整理好的 JSON，不负责从任意原始表格、网页或文字猜口径。解析原始材料和做专业判断仍由 Skill 完成。原有各 CLI 保持不变。

- 单图：给 request（原问题）与 chart（数据和时间范围）。明确知道成品类型时填 delivery: figure。已支持[分组率与处理范围](rate-breadth.md)、连续越线、时序目标和 C25 两期比较。先核原值；不要让目标、缺报、自动恢复等由模板代填。
- 长报告：delivery: report，plan 为已有原生报告计划（format: report、至少两章）；已对账的增减与占比双章走[两期增减与占比](change-and-mix.md)。演示：delivery: deck，plan 为 build_evidence_deck 的完整输入。需要原生 PPTX 时用原有制作入口，不拿 HTML 改后缀。
- 多成品分别执行，共享证据而非共享排版。看板、流程图和非支持的特殊图型正常走既有入口。

运行 node scripts/first-draft-entry.cjs request.json --inspect 查是否就绪及路径。ready 表示已在内存生成 HTML，实渲验收另做；author 要编排或转已有专用路径；review 要复核规则或数据；multiple 要按成品拆交付。运行 node scripts/first-draft-entry.cjs request.json output.html 交可开的 HTML；非 ready 停止，只写新建的 .html 或 .htm 文件。需要更新时用新的输出名，先检验再替换。

成品后做桌面/手机或投影实渲与冷读，不把选中路由就算成美学通过。查看现有参考：[制作入口](production-routes.md)、[三模块](three-quality-engines.md)、[成品门槛](production-gate.md)。

## 分组率输入示例

```json
{
  "request": "画一张图，标出这周需要复核的设备。",
  "delivery": "figure",
  "chart": {
    "kind": "rateBreadth",
    "metric": "一次通过率",
    "groupLabel": "设备",
    "periods": ["第 14 周", "第 15 周"],
    "source": "模拟数据 · 2026 年质检记录",
    "basis": "一次通过件数 / 报检件数。两台设备覆盖全部工件，每件只计一次。",
    "comparable": true,
    "completePartition": true,
    "groups": [
      {"name":"甲机","before":{"count":99,"total":100},"after":{"count":190,"total":200}},
      {"name":"乙机","before":{"count":95,"total":100},"after":{"count":94,"total":100}}
    ],
    "rule": {
      "direction":"decrease",
      "operator":"greaterThan",
      "thresholdPp":"1",
      "minGroups":2,
      "localAction":"本班复核{groups}",
      "sharedAction":"两台设备本班一起复核",
      "noAction":"照常抽检"
    }
  }
}
```

甲机下降 4 个百分点，乙机恰好下降 1 个百分点。规则为严格超过，故只复核甲机。若各组独立处理，按[分组率与处理范围](rate-breadth.md)使用 independent，省略跨组条件。

两期经营报告需要区分收入增减、容量利用和试验建议时，可提交[供给与使用分析](capacity-analysis.md)的三章计划。
