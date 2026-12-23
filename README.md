# SharePoint HTML kit

This kit helps you build self-contained HTML (HyperText Markup Language) pages that run in the SharePoint Online HTML viewer and show live data from SharePoint lists, document libraries, and Excel workbooks.  It needs no Copilot license, no SharePoint Framework (SPFx) build, no Power Apps, and no outside hosting.

Everything here was tested in SharePoint Online in December 2026, in two Microsoft 365 tenants.  Nothing in the kit depends on a particular tenant, so expect the same results in a standard Microsoft 365 business tenant.  Each document says what was proven, what the published host rules say, and what is still untested.  Treat untested items as untested.

## What you can build

A single HTML file that you upload to SharePoint and open in the HTML viewer.  The viewer fetches list and workbook data with the viewing user's own permissions and hands it to your page.  Your page renders dashboards, tables, filters, charts, and record details.  Edits go through SharePoint's own forms, opened from links on your page, followed by a refresh.

The page cannot write data itself, call web services, or store anything in the browser.  Those limits come from the viewer's sandbox and are covered in [docs/01-how-it-works.md](docs/01-how-it-works.md).

## Quick start

1.  Set up the Resource Inspector bookmarklet from [tools/resource-inspector-bookmarklet.txt](tools/resource-inspector-bookmarklet.txt).  Steps are in [docs/03-finding-identifiers.md](docs/03-finding-identifiers.md).
2.  On your SharePoint site, run the inspector on the list, library, or workbook you want to use, and copy the result.
3.  Start from [templates/list-dashboard.html](templates/list-dashboard.html).  Fill in the settings block with values from the inspector.
4.  Upload the file to a SharePoint document library and open it in the HTML viewer.
5.  Check it against [docs/07-testing-a-page.md](docs/07-testing-a-page.md).

If you use an AI (artificial intelligence) coding assistant, give it [AGENTS.md](AGENTS.md) and the inspector output.  It has the rules the assistant needs to produce a page that works the first time.

## Contents

| Path | What it is |
| --- | --- |
| [docs/01-how-it-works.md](docs/01-how-it-works.md) | The viewer, the sandbox, the access model, forms, and refresh |
| [docs/02-what-works.md](docs/02-what-works.md) | Capability list with evidence for each item |
| [docs/03-finding-identifiers.md](docs/03-finding-identifiers.md) | Getting list, library, and workbook identifiers with the inspector or by hand |
| [docs/04-live-data-reference.md](docs/04-live-data-reference.md) | Data source settings, result format, and limits |
| [docs/05-value-formats.md](docs/05-value-formats.md) | How each SharePoint field type arrives and how to parse it |
| [docs/06-building-a-page.md](docs/06-building-a-page.md) | Workflow, page rules, and reusable patterns |
| [docs/07-testing-a-page.md](docs/07-testing-a-page.md) | Test pages and a release checklist |
| [docs/08-open-questions.md](docs/08-open-questions.md) | Untested items and experiments not worth repeating |
| [AGENTS.md](AGENTS.md) | Instructions for AI coding assistants |
| [tools/](tools/) | The Resource Inspector bookmarklet, its source, and its build script |
| [patterns/live-data-values.js](patterns/live-data-values.js) | Functions that turn live-data strings into usable values |
| [templates/list-dashboard.html](templates/list-dashboard.html) | Starter page: search, filters, sortable table, detail panel, form links |
| [test-pages/](test-pages/) | Diagnostic pages for checking the viewer and your data in your own site |
| [CHANGELOG.md](CHANGELOG.md) | What changed and when |

## Before you rely on it

The HTML viewer and its rules belong to Microsoft and can change.  The published reference is the [SharePoint HTML repository](https://github.com/SharePoint/sharepoint-html), and the host says its live copy at `https://<tenant>.sharepoint.com/_html/llms.txt` wins when the two disagree.  Recheck both before a production rollout, and rerun the capability test after any viewer change you notice.
