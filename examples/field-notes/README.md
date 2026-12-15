# 见数 · 六个数据现场 / Field Notes

[进入作品集](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/) · [六份输入](../../docs/portfolio/data) · [制作入口](../../scripts/first-draft-entry.cjs)

这是六道独立的模拟题。案例名、地点与数字均为演示设定，不对应真实经营记录。中文版作品不依赖在线数据服务。打开下载的 HTML 时请允许本地 JavaScript 运行。

| 案例 | 需要看到的关系 | 如何核对 |
| --- | --- | --- |
| [01 最后一排](../../docs/portfolio/seats.html) | 剩余票数与有效连座 | 每排分三个座区。对每段连续空座，以座位数除以同行人数向下取整，再求和。19:30 有 48 个空座；两人同行最多 10 组、三人 5 组、四人 3 组。 |
| [02 等风小一些](../../docs/portfolio/wind.html) | 单小时风速与连续窗口 | 28 天 × 24 小时。只评估 00 至 21 点这 22 个起点，不跨日。连续三个逐小时均值都 ≤ 4 米/秒时，01 点开始有 21 天满足条件，06 点开始有 7 天。 |
| [03 不变的 58 家](../../docs/portfolio/flow.html) | 总数变化与同店流向 | 120 个独立编号。每家按月目标达成率分成 ≥100%、[80%,100%)、&lt;80% 三档。41 家保持达标，17 家刚达标，17 家降档至未达标。 |
| [04 苗圃复查](../../docs/portfolio/seeds.html) | 总体比例与独立复查阈值 | 春播 765/1,100，秋播 624/850。按未取整分数计算总体提高 3.87 个百分点。单个品种下降至少 4 个百分点即复查，包含刚好下降 4 个百分点的鼠尾草。 |
| [05 白沙线](../../docs/portfolio/ferry.html) | 票款变化、班次与单班收入 | 四线票款从 119,200 元到 128,800 元。白沙线每班 80 张降至 65 张；增加的 6 班不能单独解释客流。试航规则为建议，不宣称收益。 |
| [06 巷尾修理铺](../../docs/portfolio/repair.html) | 月末余额与久候件分类 | 260 + 176 − 124 = 312。收件超过 30 天的 114 件中，等零件 86、维修 15、待检测 10、待复验 3。原生 16:9 演示适合横屏；手机也可在[作品集里逐页读](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair)。 |

## 怎样复现

在仓库根目录使用 Node.js 20 或更高版本。重建会覆盖六个作品 HTML 与作品集首页。仅复核已有结果可直接运行第二条命令。

```sh
node examples/field-notes/build.cjs
node examples/field-notes/build.cjs --check
```

- **定制作品 01–03**：入口返回 `author`，意为未命中已核准的自动结构，需要为具体问题设计图形。三份模板和 JSON 共同构成作品，浏览器按实际数据重算座位、时间窗口和流向。它们不是三个额外的通用图型。更换题目后还需复核空间、标题和判断。
- **原生作品 04–06**：入口返回 `ready`，分别调用 `rate-breadth.cjs`、`build_editorial_report.cjs` 和 `build_evidence_deck.cjs`。输出只清除空行中的空格，未再以图片覆盖图表。标题、叙述与决策文字来自输入计划，不随任意替换数据自动改写。
- **首页**：`gallery.html` 共用第一件作品的图与交互。其余五件用浏览器截图导览，独立作品始终可直接打开。没有外部分析脚本或远程字体。

可选的截图与浏览器复核需要 `playwright-core` 和 Chromium，必要时用 `JEE_BROWSER_PATH` 指定本地浏览器。截图受系统字体和浏览器版本影响，不要求跨平台字节一致。

```sh
node examples/field-notes/previews.cjs
node examples/field-notes/test.cjs
```

`test.cjs` 离线打开七个页面，检查五档视口宽度、首页本地链接和图片，按两种宽度复算全部场次与同行组合、风速窗口、门店矩阵与分组，并检查原生作品关键读数、预览切页与放映键盘操作。脚本不代替审美评审。

## Reproduction notes

Cases 01–03 are bespoke HTML/SVG designs following the author route. Cases 04–06 pass new editorial inputs through the native figure, report and HTML deck builders. Blank-line whitespace is normalized. Run the commands above from the repository root. Preview captures include the first viewport of the continuous ferry report and all five slides of the repair-shop presentation. Use the gallery links to open each complete work. All data is synthetic.
