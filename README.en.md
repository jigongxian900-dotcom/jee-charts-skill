# Jee Charts

**[Field Notes · Six original data stories ↗](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/)**　 **[Template library](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/)**　 [Chart catalog](https://jigongxian900-dotcom.github.io/jee-charts-skill/chart-library/catalog.html#inventory) · [Install](#install-and-use) · [中文版](README.md)

**48 theatre seats are still available. Can 24 couples sit together?**

[![The Last Row: orange connectors identify ten pairs of seats within the same row and section](docs/portfolio/images/seats.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/)

At most **10 couples**, six of them in the back row. For parties of four, only three groups fit. [Change the showtime or party size](https://jigongxian900-dotcom.github.io/jee-charts-skill/portfolio/seats.html) · [Seat data](docs/portfolio/data/seats.json)

Jee Charts is a data visualization skill for AI agents. Explore interactive figures, a continuous report and a five-slide HTML presentation. All six works feature original synthetic data. The gallery is in Chinese. Open any image to try the work, or download its single-file HTML from the gallery for offline use.

## Change the data, check the result

[66 chart templates](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart) · [6 continuous reports](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report) · [6 HTML presentations](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck)

| Store transitions · chart | Coastal readings · report | Night sky · presentation |
| --- | --- | --- |
| [![Of 100 matched stores, 13 newly qualified and 17 dropped out](docs/templates/transition.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [![A time-by-station heatmap showing missing readings](docs/templates/editorial/tide.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [![A schedule of observation windows](docs/templates/editorial/observatory.png)](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |
| [A net loss of four hides how many changes?](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#chart/store-transition/b) | [Can a missing reading change an alert?](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#report/tide) | [Is the highest-scoring target worth the time it blocks?](https://jigongxian900-dotcom.github.io/jee-charts-skill/templates/#deck/observatory) |

Paste rows in the browser to recalculate a chart and export SVG, HTML or JSON. Reports and decks use dedicated local Node.js builders with editable JSON. [Chart data contracts](examples/template-library/README.md) · [Report and deck instructions](examples/editorial-templates/README.md)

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

### How these works were made

Release **6.0.0-rc.13.2+public.1**. [Reproduction guide](examples/field-notes/README.md) · [Release notes](PUBLIC-RELEASE.md) · [Earlier work](https://jigongxian900-dotcom.github.io/jee-charts-skill/showcase/)

The same production entry routed all six works. Cases 01–03 use custom, authored encodings for seats, wind and matched cohorts. Cases 04–06 are direct outputs from the native figure, report and presentation builders using new inputs and editorial plans. The screenshots are previews of the running HTML.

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

```text
Use jee-charts. Identify which regions missed target.
Check periods, units, denominators and missing values before choosing the chart.
Build an offline HTML with source notes, raw table, mobile layout and SVG export.
Use the ruby palette. A missing target is unknown, not zero.
```

### Run a complete example

From the skill folder, with Python 3.10+ (standard library only):

```sh
python scripts/chart_html.py validate examples/representative.json
python scripts/chart_html.py build examples/representative.json --out sample.html --theme ruby
```

On Windows, use `py` if that is your Python launcher. Open `sample.html`. The command also writes `sample.data.json` beside it.

To rebuild all 54 curated examples and the hosted gallery, run `node scripts/build_gallery.js` with Node.js 20+. See [usage, updates and troubleshooting](docs/usage.md).

## Scope and license

The older gallery of 54 examples uses fixed synthetic datasets and is separate from the new template library. They do not form an arbitrary-JSON renderer for 54 chart types. A separate Python helper supports six generic types: bar, line, stacked, waterfall, box and scatter. Adaptation requires recalculating titles, scales, labels and derived values.

PPTX guidance requires a separate authoring tool and actual editing checks. The repository does not include a fully native-editable 54-slide deck. The gallery is Chinese-first. This English README does not imply a fully translated chart gallery.

Our operating examples are synthetic. New original additions and changes from v5.3 use [PolyForm Noncommercial](LICENSE); commercial use requires separate permission. [License scope](LICENSE-SCOPE.md) preserves historical MIT grants and distinguishes unchanged, modified and new material. This is source-available, not unrestricted free commercial open source. Linked third-party works retain their own rights.

[Validation](docs/validation.md) · [Capability boundaries](references/capability-evidence.md) · [Contributing](CONTRIBUTING.md)

Inspired by [Lieflat Charts](https://github.com/larashero3-dotcom/lieflat-charts), [Diagram Design](https://github.com/cathrynlavery/diagram-design), [Vivid Figures](https://github.com/yjz211/vivid-illustration-skill) and [Tableau](https://www.tableau.com/data-insights/dashboard-showcase). The repository does not include upstream source or artwork. See [notices](THIRD_PARTY_NOTICES.md).

Useful results deserve real feedback. Star the project to find it again, report a reproducible issue or contribute an original synthetic case. No Star is required to download, try or discuss a license.
