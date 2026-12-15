# 见数 · 专题写作室

六份自读报告，每份三章；六套会场演示，每套四页。**共十二套**，按需要回答的问题计数，不把页面、图层、配色、截图或中英文说明另算一套。全部是虚构情境和合成数据。图表、计算与版式在本目录实现；离线可读，没有外部字体、跟踪脚本或上传接口。

## 改一组数，生成自己的版本

需要 Node.js 20 以上。从仓库根目录执行，无需安装前端依赖：

~~~sh
node scripts/first-draft-entry.cjs docs/templates/editorial/lasttrain.json --inspect
node examples/editorial-templates/build.cjs docs/templates/editorial/lasttrain.json my-train.html
~~~

第一个命令会返回 `author`，表示这份输入需要专项编排，而不是已准备好的原生 `plan`。第二个命令是这十二道题各自对应的专项编排器，**不是**把原始业务表或自然语言直接交给通用首稿入口。预览为独立 HTML，演示可用方向键、翻页按钮或水平轻扫。横屏按 16:9 投影，窄屏竖向阅读；不提供可编辑 PPTX。

1. 从下表下载一个 JSON，另存一份。保留 `template`、`delivery`；`request` 和 `columns` 是阅读说明，改说明不会改动计算逻辑。`period` 和 `source` 是成品上的期间和来源，均需填写，最长 35 字。
2. 按对应列序修改 `data.rows`，同时复核 `data` 中的门槛和其他参数。组名需唯一，建议不超过三个汉字（最多六个字符）；数字不用逗号、货币符号或百分号。未知值不要填零。只有潮汐和留存示例允许明确的空值。
3. 将命令中的输入替换为新 JSON，输出改为**尚不存在**的 HTML 文件名。程序会拒绝覆盖和不符合相应约束的输入。不要把敏感数据和本地重建结果提交到公开仓库。
4. 核对图上分母、单位、期间、并列及结论。换题材、长标签、大数或极端小样本需重新检查版面和文字是否仍合适；当前判断文字只在对应业务假设下有效。

例如，把末班加座的 `data.extra` 从 56 改为 80，最优方案中实际可增加的人数从 56 变为 76，最终候补从 89 降为 69。超过候补人数的新增席位不计入受益者。若改的是时间窗而非席位数，要先按新窗口重做分班统计。

## 连续自读报告

| 作品与数据 | 输入列与条件 | 怎样读 |
| --- | --- | --- |
| [海岛邮路](../../docs/templates/editorial/post.html) · [JSON](../../docs/templates/editorial/post.json) | 2–5 条线路；名称、上期准点件、上期总件、本期准点件、本期总件。线路互斥且完整，两期分母均为正。 | 先按实际件量合并，再以上期件量给本期各线准点率加权。91.96% 是固定结构的假设值，不是本期实际值。 |
| [山谷果园](../../docs/templates/editorial/grove.html) · [JSON](../../docs/templates/editorial/grove.json) | 2–6 个品种；名称、上季公斤、上季均价、本季公斤、本季均价。均价按元/公斤，同规格。 | 数量差乘两季平均单价，单价差乘两季平均数量，两项相加与收入净变化逐品种对账。 |
| [赤潮标尺](../../docs/templates/editorial/tide.html) · [JSON](../../docs/templates/editorial/tide.json) | 2–6 站；站名、从 00 时起 4–12 个等长逐时读数，万细胞/升。缺测填 `null`；`threshold` 严格大于，`run` 最少连续小时。 | 缺测分别视为未超过和可能超过，算连续长度上下界。实测已触发的站不因缺测撤销；只判断观察窗内。 |
| [夜读来信](../../docs/templates/editorial/midnight.html) · [JSON](../../docs/templates/editorial/midnight.json) | 3–6 个按周连续入组的批次；批次名、首访人数、其后每周持续到馆人数。每行数字列数与批次数相同，未到期尾部填 `null`。 | 不允许离开后回流。单周流失分母只用走完整周的批次在上一步仍到馆的人数；零分母停止计算。 |
| [布样暗房](../../docs/templates/editorial/loom.html) · [JSON](../../docs/templates/editorial/loom.json) | 2–6 批；名称和 5–24 个非负色差值。`limit` 为上限，等于上限算合格。 | 逐点展开。分位数按从零起算的 (样本数−1)×分位线性插值。P90 高不等于超限率最高。 |
| [海风频率](../../docs/templates/editorial/airtime.html) · [JSON](../../docs/templates/editorial/airtime.json) | 3–5 个时段；第一列为原时段，其后各列按相同行序记录本期去向人数。行列合计必须为正。 | 对角为同一批听众未改变时段；转入减转出是净增。只有一一匹配的固定样本才有资格连线。 |

## 会场演示

| 作品与数据 | 输入列与条件 | 最后一页要做的决定 |
| --- | --- | --- |
| [末班加座](../../docs/templates/editorial/lasttrain.html) · [JSON](../../docs/templates/editorial/lasttrain.json) | 3–6 班；班名、人数、原座位。`extra` 为单节新增座位，正整数。 | 逐班试算分配给一班的收益，取候补与新增座位的较小者。并列时先列输入靠前的班次。 |
| [印厂停机](../../docs/templates/editorial/press.html) · [JSON](../../docs/templates/editorial/press.json) | 3–6 类；类别、依次发生的 1–16 次正整数停机分钟，不得重叠。 | 对照总时长、次数和影响最大的一次；每类去掉一次最大值，检验排序对极值的敏感度。 |
| [窑火试制](../../docs/templates/editorial/kiln.html) · [JSON](../../docs/templates/editorial/kiln.json) | 3–6 种；工艺、投坯、合格数、整窑成本（元）。`minimum` 为最少合格件。合格数须为正。 | 先按交付底线筛选，再用合格件数摊整窑成本；若全部不达标，停止推荐。 |
| [群星排班](../../docs/templates/editorial/observatory.html) · [JSON](../../docs/templates/editorial/observatory.json) | 3–6 项；名称、起始、结束、积分。时间为从 18:00 起算的整小时，范围 0–12。 | 枚举不重叠的固定窗口组合，端点相接允许。与强制选择单项最高分比较，按积分合计选择。 |
| [开幕之前](../../docs/templates/editorial/reserve.html) · [JSON](../../docs/templates/editorial/reserve.json) | 3–6 周；周名、到账、付出，均为万元。`opening` 为期初，`floor` 为底线，均为非负整数。 | 对比按期与全部迟一周到账两种情景；补足额是期初与各周末的最低余额距底线之差，负值取零。 |
| [书店入会](../../docs/templates/editorial/bookshop.html) · [JSON](../../docs/templates/editorial/bookshop.json) | 4–6 步；步骤、同批去重到达人数，必须为正且不递增。`lift` 为逐步测试的百分点增量。 | 每次只提高一步，上限 100%，其余比率不变；比较期望增量，不把独立情景相加。 |

## 回归与截图

~~~sh
node examples/editorial-templates/test.cjs
node examples/editorial-templates/preview.cjs
node examples/editorial-templates/audit.cjs
~~~

- `test.cjs`：核验 12 份输入的官方编排分支、源码重建一致性、文件存在、换数后的真实 CLI 输出、拒绝覆盖与无效值。用系统临时文件，不改示例。
- `preview.cjs`：可选，使用 `playwright-core` 和 Chromium；检查六种屏宽、演示各页、按钮、键盘和浏览器错误。`--thumbnail` 会重拍并覆盖 12 张首屏 PNG，非日常测试所需。
- `audit.cjs`：可选，调用仓库的 `artifact_preflight.cjs`。静态报告不测不存在的翻页功能；演示检查可逆切页、键盘焦点和减少动态偏好。运行环境可通过 `PLAYWRIGHT_MODULE`、`JEE_BROWSER_PATH` 指定本机已安装的模块与浏览器路径。
- 这些检查不验证真实数据来源，也不代表对所有题目、浏览器和字号做过审美评审。

## In English

Twelve original synthetic case studies: six three-section reports and six four-slide HTML presentations. These are purpose-built **author** routes, not twelve new automatic recognition engines. The JSON files above contain the input columns and editable data. Keep the template ID and delivery mode, replace the numbers, period and source, then run `node examples/editorial-templates/build.cjs INPUT.json NEW.html` from the repository root. No network access or external assets are needed. Check labels, assumptions and unusually long values before using the output. Use arrow keys or swipe to advance a presentation. No editable PowerPoint file is implied.
