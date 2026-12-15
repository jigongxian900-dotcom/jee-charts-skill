# 见数 · 十个数据现场 / Field Notes

[进入作品集](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/) · [十份输入](../../docs/portfolio/data) · [制作入口](../../scripts/first-draft-entry.cjs)

这是十道独立的模拟题。案例名、地点与数字均为演示设定，不对应真实经营记录。中文版作品不依赖在线数据服务。打开下载的 HTML 时请允许本地 JavaScript 运行。

| 案例 | 需要看到的关系 | 如何核对 |
| --- | --- | --- |
| [01 最后一排](../../docs/portfolio/seats.html) | 剩余票数与有效连座 | 每排分三个座区。对每段连续空座，以座位数除以同行人数向下取整，再求和。19:30 有 48 个空座；两人同行最多 10 组、三人 5 组、四人 3 组。 |
| [02 等风小一些](../../docs/portfolio/wind.html) | 单小时风速与连续窗口 | 28 天 × 24 小时。只评估 00 至 21 点这 22 个起点，不跨日。连续三个逐小时均值都 ≤ 4 米/秒时，01 点开始有 21 天满足条件，06 点开始有 7 天。 |
| [03 不变的 58 家](../../docs/portfolio/flow.html) | 总数变化与同店流向 | 120 个独立编号。每家按月目标达成率分成 ≥100%、[80%,100%)、&lt;80% 三档。41 家保持达标，17 家刚达标，17 家降档至未达标。 |
| [04 苗圃复查](../../docs/portfolio/seeds.html) | 总体比例与独立复查阈值 | 春播 765/1,100，秋播 624/850。按未取整分数计算总体提高 3.87 个百分点。单个品种下降至少 4 个百分点即复查，包含刚好下降 4 个百分点的鼠尾草。 |
| [05 白沙线](../../docs/portfolio/ferry.html) | 票款变化、班次与单班收入 | 四线票款从 119,200 元到 128,800 元。白沙线每班 80 张降至 65 张；增加的 6 班不能单独解释客流。试航规则为建议，不宣称收益。 |
| [06 巷尾修理铺](../../docs/portfolio/repair.html) | 月末余额与久候件分类 | 260 + 176 − 124 = 312。收件超过 30 天的 114 件中，等零件 86、维修 15、待检测 10、待复验 3。原生 16:9 演示适合横屏；手机也可在[作品集里逐页读](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair)。 |
| [07 桥的另一岸](../../docs/portfolio/rivers.html) | 路网、时限与新增覆盖 | 18 个街区共 1,880 户。10 / 11 / 12 分钟内仅用旧桥可达 521 / 521 / 975 户。增设北桥分别新增 495 / 495 / 249 户；榆桥 0 / 84 / 0 户；南桥 430 / 522 / 557 户。给定双向边权，时间含边界；节点坐标不作距离。未连通单列。 |
| [08 同一张排期表](../../docs/portfolio/edition.html) | 交付量、逐刊缺口、带分母的达成率 | 八刊交付共 37,250 册。初雪的 2,100 册只计交付量，确认订单的七刊合计 35,150 / 38,100 = 92.3%。4,050 册逐刊短缺、1,100 册超交，合计净差 −2,950 册。候鸟 800 / 2,000 = 40%，达到 80% 还差 800 册。 |
| [09 夜里还有多热？](../../docs/portfolio/heat.html) | 8 站 × 31 夜的实测与缺测 | ≥28°C 时沿江新城 18 夜。城西货场实测 15 夜，4 夜缺测，可能有 15–19 夜。≥27°C 时沿江新城 25 夜，高于任何其他站点的上限。斜纹表示未知，不计为低温；上下界不是概率区间。 |
| [10 退货率的反差](../../docs/portfolio/returns.html) | 退货率与两期发货结构 | 每批发货均完整观察 30 天。3 月 1,722 / 20,000 = 8.61%，4 月 1,200 / 24,000 = 5.00%。先替换发货结构，中间值 4.15%，两步为 −4.46、+0.85 个百分点；先替换品类退货率，中间值 9.87%，两步为 +1.26、−4.87 个百分点。4 月按 3 月各类退货率估得 996 单，与实际差 204 单；各类差为 45、54、15、27、63 单。此算术比较不识别原因。 |

## 怎样复现

在仓库根目录使用 Node.js 20 或更高版本。重建会覆盖十个作品 HTML 与作品集首页。仅复核已有结果可直接运行第二条命令。

```sh
node examples/field-notes/build.cjs
node examples/field-notes/build.cjs --check
```

- **定制作品 01–03、07–10**：入口返回 `author`，意为未命中已核准的自动结构，需要为具体问题设计图形。七份独立作品源码与 JSON 一起构成案例。浏览器按数据重算座位、时间窗口、流向、路网最短时间、刊物排序、温度覆盖与退货率拆分。这些专门设计的图形不计入通用模板。更换题目后还需复核空间、标题和判断。
- **原生作品 04–06**：入口返回 `ready`，分别调用 `rate-breadth.cjs`、`build_editorial_report.cjs` 和 `build_evidence_deck.cjs`。输出只清除空行中的空格，未再以图片覆盖图表。标题、叙述与决策文字来自输入计划，不随任意替换数据自动改写。
- **首页**：`gallery.html` 共用第一件作品的图与交互。其余九件用浏览器截图导览，独立作品始终可直接打开。没有外部分析脚本或远程字体。

可选的截图与浏览器复核需要 `playwright-core` 和 Chromium，必要时用 `JEE_BROWSER_PATH` 指定本地浏览器。截图受系统字体和浏览器版本影响，不要求跨平台字节一致。

```sh
node examples/field-notes/previews.cjs
node examples/field-notes/test.cjs
node examples/field-notes/exhibition-test.cjs
node examples/field-notes/scenarios-test.cjs
```

`test.cjs` 离线打开七个页面，检查五档视口宽度、首页本地链接和图片，按两种宽度复算全部场次与同行组合、风速窗口、门店矩阵与分组，并检查原生作品关键读数、预览切页与放映键盘操作。脚本不代替审美评审。

`exhibition-test.cjs` 在 320、390、768、1,024 和 1,440 像素视口离线检查首页及 07–08。独立全点对最短路算法复算 18 街区、三条候选路径和三种时限，检查展示的路线分段和、断路、键盘操作及原数下载。另查三种排期图的标记数、文本边界、未确认订单与计算结论。浏览器几何检查只覆盖这两张主图的文字，不代表所有设备都通过排版审查。

`scenarios-test.cjs` 检查 09、10 的温度读数、缺测上限、逐日选择、品类分母、两种替换顺序、分享定位、键盘操作和下载数据。仅重拍这两份预览可用 `node examples/field-notes/previews.cjs --scenarios`。图形、交互及特定结论由独立源码生成，选图入口返回 `author`，并非两个可套用任意数据的模板。

## Reproduction notes

Cases 01–03 and 07–10 are bespoke HTML/SVG designs following the author route. Cases 04–06 pass new editorial inputs through the native figure, report and HTML deck builders. Blank-line whitespace is normalized. Run the commands above from the repository root. Preview captures include the first viewport of the continuous ferry report and all five slides of the repair-shop presentation. Use the gallery links to open each complete work. All data is synthetic.

Case 07 uses a fictional weighted graph, not measured walking times or geographic distances. The site computes multi-source shortest paths from the libraries. An independent all-pairs algorithm checks the times, with a separate disconnected-block test. Case 08 excludes a missing order from rates and shortfalls but keeps its deliveries in the eight-title total. The figures, interactions and editorial labels are designed for these specific inputs. Changing the dataset requires reviewing the labels, assumptions and downstream decisions.

Case 09 tracks 31 nights across eight fictional stations. A hatched tile is missing, not cold; the count range is a deterministic bound, not a confidence interval. Case 10 compares two fully observed shipment cohorts. The two substitution orders produce different intermediate rates (4.15% and 9.87%) but the same −3.61 percentage point change. It does not infer a cause. These two bespoke cases use the skill's author route; they are not additional templates.
