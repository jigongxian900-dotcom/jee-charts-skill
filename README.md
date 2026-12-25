<a href="https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix">
  <picture>
    <source media="(max-width: 640px)" srcset="assets/readme/ledger-zh-mobile.svg">
    <img src="assets/readme/ledger-zh.svg" width="100%" alt="Jee Charts：模拟订单中总体退货率从 8.61% 降到 5.00%，五类商品的退货率却都上升。">
  </picture>
</a>

**Jee Charts** 是给 AI 助手用的数据可视化 Skill。用自己的表做定制信息图、看板、连续报告或 HTML 演示。图形按业务问题设计，结论能回到源数据。

**Jee Charts 7.5.0**　照片可以交代现场，生成图可以表现陌生场景。数值、比例、坐标和标签都由源数据绘制。移去图片后仍要读得准。纯图表能讲清问题时，可以直接交付。

**[切换发货结构，看退货率如何变化](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix)** · [25 秒横版作品片](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/reel/) · [Jee 作品展](https://jigongxian900-dotcom.github.io/jee-charts-skill/jee/#charts) · [English](README.en.md)

三月退货率最高的两类商品，占发货量的 75%；四月只占 27.5%。总体变好不等于品类变好。[核对模拟订单](docs/portfolio/data/returns.json) · [固定三月结构重算](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates)

[用自己的表](#用自己的表怎么开始) · [安装](#安装与第一次使用)

## 十五份 7.3 首稿，逐份可以打开

[![回声黑胶制造社：现行版原作预览](docs/portfolio/7-3/preview/H02.jpg)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/H02.html)

**[看完整十五份作品](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/)** · [ASML：增速和增量](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/R03.html) · [LEGO：利润到现金](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/R05.html) · [卫星地面站：读 20 页运营年鉴](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/U05.html)

五份主题作品用图形讲清数据，五份企业分析附财报原始披露，五份跨行业作品使用合成数据。作品直接打开，无需注册；可下载的 PDF 和配置列在对应作品旁。

## 六种问题，不用同一种图

| 座席图 · 谁还能坐在一起 | 热力图 · 没有读数，还能判第一吗 |
| --- | --- |
| [![342 个席位一一对应模拟数据，连线标记可同坐的 10 对](docs/portfolio/images/seats.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) | [![八个站的最低气温，斜纹标记缺测](docs/portfolio/images/heat.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) |
| 有 48 张空票，双人同行最多只能坐 10 组。改成四人，再重新排一遍。 | 18 个夜晚未必是第一。把最低温从 28°C 改成 27°C，看排名能不能定。 |

- **状态迁移** · [120 家书店的流向图](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#top)。两月都是 58 家达标，分别筛出 17 家新达标和 17 家跌出。
- **地图与网络** · [三座桥的步行覆盖](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#10)。多给 1 分钟，重新选桥，而不是把圈画得更大。
- **同表多解** · [印厂排期的三种表达](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap)。交付、欠交与复核看同一份订单，换判断就换图形。
- **动态图** · [晚高峰按时刻切换](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/motion/rhythm.html)。同一天的总量不告诉你哪一班先增援，试着切换时段。

## 不只是一张图

| 交付 | 看成品，动手试 |
| --- | --- |
| [数据看板 · 园区充电](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | 换一周，找出哪天峰值功率超限。 |
| [连续报告 · 白沙线](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) | 票款多了 9,600 元，每班却少卖 15 张。逐章查增收来自哪里。 |
| [会议演示 · 晚餐配送](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) | 到第 13 页补传东岸订单。5 单打平，6 单就改派。 |

[查看 78 个可复用样例](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/)：66 个单图、6 篇连续报告、6 套 HTML 演示。单图可在网页粘贴数字并导出 SVG、HTML 或 JSON。报告和演示各有数据与编排结构。

## 用自己的表，怎么开始？

1. **先试图，不用安装。** 打开[实际与目标模板](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bullet)，粘贴有实际值和目标值的表。核一下单位和分母，确认图里能不能读出缺口，再导出。
2. **有新问题，用 Skill 从头设计。** 在项目里运行下面的命令。把表、业务问题和交付格式交给 Agent，点名 Jee Charts。[手动安装与排错](#安装与第一次使用)。

~~~sh
npx skills add jigongxian900-dotcom/jee-charts-skill --skill jee-charts
~~~

3. **先复算，再分发。** 用[退货模拟订单](docs/portfolio/data/returns.json)做一次：让 Agent 算两个月的总体率和各品类率，把分母留在图中，再固定三月发货结构重算四月。对照[示例](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates)：固定三月结构后，四月为 **9.87%**，不是 5.00%。生成的 HTML 可能内嵌输入数据，发送前先核对字段与读者权限。

[筛出 17 家新达标书店](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/) · [English](README.en.md) · [Jee 系列](https://jigongxian900-dotcom.github.io/jee-charts-skill/jee/) · [Jee PPT](https://jigongxian900-dotcom.github.io/jee-ppt-skill/) · [Jee Brand](https://jigongxian900-dotcom.github.io/jee-brand-skill/) · [Pro 与商用](https://jigongxian900-dotcom.github.io/jee-charts-skill/jee/pro.html)

[商业授权](COMMERCIAL.md) · [许可范围](LICENSE-SCOPE.md)

<details>
<summary>展开十个案例：原图、下载与验算</summary>

## 想做哪一种？

| 交付 | 打开作品，改一个条件 |
| --- | --- |
| [定制信息图](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) | 剧场有 48 张空票。同行人数从 2 改为 4，能坐下的组数从 10 变成 3。 |
| [数据看板](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | 切换周次，对照每天的功率峰值和上限，决定下周优惠要不要避开高峰。 |
| [交互归因](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) | 五类商品的退货率都升了，总体却从 8.61% 降到 5.00%。固定品类占比，再算一次。 |
| [连续报告](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) | 白沙线多收 9,600 元，为什么每班反而少卖 15 张票？沿着三章图表核对。 |
| [会议演示](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) | 在第 13 页增加东岸回传的延迟单，试试哪一单会改变支援顺序。 |

作品都用模拟数据，点图就能操作。想用自己的表，先试[粘贴数据生成单图](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bullet)。定制信息图会根据问题重新设计，不是每张都能一键换数。

## 01　最后一排：空票不等于连座

**剧场还剩 48 张票，能卖给 24 对观众吗？**

[![最后一排：342 个座位逐一排开，橙线连起可同坐的 10 对，另 28 张票无法再配对](docs/portfolio/images/seats.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/)

最多 **10 对**，其中 6 对得坐最后一排。把同行人数换成 4，整场只够坐 3 组。[换个场次试试 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) · [核对原始座位](docs/portfolio/data/seats.json)

## 看板用来追查，演示用来决定

| [园区充电周报](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | [晚餐晚到了，支援先去哪？](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) |
| --- | --- |
| [![充电看板，功率峰值与容量上限](docs/showcase/media/kpi.jpg)](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | [![配送演示，北城和东岸的延迟对比](docs/showcase/media/dispatch-1.jpg)](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) |
| **428 kW** 是峰值功率。换一周，看最先需要处理的指标是否改变。展开「核对每日峰值、收入及分母」，可以查回原数。 | **北城 34 单，东岸 29 单**。东岸多报 5 单刚好打平，再多 1 单才改派。试试[放映 19 页](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html)，或[下载原数](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-data.json)。 |

## 两种现场：数据新闻与经营复核

| [09　夜里还有多热？ ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) | [10　退货率的反差 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) |
| --- | --- |
| [![夜间最低温：沿江新城有 18 夜达到 28°C，城西货场因缺测可能有 15 至 19 夜](docs/portfolio/images/heat.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) | [![青原户外：总体由 8.61% 降至 5.00%，五个品类退货率却都上升](docs/portfolio/images/returns.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) |
| **18 夜是不是第一？** 沿江新城有 18 夜最低温达到 28°C。城西货场已知 15 夜，另有 4 夜缺测。把门槛改为 [27°C](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#27)，再看有没有站点能追上。 | **总退货率下降，五类却全在升。** 只换发货结构就能从 8.61% 降到 4.15%。4 月实际 5.00%，比基准多退 204 单，其中头巾多 63 单。先查原因，不把算术拆分当成质量结论。 |
| [查 31 天逐站气温](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) · [八站数据](docs/portfolio/data/heat.json) | [调换计算顺序](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates) · [两月订单](docs/portfolio/data/returns.json) |

两件均为模拟数据，按各自问题定制。气象报道用斜纹标缺测，经营复核用同一把尺比较总体和分组。两者都能下载 HTML 离线使用。[浏览十个现场](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#new)

总体从 **8.61% 降到 5.00%**。退货率最高的两类商品，发货占比从 75% 降到 27.5%。[原数](docs/portfolio/data/returns.json)

**[观看 16 秒演示 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/film/)** · **[打开交互案例 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix)**

<picture>
  <source media="(max-width: 640px)" srcset="docs/portfolio/film/click-mobile.gif">
  <img src="docs/portfolio/film/click-wide.gif" width="760" alt="在两个假设间切换，4.15% 变为 9.87%。">
</picture>

## 同一张排期表，先查哪本刊物？

印厂刚交付 37,250 册。出库员、排印员和质检员拿到同一张表，第一件要做的事却不同。

| [抽查交付量 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#volume) | [安排补印 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) | [复核进度 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#rate) |
| --- | --- | --- |
| [![按交付量排列的八摞刊物，每格五百册](docs/portfolio/images/edition.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#volume) | [![七种刊物相对订单的短缺及超交](docs/portfolio/images/edition-2.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) | [![按订单量和完成率定位七种刊物](docs/portfolio/images/edition-3.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#rate) |
| **《潮生》12,600 册**。出库量最大，先核单。 | **《故道》缺 2,100 册**。一本就占待补量的 51.9%。 | **《候鸟》只交了 40%**。要到 80% 复核线，还差 800 册。 |

七本有订单的刊物，交付比订单合计少 2,950 册。但《潮生》和《风向》多交的 1,100 册不能替别的刊物补缺，**逐刊还得补 4,050 册**。《初雪》的订单待核，只计交付量。[打开交互图](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) · [核对八行原数](docs/portfolio/data/edition.json)

这是十个原创模拟案例之一。点图可操作，点输入可复算。想用自己的数据，先试[不用安装的换数模板](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b)；需要定制，直接看[安装与第一次使用](#安装与第一次使用)。

## 07　桥的另一岸：多给一分钟，选址就变了

[![三座候选桥、旧桥和三所图书馆，按东岸 18 个街区逐一计算步行时间](docs/portfolio/images/rivers.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#10)

[限时 10 分钟](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#10)，北桥新增覆盖 495 户，比南桥多 65 户。[改成 11 分钟](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#11)，点 C5 看分段用时：92 户刚好赶上，南桥反超 27 户。[再给一分钟](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#12)，连原本只走旧桥的覆盖数也变了。

这是**模拟路网示意**。给定每段步行分钟数，计算到任一图书馆的最短时间，扣除只走旧桥就能覆盖的住户。图上距离不表示实地距离，断路单列为未连通。[节点与边](docs/portfolio/data/rivers.json) · [计算与绘图](examples/field-notes/rivers.html) · [区域地图案例](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/geospatial/story.html)

## 选一个问题，动手改条件

| 02　几点能连录三小时海浪？ | 03　两个月达标的都是那 58 家吗？ |
| --- | --- |
| [![海岛录音：逐小时风速与连续达标日数](docs/portfolio/images/wind.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html) | [![同店迁移：九条流向与对应门店数](docs/portfolio/images/flow.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) |
| 凌晨一点开机有 21 天达标，早上六点只有 7 天。[改变风速上限](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html) · [672 个读数](docs/portfolio/data/wind.json) | 连续达标的只有 41 家。17 家进，17 家出。[追踪九条流向](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) · [120 家店](docs/portfolio/data/flow.json) |

## 05　白沙线 · 三章连续报告

[![白沙线月报：四条航线的两期票款、规模与增减](docs/portfolio/images/ferry.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html)

白沙线多开六班，票款多收 9,600 元，平均每班却少卖 15 张票。先看四条航线各自增减，再把客流变化拆到班次和售票率，最后决定下一轮怎么试。[读完三章 ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) · [查看数据和计算口径](docs/portfolio/data/ferry.json)

## 单图与演示

| 04　苗圃复查 · 单图 | 06　巷尾修理铺 · 演示 |
| --- | --- |
| [![五个品种的出芽率和复查阈值](docs/portfolio/images/seeds.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) | [![六月收件、完工与积压的数量核对](docs/portfolio/images/repair-2.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) [![超期 114 件中有 86 件在等零件](docs/portfolio/images/repair-4.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair) |
| 总体出芽率上升，薄荷和鼠尾草为什么要复查？[查看边界值](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) · [输入](docs/portfolio/data/seeds.json) | 六月末 312 件没修完，先处理哪批？[横屏放映](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) · [手机逐页读](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair) · [输入](docs/portfolio/data/repair.json) |

## 换一组数据，判断还成立吗？

[66 个单图模板](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart)　 [6 篇连续报告](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report)　 [6 套 HTML 演示](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck)

| 达标进出账 · 单图 | 赤潮标尺 · 报告 | 群星排班 · 演示 |
| --- | --- | --- |
| [![100 家同店：13 家新达标，17 家跌出](docs/templates/transition.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [![用颜色与缺测标记判断连续越线](docs/templates/editorial/tide.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [![同一晚的可用观测时间窗](docs/templates/editorial/observatory.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |
| [达标净减 4 家，实际换了多少家？](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [空白读数会改变预警吗？](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [只挑最高分，会错过什么组合？](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |

单图能直接粘贴表格，换数后导出 SVG、HTML 和 JSON。连续报告与演示采用各自的编排脚本，替换 JSON 后在本地生成。[单图字段与使用说明](examples/template-library/README.md) · [报告与演示重建方法](examples/editorial-templates/README.md)

**怎样计数？** 78 套按用途和数据结构分为 66 + 6 + 6。配色、换一组示例数据、报告章节和演示页不重复计算。十个完整作品、[历史图谱](https://jigongxian900-dotcom.github.io/jee-charts-skill/)的 54 个固定数据示例和选图目录都不计入模板数。

## 按问题看十件作品

- **找出反差** · [退货率与发货结构](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) · [同店达标迁移](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html)
- **设定边界** · [八站夜温](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) · [苗圃复查](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html)
- **安排资源** · [三座桥的覆盖](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#11) · [同一张排期表](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap)
- **找可行组合** · [剧场连座](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) · [连续三小时录音](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html)
- **呈现结论** · [白沙线连续报告](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) · [修理铺五页演示](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html)

十件作品均用模拟数据。书店迁移图与退货分析按问题专门设计，不是安装后直接套用的模板。[图型目录](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/catalog.html#inventory) · [案例如何制作](examples/field-notes/README.md)

## 从你要做的判断出发

| 用途 | 先问一句 | 打开作品、试操作、核对依据 |
| --- | --- | --- |
| **缺测与排名** | 4 夜没读数，能排出第一名吗？ | [逐日查温](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) · [换门槛](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#27) · [核对缺测](docs/portfolio/data/heat.json) |
| **结构与分组** | 总体下降，为什么各组都在升？ | [看发货结构](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) · [固定结构](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates) · [核订单](docs/portfolio/data/returns.json) |
| **按问题选图** | 交付最多、欠交最多，是同一本吗？ | [换个判断](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) · [复杂选图](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/decision-atlas/index.html) · [八刊原数](docs/portfolio/data/edition.json) |
| **图型与量尺** | 计划量和完成率，能否共用一把尺？ | [换一组数据](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bullet) · [图型目录](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/catalog.html#inventory) · [核对偏差](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/target-gap) |
| **阈值与缺测** | 刚好下降 4 个百分点，要不要复查？ | [看复查线](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) · [缺测处理](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) · [五个品种](docs/portfolio/data/seeds.json) |
| **状态与路径** | 两个月同样多的达标店，谁进谁出？ | [追踪门店](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) · [节点关系](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/distribution-and-network/dependencies.html) · [120 家店](docs/portfolio/data/flow.json) |
| **空间与覆盖** | 只多给 1 分钟，选桥会反过来吗？ | [走一条路](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#11) · [区域地图](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/geospatial/story.html) · [模拟路网](docs/portfolio/data/rivers.json) |
| **看板与复盘** | 园区用电，先看异常还是拆开原因？ | [切换周次](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/kpi-operations/index.html) · [经营复盘](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/operating-story/report.html) · [同表多图](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/dashboard-atlas/atlas.html) |
| **连续阅读** | 票款增加了，为什么不能直接加班？ | [读完三章](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) · [换数报告](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report) · [航线数据](docs/portfolio/data/ferry.json) |
| **演示与交付** | 312 件没修完，会上先讲哪一批？ | [放映五页](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) · [演示模板](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck) · [查月末数](docs/portfolio/data/repair.json) |

[全部用途](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#use) · [图形选型依据](docs/catalog.md) · [机器可读目录](assets/chart-inventory.json) · [同一组数据换图形、下载 SVG](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-shapes.html)

<a id="autonomous-examples"></a>

## 复杂业务与专题

| 要解决的问题 | 看案例或制作方法 |
| --- | --- |
| 一张单据、一个请求或一套房源被重复计算了吗？ | [应收交叉核对](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/receivables-reconciliation.html) · [租户匹配](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/tenant-unit-allocation.html) · [市政请求与工作量](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/civic-request-overlap.html) · [回归输入](examples/regression/README.md) |
| 怎样画流程、依赖关系和状态变化？ | [图形图谱](https://jigongxian900-dotcom.github.io/jee-charts-skill/diagram-atlas.html) · [流程](https://jigongxian900-dotcom.github.io/jee-charts-skill/workflow-diagrams.html) · [动效](https://jigongxian900-dotcom.github.io/jee-charts-skill/motion-gallery.html) · [知识图解](references/knowledge-visuals.md) |
| 有一份材料，如何组织成报告？ | [从材料提取证据](references/start-from-materials.md) · [年度复盘](references/annual-review.md) · [技术报告](references/model-technical-report.md) · [纸面、长文和演示](references/report-layouts.md) |
| 现有数据够不够支撑判断？ | [经营时间窗](references/operating-window.md) · [地理口径](references/geospatial-maps.md) · [专项入口索引](references/specialist-entry-index.md) |

<p>
  <a href="https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/reel/"><img src="docs/showcase/reel/cover.webp" width="100%" alt="Jee Charts 见数：定制信息图、交互分析、看板、连续报告和动态演示。"></a>
</p>



</details>

## 安装与第一次使用

**只想看成品？** 打开[最后一排](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html)，把同行人数从 2 改成 4。想离线看，下载作品页上的单个 HTML，或[下载整个仓库](https://github.com/jigongxian900-dotcom/jee-charts-skill/archive/refs/heads/main.zip)，解压后打开 `docs/portfolio/index.html`。浏览器即可，不需要密钥。

**要让 Agent 制作？** 在项目根目录运行这条命令，再选择使用的 Agent。

```sh
npx skills add jigongxian900-dotcom/jee-charts-skill --skill jee-charts
```

也可以用 Git 安装整个技能目录。

**Codex**

```sh
git clone https://github.com/jigongxian900-dotcom/jee-charts-skill.git .agents/skills/jee-charts
```

**Claude Code**

```sh
git clone https://github.com/jigongxian900-dotcom/jee-charts-skill.git .claude/skills/jee-charts
```

把数据交给 Agent，在 Codex 中点名 `$jee-charts`，在 Claude Code 中使用 `/jee-charts`。未识别时，指定安装目录中的 `SKILL.md`。

### 四个可复现的请求

在仓库根目录把对应 JSON 和下列任一条要求交给 Agent。对照原数和判断，版式不必相同。

1. **同题选图** · [输入](docs/portfolio/data/edition.json)：“用 jee-charts 读取 `docs/portfolio/data/edition.json`，分别回答抽查、补印和复核该先看谁。三幅图切换时保留原表；订单待核不能算 0。”
2. **空间比较** · [输入](docs/portfolio/data/rivers.json)：“用 jee-charts 比较三座桥在 10、11、12 分钟内各自新增多少户。给出 C5 到最近图书馆每段用时。标为示意图，不用直线距离。”
3. **连续报告** · [输入](docs/portfolio/data/ferry.json)：“用 jee-charts 把这份航线数据做成三章连续 HTML，先比较四条线，再解释白沙线票款与每班售票的反差，最后写下一轮怎样验证。口径随图，不加附表。”
4. **会议演示** · [输入](docs/portfolio/data/repair.json)：“用 jee-charts 生成五页 16:9 HTML。核对月初、收件、完工和月末数，区分全部待修与超过 30 天的物件，再说先处理谁。支持键盘翻页。”

[使用说明与排错](docs/usage.md) · [技能入口](SKILL.md) · [成品检查](references/production-gate.md)

## 不依赖 Agent，先复现一次

在技能目录使用 Node.js 20+；以下示例只需要内置模块。输出请用新的文件名。

```sh
node scripts/first-draft-entry.cjs examples/first-draft/quality.json --inspect
node scripts/first-draft-entry.cjs examples/first-draft/quality.json out/figure.html
node scripts/build_editorial_report.cjs examples/operating-story/retail-audit.json out/report.html
node scripts/build_evidence_deck.cjs examples/briefing/rate-ledger-native.json out/deck.html
```

可以把[设备样例](examples/first-draft/quality.json)里的 `rule.operator` 从 `greaterThan` 改为 `atLeast`，另存后重跑。乙机恰好下降 1 个百分点，前者不选，后者要选。演示中的 40/1,000 和 40/999 即使都显示为 4%，按原始计数判断也不同。

- **输入**：准备好范围、期间、单位、分母、阈值和缺测标记。制作入口读取结构化 JSON；报告和演示还需要编排计划。生成的 HTML 可能内嵌输入，分享前检查隐藏字段及读者权限。
- **输出**：`ready` 代表能生成 HTML；`author` 需要专门设计或切换制作方法；`review` 先复核数据和规则；`multiple` 需要拆成交付物。以上都不是审美评分。HTML 演示不等于可编辑 PPTX。[入口说明](references/first-draft-entry.md)
- **作品复核**：运行 `node examples/field-notes/build.cjs --check` 复核十份 HTML 和首页。01–03、07–10 是 `author` 路径下专门编写的图形、交互和算法；04–06 由现役单图、报告和演示脚本直接生成。首页的切图与导览属于展示层。浏览器测试另需 Playwright 和 Chromium。[复算、窄屏与键盘检查](examples/field-notes/README.md)

## 仓库里有什么

现行公开版为 **7.5.0**。历版作品标注原有来源，不冒充本次首稿。[发布范围](PUBLIC-RELEASE.md) · [能力与限制](references/capability-evidence.md)

| 路径 | 内容 |
| --- | --- |
| [SKILL.md](SKILL.md) · [references/](references/) | Agent 入口、选图和检查方法 |
| [scripts/](scripts/) · [examples/first-draft/](examples/first-draft/) | 生成脚本、测试与可运行输入 |
| [docs/portfolio/](docs/portfolio/) · [examples/field-notes/](examples/field-notes/) | 十个完整作品、数据、定制源码与验证 |
| [docs/templates/](docs/templates/) · [examples/template-library/](examples/template-library/) · [examples/editorial-templates/](examples/editorial-templates/) | 换数模板与重建方法 |
| [往期案例](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/) · [早期展厅](https://jigongxian900-dotcom.github.io/jee-charts-skill/studio/) | 保留原链接的历史作品 |

## Jee 系列

| 作品站 | 适用场景 | GitHub |
| --- | --- | --- |
| [Jee Charts](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/) | 选图、验证数据、报告与 HTML 演示 | [jee-charts-skill](https://github.com/jigongxian900-dotcom/jee-charts-skill) |
| [Jee PPT](https://jigongxian900-dotcom.github.io/jee-ppt-skill/) | 演示设计、版式与可编辑还原 | [jee-ppt-skill](https://github.com/jigongxian900-dotcom/jee-ppt-skill) |
| [Jee Brand](https://jigongxian900-dotcom.github.io/jee-brand-skill/) | 品牌识别与物料延展 | [jee-brand-skill](https://github.com/jigongxian900-dotcom/jee-brand-skill) |

## 范围与许可

自 v5.3.0 起，新增原创内容与修改采用 [PolyForm Noncommercial 1.0.0](LICENSE)，商用另行书面授权。旧版 MIT 授权、单独标注许可的组件和第三方权利不变。[查看适用范围](LICENSE-SCOPE.md) · [商用说明](COMMERCIAL.md) · [第三方来源](THIRD_PARTY_NOTICES.md) · [贡献指南](CONTRIBUTING.md)
