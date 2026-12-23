# Live data reference

A page declares its data sources in a JSON (JavaScript Object Notation) block in the head.  The host fetches each one as the viewing user and puts the results in `window.__LD_RESULTS__` before your script runs.

## Data source block

```html
<script type="application/json" class="ka-livedata-manifest" id="manifest">[
  {
    "kind": "list",
    "spItemUrl": "list:https://TENANT.sharepoint.com/sites/SITE/LIST_GUID",
    "webUrl": "https://TENANT.sharepoint.com/sites/SITE",
    "listId": "LIST_GUID",
    "listServerRelativeUrl": "/sites/SITE/Lists/LIST_PATH",
    "select": ["ID", "Title", "Status", "Start_x0020_Date"],
    "top": 1000,
    "label": "Requests"
  },
  {
    "spItemUrl": "https://TENANT.sharepoint.com/_api/v2.0/drives/DRIVE_ID/items/ITEM_ID",
    "fileName": "Report.xlsx",
    "label": "Report workbook"
  }
]</script>
```

### List and library sources

| Field | Required | Notes |
| --- | --- | --- |
| `kind` | Yes | Always `"list"`.  Document libraries use it too. |
| `spItemUrl` | Yes | A lookup key, never fetched.  Convention: `list:` + web address + `/` + list GUID (globally unique identifier).  It must be unique per source; to load one list twice, add a suffix such as `?b`. |
| `webUrl` | Yes | The full site or subsite address.  The host checks it against the tenant allowlist. |
| `listId` | Yes | The list GUID. |
| `listServerRelativeUrl` | Recommended | The list path.  The host prefers it when present: Tested, 2026-12-12, a placeholder `listId` with a correct path still loaded the list. |
| `select` | Recommended | Internal field names.  They become the result headers in the same order.  Hidden fields such as `FileRef` work. |
| `top` | Recommended | Row-count limit.  The host returns at most `top` rows, clamped to its own ceiling, which is at least 1,000 (Tested, 2026-12-12; leaving `top` out also returned all 268 rows of a 268-item list).  If `top` cuts the list short, the result carries a warning such as "Showing the first 250 rows of a larger list — totals and counts may be incomplete."  Set it well above the list's expected size. |
| `viewId` | Optional | Ignored.  Tested, 2026-12-11: neither the view's filter (including `[Me]`) nor its columns are applied; all rows the viewer can read arrive. |
| `label` | Optional | Passed through for your own messages. |

There is no filter or sort option, and a view's filter is not applied either.  Load the rows and filter and sort in your page.

### File sources

| Field | Required | Notes |
| --- | --- | --- |
| `spItemUrl` | Yes | Must contain `/drives/{driveId}/items/{itemId}`.  The host ignores the address's origin, but use the tenant root for clarity. |
| `fileName` | In practice | The extension picks the decoder: `.csv`, `.xlsx`, or text. |
| `filePath` | Optional | Server-relative path, used for the extension if `fileName` is missing. |
| `uniqueId` | Optional | The file's SharePoint GUID. |
| `label` | Optional | Passed through. |

There is no worksheet or range option.  The host sends every sheet, and the page picks what it needs.

## Results

```js
var manifest = JSON.parse(document.getElementById('manifest').textContent);
var results = window.__LD_RESULTS__ || {};
var r = results[manifest[0].spItemUrl];
```

Each result has:

| Property | Meaning |
| --- | --- |
| `format` | `rows` for lists, `xlsx-sheets` for Excel, `csv` or `text` for those files |
| `content` | A string.  Parse it yourself. |
| `warning` | Present when the host truncated the data.  Show it to the user. |
| `error`, `errorCode` | Present when the source failed |

Handle four cases separately: the global is missing (the page isn't in the viewer), the result is missing (wrong key or no access), the result has an error, and the result is empty.

### Lists

`content` is JSON: `{ "headers": ["ID", "Title", ...], "rows": [["12", "Laptop", ...], ...] }`.  Headers are the internal names from `select`.  Every value is a display string; see [05-value-formats.md](05-value-formats.md).

### Excel workbooks

`content` is text with one block per sheet:

```text
<sheet name="Sheet1">
Name,Count
Alpha,3
</sheet>

<sheet name="Hidden metadata">
...
</sheet>
```

Each block holds CSV (comma-separated values), or the literal `(empty sheet)`.  Read every sheet name and its rows with:

```js
var re = /<sheet name="([^"]*)">\s*([\s\S]*?)<\/sheet>/g, m, sheets = [];
while ((m = re.exec(r.content)) !== null) { sheets.push({ name: m[1], rows: parseCsv(m[2]) }); }
```

A CSV parser that handles quotes and line endings is in [06-building-a-page.md](06-building-a-page.md).  Hidden sheets are included; Microsoft Forms workbooks, for example, carry an extra metadata sheet.  Don't assume row 1 is a header or that numbers and dates arrive as typed values.  Sheet names with quotes or unusual characters are untested.

## Limits

| Limit | Value | Source |
| --- | --- | --- |
| Sources per page | 32 in total.  Going over drops all results. | Published |
| Rows per list | 100,000.  Larger lists are truncated with a warning. | Published |
| File size | 50 MB (megabytes) per file | Published |
| Refresh | One accepted refresh every 5 seconds | Published |
| `top` ceiling | At least 1,000 (with `top` set above the list size) | Tested 2026-12-12 |

## Libraries block

To use an approved script library, list it by name, without a version:

```html
<script type="application/json" class="ka-lib-manifest">["chart.js", "react", "mermaid"]</script>
```

The host loads them before your script.  Its published guidance says it ignores version numbers and allows at most six entries, so list only what the page uses.  Loading by name only was tested with D3 and the map libraries; Chart.js, React, and Mermaid were tested with a version in the entry.  Because the host picks the version, a page can meet a newer one than it was written for; check charts and diagrams again after a host change.  See [02-what-works.md](02-what-works.md) for the tested libraries.
