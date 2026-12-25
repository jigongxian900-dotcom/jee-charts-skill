<a href="https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix">
  <picture>
    <source media="(max-width: 640px)" srcset="assets/readme/ledger-en-mobile.svg">
    <img src="assets/readme/ledger-en.svg" width="100%" alt="Jee Charts: total returns fell from 8.61% to 5.00% in a simulation, even as the return rate rose in every category.">
  </picture>
</a>

**Jee Charts** is a data visualization skill for AI agents. Turn your own data into graphics, dashboards, reports or HTML presentations. Each design answers a question and keeps the evidence available to check.

**Jee Charts 7.5.0** — Use photographs for context or generate an illustration when it helps. Keep every value, scale and label tied to the original data. A chart can stand on its own.

**[Change the shipment mix](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix)** · [25-second reel](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/reel/) · [Jee exhibition](https://jigongxian900-dotcom.github.io/jee-charts-skill/jee/#charts) · [中文](README.md)

The two categories with the highest March return rates made up 75% of shipments that month and only 27.5% in April. A better total is not the same as better categories. [Check the simulated orders](docs/portfolio/data/returns.json) · [Recalculate with March weights](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates)

[Bring your own data](#bring-your-own-data) · [Install](#install-and-use)

## Fifteen first drafts from 7.3

[![Record pressing: a preview of the actual 7.3 work](docs/portfolio/7-3/preview/H02.jpg)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/H02.html)

**[Browse all fifteen works](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/)** · [ASML: growth rate vs. growth contribution](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/R03.html) · [LEGO: profit vs. cash](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/R05.html) · [A complete 20-page satellite operations yearbook](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/7-3/U05.html)

Five thematic works, five analyses of public filings with sources, and five other industry briefs using synthetic data. Available PDFs and reusable configurations are linked beside their works. The examples are in Chinese.

## Six questions. Six different charts.

| Seat map · Who can still sit together? | Heatmap · Who leads when readings are missing? |
| --- | --- |
| [![342 seats mapped to the simulation, with lines joining 10 possible pairs](docs/portfolio/images/seats.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) | [![Eight stations with hatched cells marking missing minimum temperatures](docs/portfolio/images/heat.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) |
| Forty-eight empty seats fit only ten pairs. Choose a party of four and rerun the allocation. | Eighteen qualifying nights may not be first. Move the threshold from 28°C to 27°C to see whether the ranking changes. |

- **State changes** · [Follow 120 bookshops](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#top). Each month, 58 shops met target. Find the 17 newcomers and 17 departures.
- **Maps and networks** · [Walking times across three bridges](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#10). Add one minute and rerun the routes before switching bridges.
- **Multiple views of one table** · [Three ways to read a print schedule](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap). Delivery, shortfall and order verification require different charts.
- **Motion** · [Explore the evening rush hour](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/motion/rhythm.html). Switch between time windows to see where extra support should go.

## From a chart to a complete deliverable

| Deliverable | Try a real example |
| --- | --- |
| [Dashboard · Charging station review](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | Switch weeks and find which peak crossed the power limit. |
| [Report · The ferry line in three chapters](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) | Revenue increased by ¥9,600, but each departure sold 15 fewer tickets. Find out why. |
| [HTML deck · Dinner dispatch](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) | Add late reports on slide 13. Five more orders produce a tie. Six change the destination. |

[Browse 78 reusable examples](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/): 66 charts, 6 reports and 6 HTML presentations. Paste figures into a chart and export SVG, HTML or JSON. Reports and decks have separate data and layout requirements.

## Bring your own data

1. **Try a chart without installing anything.** Open the [actual vs. target template](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bullet), paste your figures and check whether the gap is clear. Verify the units and denominator before exporting.
2. **Install the skill for a new question.** Run this command in your project. Give the agent a dataset, a question and a delivery format, and ask it to use Jee Charts. [Manual installation and troubleshooting](#install-and-use).

~~~sh
npx skills add jigongxian900-dotcom/jee-charts-skill --skill jee-charts
~~~

3. **Recalculate before sharing.** Reproduce the cover with the [sample orders](docs/portfolio/data/returns.json). Ask for overall and category rates with denominators, then recompute April with March's mix. Check the [worked example](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates): April would be **9.87%**, not 5.00%. Generated HTML can contain the input data. Review fields and access before sharing.

[Trace the 17 newcomers](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/) · [中文](README.md) · [Jee projects](https://jigongxian900-dotcom.github.io/jee-charts-skill/jee/) · [Jee PPT](https://jigongxian900-dotcom.github.io/jee-ppt-skill/) · [Jee Brand](https://jigongxian900-dotcom.github.io/jee-brand-skill/) · [Pro & commercial use](https://jigongxian900-dotcom.github.io/jee-charts-skill/jee/pro.html)

[Commercial licensing](COMMERCIAL.md) · [License scope](LICENSE-SCOPE.md)

<details>
<summary>Browse ten studies: originals, downloads and checks</summary>

## Choose an output

| Format | Try it in the browser |
| --- | --- |
| [Custom graphic](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) | The theater has 48 empty seats. Change the party size from two to four. Ten possible groups become three. |
| [Dashboard](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | Switch weeks and compare each daily peak against the power limit before offering a discount. |
| [Interactive analysis](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) | Every category's return rate went up, but the total fell from 8.61% to 5.00%. Hold the shipment mix fixed and recalculate. |
| [Continuous report](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) | The ferry earned ¥9,600 more but sold 15 fewer tickets per departure. Follow the numbers across three chapters. |
| [HTML presentation](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) | On slide 13, add late reports from East Bank until it takes priority for support. |

The examples use simulated data. Select any image to open the Chinese-language study. For your own table, [paste figures into a chart template](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bullet). Custom studies are designed around their questions, not instant data swaps.

## 01 · The last row

**48 theatre seats are still available. Can 24 couples sit together?**

[![The Last Row: orange connectors identify ten pairs of seats within the same row and section](docs/portfolio/images/seats.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/)

At most **10 couples**, six of them in the back row. For parties of four, only three groups fit. [Change the showtime or party size](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) · [Seat data](docs/portfolio/data/seats.json)

## A dashboard for the analyst, a presentation for the meeting

| [Charging station review](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | [Where should the next dispatch go?](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) |
| --- | --- |
| [![Daily peak power against the site limit](docs/showcase/media/kpi.jpg)](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/kpi.html) | [![Comparing late orders in North City and East Bank](docs/showcase/media/dispatch-1.jpg)](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) |
| **428 kW** is peak power. Switch weeks to see if another measure needs attention first. Expand the source rows to check the daily peaks and denominators. | **34 late orders in North City, 29 in East Bank.** Five more reports produce a tie. A sixth changes the destination. [Present all 19 slides](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-deck.html) or [download the data](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/dispatch-data.json). |

## Two ways to read the evidence

| [09 · Warm nights, missing records](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) | [10 · The returns paradox](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) |
| --- | --- |
| [![At 28°C, one station has 18 qualifying nights while a second could have 15 to 19](docs/portfolio/images/heat.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) | [![The total falls from 8.61% to 5.00% while return rates rise in all five categories](docs/portfolio/images/returns.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) |
| **Do 18 warm nights make a clear winner?** One site recorded 18 nights with lows at least 28°C. Another had 15 and four missing readings. Try [27°C](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#27) to see when the leader becomes certain. | **Returns fell overall but rose in all five categories.** Using April’s shipment mix and March’s category rates gives 4.15%. Actual returns reached 5.00%, 204 orders above that baseline. The gap is not evidence of a particular cause. |
| [Explore 31 days](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) · [Eight stations](docs/portfolio/data/heat.json) | [Reverse the calculation order](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates) · [Order counts](docs/portfolio/data/returns.json) |

Both studies use synthetic data. The weather story marks missing readings with hatching. The operating review puts the total and five categories on one scale. Download either HTML for offline use. [View all ten works](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#new)

The two categories with the highest return rates fell from 75% to 27.5% of shipments. That shift hides a rise in all five rates. [Inspect the simulated orders](docs/portfolio/data/returns.json).

**[Watch the 16-second demo](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/film/)** · **[Open live example](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix)**

<picture>
  <source media="(max-width: 640px)" srcset="docs/portfolio/film/click-mobile.gif">
  <img src="docs/portfolio/film/click-wide.gif" width="760" alt="Switching the scenario changes the hypothetical rate from 4.15% to 9.87%.">
</picture>

## One print schedule, three different priorities

The press has shipped 37,250 copies. The dispatch clerk, the scheduler and the quality team all have the same eight rows of data. Which title should each check first?

| [Audit shipments](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#volume) | [Schedule reprints](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) | [Review progress](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#rate) |
| --- | --- | --- |
| [![Eight stacks of magazines; each division is 500 copies](docs/portfolio/images/edition.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#volume) | [![Shortfalls and surpluses around the order quantity](docs/portfolio/images/edition-2.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) | [![Order sizes versus completion rates for seven confirmed titles](docs/portfolio/images/edition-3.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#rate) |
| **潮生 · 12,600 copies**. Check the largest shipment first. | **故道 · 2,100 short**. This one title accounts for 51.9% of unmet orders. | **候鸟 · 40% filled**. Another 800 copies would bring it to the 80% review line. |

For seven confirmed orders, deliveries trail demand by a net 2,950 copies. But the 1,100 extra copies of two titles cannot fill orders for the others. **The press still owes 4,050 copies.** The eighth title, 初雪, counts toward deliveries only: its order has not been confirmed. [Switch views](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) · [Check the eight records](docs/portfolio/data/edition.json)

One of ten original studies with synthetic data. The exhibits are in Chinese. [Try your own data without installing anything](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) or [install the skill](#install-and-use).

## 07 · One extra minute changes the preferred bridge

[![Three candidate bridges, one existing bridge and three libraries connected to 18 east-bank blocks](docs/portfolio/images/rivers.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#10)

At [ten minutes](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#10), the north bridge adds 495 households, 65 more than the south bridge. Change the limit to [eleven minutes](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#11) and select C5. Its 92 households just make the cut; the south bridge now leads by 27. At [twelve minutes](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#12), even the old crossing alone serves more households.

This is a **fictional network diagram**, not a basemap or a record of measured walking distances. Find the shortest route to any library using the supplied segment times, then subtract households already covered by the old bridge. Disconnected blocks are marked separately. [Nodes and edges](docs/portfolio/data/rivers.json) · [Calculation and drawing](examples/field-notes/rivers.html) · [A regional map example](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/geospatial/story.html)

## Change the question

| 02 · When can we record three hours of waves? | 03 · Did the same 58 stores meet their targets? |
| --- | --- |
| [![Hourly wind speeds, with a three-hour window highlighted](docs/portfolio/images/wind.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html) | [![Matched store movements with nine distinct paths](docs/portfolio/images/flow.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) |
| Under a 4 m/s ceiling, 21 days qualify at 01:00 and only seven at 06:00. [Adjust the limit](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html) · [672 hourly readings](docs/portfolio/data/wind.json) | Just 41 made it both times. Seventeen crossed the line in each direction. [Follow a path](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) · [120 stores](docs/portfolio/data/flow.json) |

## 05 · A ferry line in three chapters

[![Four routes, two periods and a reconciliation of ticket receipts](docs/portfolio/images/ferry.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html)

Six extra sailings. ¥9,600 more in ticket receipts. Fifteen **fewer** tickets sold per sailing on average. [Read the full report](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) · [Check the operating figures](docs/portfolio/data/ferry.json)

## A decision on one page, and a story in five

| 04 · The nursery | 06 · The repair shop |
| --- | --- |
| [![Germination rates, denominators and the inspection threshold](docs/portfolio/images/seeds.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) | [![Intake, completions and the outstanding balance](docs/portfolio/images/repair-2.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) [![Of 114 overdue items, 86 are waiting on parts](docs/portfolio/images/repair-4.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair) |
| Overall germination improved, but two varieties need a second look. [Inspect the boundary](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) · [Input](docs/portfolio/data/seeds.json) | Where should repairs begin? [Present in landscape](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) · [Mobile reader](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#repair) · [Input](docs/portfolio/data/repair.json) |

## Change the data, check the result

[66 chart templates](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart) · [6 continuous reports](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report) · [6 HTML presentations](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck)

| Store transitions · chart | Coastal readings · report | Night sky · presentation |
| --- | --- | --- |
| [![Of 100 matched stores, 13 newly qualified and 17 dropped out](docs/templates/transition.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [![A time-by-station heatmap showing missing readings](docs/templates/editorial/tide.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [![A schedule of observation windows](docs/templates/editorial/observatory.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |
| [A net loss of four hides how many changes?](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [Can a missing reading change an alert?](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [Is the highest-scoring target worth the time it blocks?](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |

Paste rows in the browser to recalculate a chart and export SVG, HTML or JSON. Reports and decks use dedicated local Node.js builders with editable JSON. [Chart data contracts](examples/template-library/README.md) · [Report and deck instructions](examples/editorial-templates/README.md)

**What counts as a template?** The library has 66 single-chart templates, six reports and six presentations. Colors, sample datasets, chapters and slides do not add to the count. The ten full works, the [older atlas](https://jigongxian900-dotcom.github.io/jee-charts-skill/) of 54 fixed examples and the chart selection inventory are separate.

## Ten studies by decision

- **Look for reversals** · [Returns and mix](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) · [Store transitions](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html)
- **Check a threshold** · [Overnight heat](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) · [Seedling review](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html)
- **Allocate resources** · [Bridge access](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#11) · [Print scheduling](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap)
- **Find a match** · [Adjacent seats](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) · [Recording windows](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/wind.html)
- **Explain a decision** · [Ferry report](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) · [Repair deck](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html)

All ten cases use synthetic data. The bookshop and returns studies are custom designs, not one-click templates. [Chart catalog](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/catalog.html#inventory) · [How these examples were made](examples/field-notes/README.md)

## Find a task

| Task | Question | Explore and verify |
| --- | --- | --- |
| **Missing data** | Can we name a leader with four readings missing? | [Inspect temperatures](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#28) · [Change the threshold](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/heat.html#27) · [Source](docs/portfolio/data/heat.json) |
| **Mix and rates** | How can the total fall while all groups rise? | [Order mix](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#mix) · [Fixed weights](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/returns.html#rates) · [Orders](docs/portfolio/data/returns.json) |
| **Chart choice** | Which title shipped the most? Which has the largest shortage? | [Change the question](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/edition.html#gap) · [Decision atlas](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/decision-atlas/index.html) · [Eight orders](docs/portfolio/data/edition.json) |
| **Scales** | Can you compare quantities and rates on one scale? | [Replace the data](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/bullet) · [Chart catalog](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/catalog.html#inventory) · [Check variance](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/target-gap) |
| **Thresholds** | Does a fall of exactly four points count? | [Check the rule](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seeds.html) · [Missing readings](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) · [Five varieties](docs/portfolio/data/seeds.json) |
| **Flows** | The same number met target both months. Who changed? | [Trace transitions](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/flow.html) · [Dependencies](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/distribution-and-network/dependencies.html) · [120 stores](docs/portfolio/data/flow.json) |
| **Reach** | Can one more minute change the best crossing? | [Follow a path](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/rivers.html#11) · [Regional map](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/geospatial/story.html) · [Toy network](docs/portfolio/data/rivers.json) |
| **Dashboards** | Which week needs investigation, and why? | [Switch weeks](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/kpi-operations/index.html) · [Operating review](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/operating-story/report.html) · [Chart atlas](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/examples/dashboard-atlas/atlas.html) |
| **Reports** | Does more revenue justify adding sailings? | [Read three chapters](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/ferry.html) · [Report templates](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report) · [Ferry inputs](docs/portfolio/data/ferry.json) |
| **Briefings** | With 312 jobs open, which should the team tackle first? | [Play five slides](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/repair.html) · [Deck templates](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck) · [June ledger](docs/portfolio/data/repair.json) |

[All tasks](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/#use) · [Selection guide](docs/catalog.md) · [Machine-readable inventory](assets/chart-inventory.json) · [Try different shapes and download SVG](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-shapes.html)

<a id="autonomous-examples"></a>

## More work by subject

| Question | Examples and methods |
| --- | --- |
| Did a request, invoice or unit get counted twice? | [Receivables](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/receivables-reconciliation.html) · [Tenant allocation](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/tenant-unit-allocation.html) · [Civic requests](https://jigongxian900-dotcom.github.io/jee-charts-skill/desktop/civic-request-overlap.html) · [Regression inputs](examples/regression/README.md) |
| How do steps, dependencies or states change? | [Diagram atlas](https://jigongxian900-dotcom.github.io/jee-charts-skill/diagram-atlas.html) · [Workflows](https://jigongxian900-dotcom.github.io/jee-charts-skill/workflow-diagrams.html) · [Motion](https://jigongxian900-dotcom.github.io/jee-charts-skill/motion-gallery.html) · [Knowledge diagrams](references/knowledge-visuals.md) |
| How do I turn source materials into a report? | [Extract evidence](references/start-from-materials.md) · [Annual review](references/annual-review.md) · [Technical report](references/model-technical-report.md) · [Layouts](references/report-layouts.md) |
| Can my records support the conclusion? | [Operating windows](references/operating-window.md) · [Spatial data](references/geospatial-maps.md) · [Specialist methods](references/specialist-entry-index.md) |

<p>
  <a href="https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/reel/"><img src="docs/showcase/reel/cover.webp" width="100%" alt="Jee Charts: data graphics, interactive analysis, dashboards, reports and live presentations."></a>
</p>



</details>

## Install and use

**Only browsing?** Open the [portfolio](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/), or download the [current main branch (ZIP)](https://github.com/jigongxian900-dotcom/jee-charts-skill/archive/refs/heads/main.zip) and open `docs/portfolio/index.html`. Viewing needs no Node.js, Python or API key.

**For an agent:** run this command from your project root and choose your agent.

```sh
npx skills add jigongxian900-dotcom/jee-charts-skill --skill jee-charts
```

You can also install the skill with Git.

Codex:

```sh
git clone https://github.com/jigongxian900-dotcom/jee-charts-skill.git .agents/skills/jee-charts
```

Claude Code:

```sh
git clone https://github.com/jigongxian900-dotcom/jee-charts-skill.git .claude/skills/jee-charts
```

Open an agent session in that project. Invoke `$jee-charts` in Codex or `/jee-charts` in Claude Code. If discovery is unavailable, ask the agent to read the installed `SKILL.md` directly.

### Four prompts to try

Give your agent the linked JSON and one request. Compare the resulting numbers and decisions, not exact pixels.

1. **Chart choice** · [Input](docs/portfolio/data/edition.json): “Use jee-charts to show which title to audit, reprint and review first. Keep the source table available across three interactive views. An unconfirmed order is not zero.”
2. **Spatial decisions** · [Input](docs/portfolio/data/rivers.json): “Compare the additional households reached by each bridge within 10, 11 and 12 minutes. Show the legs of C5’s shortest route to a library. Use segment times, not straight-line distances, and label the diagram as synthetic.”
3. **Continuous report** · [Input](docs/portfolio/data/ferry.json): “Build a three-chapter HTML report. Compare all four lines, explain why the White Sand line earned more while selling fewer tickets per sailing, then outline the next test. Put sources next to the charts, with no appendix table.”
4. **Meeting presentation** · [Input](docs/portfolio/data/repair.json): “Create five 16:9 HTML slides. Reconcile the opening balance, receipts, completions and closing balance. Separate all pending repairs from those older than 30 days. Recommend a priority, and enable keyboard navigation.”

[Usage, updates and troubleshooting](docs/usage.md) · [Skill entry](SKILL.md) · [Review checklist](references/production-gate.md)

## Reproduce an example without an agent

From the skill directory, use Node.js 20+ and fresh output filenames. These examples need only built-in modules.

```sh
node scripts/first-draft-entry.cjs examples/first-draft/quality.json --inspect
node scripts/first-draft-entry.cjs examples/first-draft/quality.json out/figure.html
node scripts/build_editorial_report.cjs examples/operating-story/retail-audit.json out/report.html
node scripts/build_evidence_deck.cjs examples/briefing/rate-ledger-native.json out/deck.html
```

Change `rule.operator` in a copy of the [quality input](examples/first-draft/quality.json) from `greaterThan` to `atLeast`. Machine B fell by exactly one percentage point. The strict rule excludes it; the inclusive one flags it. In the deck, 40/1,000 and 40/999 can both display as 4%, yet the raw counts fall on opposite sides of the decision.

- **Inputs:** establish scope, periods, units, denominators, thresholds and missingness. The renderer reads structured JSON. Reports and decks need an editorial plan. Output HTML can contain source records, so check embedded fields and access rights before sharing.
- **Outputs:** `ready` means HTML can be rendered. `author` requires a custom design or a specialized path. `review` means check the data or rules; `multiple` means split the deliverables. None is a quality score. An HTML presentation is not an editable PPTX. [Routing guide](references/first-draft-entry.md)
- **Verification:** run `node examples/field-notes/build.cjs --check` to check all ten works and the gallery. Cases 01–03 and 07–10 use bespoke graphics, calculations and interactions after the skill selects `author`. Cases 04–06 come directly from the figure, report and deck builders. The gallery’s preview controls are part of the website. Browser tests additionally require Playwright and Chromium. [Calculation, narrow-screen and keyboard checks](examples/field-notes/README.md)

### A small Python alternative

Python 3.10+ can validate and build a generic chart using only its standard library:

```sh
python scripts/chart_html.py validate examples/representative.json
python scripts/chart_html.py build examples/representative.json --out sample.html --theme ruby
```

Open `sample.html`. The helper writes `sample.data.json` beside it. It supports bar, line, stacked, waterfall, box and scatter charts, not arbitrary inputs for every work shown here.

## Repository guide

This public distribution tracks the current **7.5.0** skill. Historical work retains its original provenance. [Release scope](PUBLIC-RELEASE.md) · [Evidence and limitations](references/capability-evidence.md)

| Path | Contents |
| --- | --- |
| [SKILL.md](SKILL.md) · [references/](references/) | Agent entry, chart selection and review guides |
| [scripts/](scripts/) · [examples/first-draft/](examples/first-draft/) | Builders, tests and runnable inputs |
| [docs/portfolio/](docs/portfolio/) · [examples/field-notes/](examples/field-notes/) | Ten complete exhibits, data, bespoke sources and tests |
| [docs/templates/](docs/templates/) · [examples/template-library/](examples/template-library/) · [examples/editorial-templates/](examples/editorial-templates/) | Template library and rebuild instructions |
| [Previous work](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/) · [Earlier studio](https://jigongxian900-dotcom.github.io/jee-charts-skill/studio/) | Preserved historical links |

## Jee projects

| Website | Best for | GitHub |
| --- | --- | --- |
| [Jee Charts](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/) | Charts, evidence, reports and HTML presentations | [jee-charts-skill](https://github.com/jigongxian900-dotcom/jee-charts-skill) |
| [Jee PPT](https://jigongxian900-dotcom.github.io/jee-ppt-skill/) | Presentation design, composition and editable reconstruction | [jee-ppt-skill](https://github.com/jigongxian900-dotcom/jee-ppt-skill) |
| [Jee Brand](https://jigongxian900-dotcom.github.io/jee-brand-skill/) | Visual identity and brand applications | [jee-brand-skill](https://github.com/jigongxian900-dotcom/jee-brand-skill) |

## Scope and license

New original additions and changes from v5.3 use [PolyForm Noncommercial 1.0.0](LICENSE); commercial use requires separate permission. [License scope](LICENSE-SCOPE.md) preserves historical MIT grants, component-specific licenses and third-party rights. This is source-available, not unrestricted commercial open source. [Commercial use](COMMERCIAL.md) · [Validation](docs/validation.md) · [Contributing](CONTRIBUTING.md)

Inspired by [Lieflat Charts](https://github.com/larashero3-dotcom/lieflat-charts), [Diagram Design](https://github.com/cathrynlavery/diagram-design), [Vivid Figures](https://github.com/yjz211/vivid-illustration-skill) and [Tableau](https://www.tableau.com/data-insights/dashboard-showcase). Linked third-party works retain their own rights. See [notices](THIRD_PARTY_NOTICES.md).
