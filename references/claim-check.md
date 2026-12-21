# 对照原数校验成品

抽取决定性的数和它指向的对象。独立地从原表算出第一名、最接近的对手与例外，包括单位、条件、起止或归属。并列就保留所有并列项。选择状态后再核一次，尤其注意缺测、边界和跨日。

标题、标注、坐标位置和点选详情使用同一个结果对象。不要手抄四遍。再从成品把它们分别读回来，与独立结果比。时间轴先区分起点和终点，不能拿桶标签替代事件发生时间。查到矛盾时查到底稿，改完重新渲染。

网页可把已载入的 Playwright 页面传给 [claim-proof.cjs](../scripts/claim-proof.cjs)。用覆盖所有同类标注的选择器定位实际文本节点。单条必须只有一处可见。并列或重复处传字符串数组，例如 expected 为 ["甲 8%", "乙 8%"]，按全部字面和出现次数匹配，忽略顺序。按 DOM 顺序表达名次时加 ordered: true。若视觉位置与 DOM 顺序不同，还要实测图元位置。传入 restoredClaims 可在每次键盘回到首项且详情出现后复读标注。异步动画另在稳定帧再验。期望值从独立复算得到。示例里两处标注都要核对。

```js
const verify = require('./scripts/claim-proof.cjs');
const report = await verify(page, {
  claims: [
    {selector: 'h1', expected: headlineFromAudit},
    {selector: '.peak-label', expected: labelFromAudit}
  ],
  restoredClaims: [{selector:'h1', expected: headlineAfterReturnToP03}],
  marks: '[data-k]', detail: '#detail', keys: ['P03', 'P17']
});
if (!report.passed) throw Error(JSON.stringify(report.issues));
```

用两个不同的、能在详情中唯一辨识的编号。脚本检查两种按键和回切，在检测结束时选中第一项。无此控件时省去 restoredClaims、marks、detail、keys。编号可能互为子串时另核对独立编号字段。SVG 组与 HTML 按钮可以共用选取函数。键盘直接调用它，不能假定图形对象都有 click 方法。检查完重置页面，用鼠标再走一遍，观察焦点、底色、遮挡和动效结束后的状态。脚本不判断数据坐标、字形、照片、画布或业务语义。
