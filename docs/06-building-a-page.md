# Building a page

## Workflow

1.  **Decide what the page is for.**  Who uses it, what they need to see, and whether they need to edit anything.  Write it down in the inspector's APP NOTES section.
2.  **Collect identifiers.**  Run the Resource Inspector on every list, library, and workbook the page needs.  See [03-finding-identifiers.md](03-finding-identifiers.md).
3.  **Pick the fields.**  Request only the fields the page uses, by internal name.  Leave out fields with personal or sensitive content unless the page needs them.
4.  **Start from the template.**  [../templates/list-dashboard.html](../templates/list-dashboard.html) has search, filters, a sortable table, a detail panel, form links, refresh, and error handling.  Edit its settings block and column list.
5.  **Upload and test.**  Upload the file to a document library, open it in the HTML (HyperText Markup Language) viewer, and work through [07-testing-a-page.md](07-testing-a-page.md).
6.  **Keep the source.**  Keep the file in version control and keep the last good version, so you can roll back by uploading it again.

Opening the file straight from your disk does not run it the way the viewer does.  If you want to preview the layout locally, use clearly labeled sample data and never let it stand in for missing live data.

## Page rules

These rules come from the sandbox, the host contract, and the tests.

- One file: inline CSS (Cascading Style Sheets) and JavaScript, the data source block, and the optional library block.  No external scripts or fonts.  Images can be built into the page (inline SVG or `data:` addresses) or brought in with **Upload HTML folder**, which also accepts CSS files.  Write those images in the HTML or CSS; addresses set by JavaScript are blocked.
- Insert data with `textContent` or `createElement`.  Never put data into `innerHTML`, and never `eval` it.  Rich text from a list is shown as plain text.
- Use internal field names everywhere.
- Treat every value as a string and convert it with the helpers in [../patterns/live-data-values.js](../patterns/live-data-values.js).
- Show the host's `warning` when there is one.  It means the data was cut short and totals may be wrong.
- Give each failure its own message: not in the viewer, source missing, source error, and no rows.
- No `localStorage`, `sessionStorage`, or clipboard writes.  For copyable text, show it in a selectable box and tell the user to press Ctrl+C.
- No `fetch` or other network calls.
- Edits go through native SharePoint forms, with a `Source` parameter back to the page.  They may open in the same tab even with `target="_blank"`; keep a refresh button for when they don't.
- Build only links you construct from known list paths and numeric IDs.  Validate the ID with `/^\d+$/` before using it in an address.
- Use real buttons and links, visible focus, table header cells, and text alternatives for charts.

## Reusable patterns

### Records from a list result

```js
function records(result) {
  var d = JSON.parse(result.content);
  return d.rows.map(function (row) {
    var o = {};
    d.headers.forEach(function (h, i) { o[h] = row[i] == null ? '' : String(row[i]); });
    return o;
  });
}
```

### Getting a result safely

```js
function getResult(source, expectedFormat) {
  if (!window.__LD_RESULTS__) { throw new Error('No live data.  Open this page in the SharePoint HTML viewer.'); }
  var r = window.__LD_RESULTS__[source.spItemUrl];
  if (!r) { throw new Error('No data for ' + source.label + '.  Check the source settings and your access.'); }
  if (r.error) { throw new Error('SharePoint returned ' + (r.errorCode || 'an error') + ' for ' + source.label + '.'); }
  if (expectedFormat && r.format !== expectedFormat) { throw new Error('Unexpected data format: ' + r.format); }
  return r;
}
```

### Native form links

```js
var LIST_URL = 'https://TENANT.sharepoint.com/sites/SITE/Lists/LIST_PATH/';
var PAGE_URL = 'https://TENANT.sharepoint.com/sites/SITE/SitePages/PAGE.html';  // where SharePoint returns after save or cancel
function formLink(kind, id, text) {
  var page = { view: 'DispForm', edit: 'EditForm', create: 'NewForm' }[kind];
  if (!page || (kind !== 'create' && !/^\d+$/.test(String(id)))) { return null; }
  var a = document.createElement('a');
  a.href = LIST_URL + page + '.aspx?' + (kind === 'create' ? '' : 'ID=' + id + '&') + 'Source=' + encodeURIComponent(PAGE_URL);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = text;
  return a;
}
```

The page can't read its own address (the viewer loads it as `about:srcdoc`), so `PAGE_URL` is written in by hand: the page's address in its library, or the site address if it's the site's home page.  `Source` sends the user back there after a save or cancel, and the page loads with fresh data.  It can't restore the page's state, such as a search or an open record.  In testing, form links opened in the same tab even with `target="_blank"` (2026-12-12), so `Source` is what brings the user back (confirmed with the modern list forms).

Use the form addresses the inspector reports.  Libraries use `Forms/DispForm.aspx`, `Forms/EditForm.aspx`, and `Forms/Upload.aspx`.  Spaces in a list path need to be written as `%20` in the address.

### Linking to a library file

Add the hidden `FileRef` field to `select`.  It holds the file's server-relative path, so the link is the tenant address plus that path:

```js
a.href = 'https://TENANT.sharepoint.com' + encodeURI(o.FileRef);
```

### Images and CSS files through a folder upload

A page doesn't have to carry its images inside the HTML.  In the Site Pages library, choose **Create or upload** > **Upload HTML folder** and pick a folder that holds the page, its images, and its CSS files (tested 2026-12-22).

- **What works:** PNG, JPG, and SVG images written in the HTML, CSS files, CSS background images, subfolders, file names with spaces, and links between pages in the folder.
- **What doesn't:** images named only in `srcset`, images whose address is set by JavaScript, and separate `.js` files.  Keep JavaScript inline, and give every image a plain `src`.
- **Where the files go:** Site Pages lists only the HTML pages.  The images and CSS files go to the **Site Assets** library, in a folder named for the page, with a code added to each file name.  Keep your original folder as the master copy.

When the page opens, the viewer appears to swap in its own copies of the images it finds in the HTML and CSS, which would explain why addresses added later by JavaScript fail.

### Refresh button

```js
document.getElementById('refresh').addEventListener('click', function () {
  window.parent.postMessage({ type: 'ka-html-viewer-refresh' }, '*');
});
```

Tell users to click it after saving in a SharePoint form.  Automatic refresh when the user returns to the tab was not tested.

### CSV parser for workbooks

```js
function parseCsv(s) {
  var rows = [], row = [], v = '', q = false;
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (c === '"') { if (q && s[i + 1] === '"') { v += '"'; i++; } else { q = !q; } }
    else if (!q && c === ',') { row.push(v); v = ''; }
    else if (!q && (c === '\n' || c === '\r')) { if (c === '\r' && s[i + 1] === '\n') { i++; } row.push(v); rows.push(row); row = []; v = ''; }
    else { v += c; }
  }
  if (v || row.length) { row.push(v); rows.push(row); }
  return rows;
}
```

### Combining several sources

One page can load up to 32 sources in its data source block, and they can be of different kinds: lists, document libraries, and files such as workbooks.  The host fetches each one and files each result under its own `spItemUrl` key, so the page combines them in code.

- **Join on a shared key.**  Pick a value present in every source, such as a record ID, a log number, or a country code, and build lookup tables keyed on it.  When the key is spelled differently between sources, map it in one place (a mapping sheet or a small table in the page) rather than in each view.
- **Handle each source separately.**  Results arrive one per source, so one can be missing or carry an error while the others load.  Show what loaded, say plainly which source is unavailable, and keep the page usable without it.
- **Mind the limit.**  Going over 32 sources drops all results, not just the extras.
- **Mixing kinds works.**  Several lists in one page, and a list loaded with four workbooks, are proven (2026-12-10).  Each result keeps its own format: `rows` for the list, `xlsx-sheets` for each workbook.

For two lists, join on a shared value such as a log number, or on a lookup column's display text.  Lookups arrive as the target's display text, never its ID, and a lookup's additional field brings another column of the target with it (see [05-value-formats.md](05-value-formats.md)).  So a list can point at a small reference list, such as regions with their member country codes, and the page gets each item's codes without loading the reference list.

### Content people edit in a list

A list works well as the master copy of content people maintain by hand, such as notices or reminders, proven in testing on 2026-12-11.  Edits show at the next page refresh, with no file upload.

- **Edits are live as soon as they're saved.**  Add a Status choice column (Draft, Published, Retired) and show only Published items, so a change can be drafted and checked first.  Turn on version history so every change can be seen and rolled back.
- **Keep a stable ID column** (a text column with "Enforce unique values" on) when anything outside the page refers to items, so links survive title changes.
- **Long text** goes in a plain "Multiple lines of text" column; markdown and HTML arrive unchanged.
- **Check the list in the page.**  Report items a page can't place (unknown status, missing ID, a reference to nothing) in a Diagnostics line rather than hiding them silently.
- **Moving content from a workbook:** load both for a while, use the list once it has Published items, fall back to the workbook otherwise, and compare the two item by item in Diagnostics.  Drop the workbook copy once the comparison passes.

### Creating a list from Excel

Pasting many rows into a list's grid is unreliable.  Creating the list with **New > List > From Excel** works, from an Excel table (not a plain range).  Lessons from testing, 2026-12-10 and 2026-12-11:

- **Internal names are `field_1`, `field_2`, and so on,** in column order, whatever the headers say; only the first column maps to Title.  Read them with the Resource Inspector and keep the mapping in one place in the page.  Renaming a column later changes only its display name.
- **Set each column's type on the import screen.**  Long text must be Multiple lines of text, or it's cut at 255 characters; even then, check the type afterward, because one long-text column arrived as a single line.  A single line of text can be changed to multiple lines later.
- **Yes/No doesn't import, and a text column can't be changed to Yes/No.**  Delete the column and add a Yes/No column, or use a Choice column with Yes and No.
- **Don't use reserved names.**  A column headed `Type` was marked "Do not import", because lists have a built-in Type column.  Use a specific name such as `NoticeType`.
- **Choice columns** take their options from the values present; add any others (such as Draft and Retired) in the column settings.
- **Real Excel dates** import as Date columns and arrive as `M/D/YYYY`.
- **Lookup columns can't be created by an import.**  Add them afterward and fill them in grid view.

### Load time and a loading indicator

The host fetches every source before the page exists, so the page can't show that wait; the viewer's own spinner covers it.  What the page can show is its own reading and building.  Measured on 2026-12-11, with ten sources and 9.6 million characters of data, the page script started about 0.3 seconds after the page opened and took 0.15 seconds to read and build.  So most of the wait is the host's fetching, and the way to speed a page up is to send less data: drop sheets and columns the page no longer uses.

- **A loading indicator** in the page's markup (a fixed overlay with a short animated bar) shows while the page works.  Start the work with `setTimeout(start, 30)` so the indicator paints first, and remove it when the views are built.
- **A timing line in Diagnostics** (total characters received, and milliseconds per loading step from `performance.now()`) shows where the page's own time goes.

### Outside data through scheduled flows

A page can't reach the internet.  The viewer blocks its own network calls, so a public feed such as a weather service, a news feed, or a public data service can't be read live.  The workaround, proven on 2026-12-10 with a public RSS feed:

- A scheduled Power Automate flow, running outside the viewer, fetches the outside data and writes it to a SharePoint list or file.
- The page loads that list or file as one more data source, next to any manually maintained sources, and joins them in the page on a shared key such as a country code or a record ID (see "Combining several sources" above).
- Sources that change often are refreshed by flows; only sources people curate by hand are uploaded by hand.

Points to plan for:

- **Licensing.**  The general web-request (HTTP) action in Power Automate is a premium connector.  The RSS and SharePoint connectors are standard.  The standard RSS action may return only the basic item fields (title, summary, date, link), not a feed's extra namespaced fields, so data carried only in those fields may need HTTP.  The proven flow uses HTTP, then `json(xml(body('HTTP')))` to turn the feed into objects; namespaced fields keep their prefixes as keys, such as `item()?['feed:category']`, and elements with attributes put their text under `#text`.
- **User-Agent.**  Some public sites run bot protection that answers a browser-style `User-Agent` (one starting `Mozilla/5.0`) with a challenge page instead of the data, so `xml()` then fails on HTML.  Send no `User-Agent` header; Power Automate's default worked.
- **Keeping the list in step.**  Use a stable key from the feed (an event or record ID) as the item Title.  Each run: Get items, then for each feed item update the matching row or create one, then delete rows whose key is no longer in the feed.  Stop without changes if the feed comes back empty, so a failed fetch doesn't wipe the list.
- **Designer quirks.**  The current Power Automate designer has no advanced mode for conditions and filters.  Write a complex test as one expression in the left box and compare it with the expression `true`.  In the SharePoint Update item and Create item actions, custom columns can be hidden under Advanced parameters > Show all; if a run succeeds but the columns stay empty, check there first.  SharePoint leaves empty columns out of the action's response.
- **Team or group members.**  To fill a list from the members of Microsoft Teams teams (a directory, for example), don't use the Teams connector's **List Team members** action.  In testing (2026-12-12) it returned one page of about 100 members per team and offered no Pagination setting.  **Office 365 Groups: List group members** works: Group Id is the team's ID, Top `999`, and Settings > Pagination on with a threshold such as 5000.  Its members carry `id` (the Entra object ID), `mail`, and `userPrincipalName`.  With it, every member arrived, more than 1,000 people across several teams.  A flow that then ran Get user profile and Get manager for each person, 10 at a time, took about 5 minutes.
- **Size and shape.**  Large JSON (JavaScript Object Notation) responses, several megabytes for example, are easier to handle with HTTP and a file than as list items.  A list is the safer target, because list sources are proven; CSV (comma-separated values) and text file sources are still untested (see [08-open-questions.md](08-open-questions.md)).
- **Permissions.**  Put flow-written sources in the same access-controlled site or library as the page's other sources, and confirm that a user without access sees no data.
- **Data age.**  Write the time of each run to the source and show it in the page, such as "Alerts as of" and the date, so readers know how current the data is.  A reserved row works well, for example Title `_run` with the run time and counts, found by its Title each run.  Have the page warn when the run time is older than the schedule allows; for a daily flow, 36 hours leaves room for a late or retried run.
- **Source count.**  Each flow-fed source counts toward the 32-source limit.

Still open: whether the standard RSS connector returns namespaced fields, which would avoid the premium HTTP action, and flows that write files rather than lists.

### Printing through Word

Browser printing from the viewer captures only the visible screen, and print buttons, new tabs and downloads are blocked (see [02-what-works.md](02-what-works.md)).  What works is copying the page into Word and printing from there:

1. **Add a copy view.**  A button swaps the page to a print-ready view of the report, with a Back button to return.  Hide the dashboard while the copy view shows, because hidden elements aren't copied.
2. **Give the toolbar instructions** that readers can follow without help, and mark the toolbar `user-select: none` so Ctrl+A leaves it out of the copy.  Wording proven in use: "To print: press Ctrl+A, then Ctrl+C.  In Word, right-click in the document and choose Paste: Keep Source Formatting (or press Alt, H, V, K, one key at a time), then print from Word."
3. **Keep the formatting plain.**  Word keeps the basic HTML structure (h1, h2 and h3 headings, paragraphs, bullets, bold, and tables) as real Word formatting.  Colors, shaded boxes, rounded corners, banners and icons come across as clutter.  Inside the copy view, reset backgrounds, shadows, borders and colors, use one font family (Calibri suits Word), and set sizes in points.  Mark section headings with large, bold, underlined text rather than colored bands.
4. **Open everything.**  Replace collapsible `<details>` sections with plain headings and text in the copy view so all of it copies.
5. **Fit the tables.**  Word keeps a pasted table's own width, so wide tables run off the page.  Give each table `width="100%"`, a `<colgroup>` with percentage `<col>` widths, a matching percentage `width` on each cell, and `table-layout: fixed`.  Set the attributes as well as the styles, because Word reads both.  Weighting each column by its longest text (with a minimum so short columns stay readable) gives sensible splits.  Let long addresses wrap with `overflow-wrap: anywhere`.
6. **Skip running page headers and footers.**  CSS `@page` margin boxes don't help, because the browser isn't printing the page.  Word adds its own headers and footers if the reader wants them.

### Room on small screens

The viewer page sits inside SharePoint's own frame: the suite bar (the colored top bar with search, settings and the user's picture), the site header and navigation, and, for site owners and editors, the page command bar (New, Page details, Preview, Edit).  On a wide monitor that leaves plenty of room, but on a small laptop the page is cramped.  The reader can click "Collapse navigation" in the site navigation, but that is a step people miss.

Link readers to the page with an `env` setting added to its address instead, for example `https://<tenant>.sharepoint.com/sites/<site>/SitePages/<page>.html?env=WebView`.  Two values work, and they hide different parts (tested 2026-12-11, seen by a site owner):

| Address ends with | Still shown | Hidden |
| --- | --- | --- |
| `?env=WebView` | The suite bar; for owners and editors, the command bar | The site header and the site's navigation |
| `?env=Embedded` | The shared navigation bar across the top of the site collection (the hub or home-site bar); for owners and editors, the command bar | The suite bar, the site header and the site's navigation |

Both gave a page that needed "Collapse navigation" on a laptop enough room.  `Embedded` hides more; `WebView` keeps the suite bar, which some readers expect to see.  Points to know:

- **They are unofficial.**  `env=WebView` is what Teams uses to show a SharePoint page in a tab, and `env=Embedded` is used for embedded views.  Microsoft doesn't document them for general use and could change them; if one stops working, the page opens normally, so nothing breaks.
- **They change only the SharePoint page around the viewer.**  The page itself needs no change, and it still can't read the address (the viewer loads it as `about:srcdoc`).
- **Readers lose the site's navigation** on that page, so use the link for readers (the site's navigation link, emails, testing invitations) and keep the plain address for editors.  The command bar for editing still shows to owners and editors with either value; readers without edit rights don't get it anyway.

### A page as the site's home page

An HTML page can be a site's home page, so an app can be the first thing people see at the site's address (tested 2026-12-12, seen by a site owner).  Upload the file to the site's Site Pages library, where it gets the page command bar with Draft and "Publish page" like a modern page.  Publish it, then set it as the site's home page.  The site address then opens the page in the viewer, inside the usual site header and navigation.

This suits a site built around one app.  Point the site's navigation at the app and its lists, for example Home (the page), then a link to each list the page reads, so people can open a list directly for bulk edits or views.  Put the site's own links (Documents, Pages, Site contents, Recycle bin) under a heading lower down.

Still to check: what a reader without edit rights sees, and whether the `env` settings above work on the site's address.

## Design ideas that fit the model

- Dashboards with summary tiles that act as filters
- Master and detail views: a table plus a slide-out panel with every field
- Tabs for related lists
- Charts with Chart.js, diagrams with Mermaid
- Status timelines built from date fields
- Printable reports through Word: see "Printing through Word" above.  Browser printing captures only the visible screen.
- Library browsers that list files with their metadata and link to each file
