# What works

This list records what was tested and where.  "Tested" means confirmed in the main test tenant, a Microsoft 365 SharePoint Online tenant where pages were built and used (December 2026).  "Lab" means an earlier, separate Microsoft 365 test tenant.  "Published" means the host's own reference documents say so but it was not tested here.

## Page runtime

| Capability | Status | Evidence |
| --- | --- | --- |
| Inline JavaScript, DOM (Document Object Model) changes, event handlers | Works | Tested, and in the lab |
| CSS (Cascading Style Sheets) grid, SVG (Scalable Vector Graphics), canvas | Works | Tested, and in the lab |
| Images and CSS files brought in with **Upload HTML folder** (Site Pages > Create or upload) | Works | Tested, 2026-12-22: PNG, JPG, and SVG images written in the HTML, images in subfolders, file names with spaces, CSS files (beside the page or in a subfolder), CSS background images, and links between the uploaded pages.  Images named only in `srcset`, images whose address is set by JavaScript, and separate `.js` files don't work.  See "Images and CSS files through a folder upload" in [06-building-a-page.md](06-building-a-page.md). |
| Images whose address is set by JavaScript (`<img src>` or CSS `url()` pointing at a SharePoint library, `download.aspx`, or SharePoint's own `/_layouts/15/images/`) | Blocked | Tested, 2026-12-09: the viewer's content security policy blocks them (`img-src` violation reported).  That test set every address with JavaScript; a library image written directly in the HTML has not been tested.  An `<img>` still fires `load` with a 56 by 56 placeholder, so check `naturalWidth` against the expected size instead of trusting the `load` event.  Full, site-relative, and `download.aspx` addresses all fail. |
| Images built into the page (inline SVG, `data:` addresses for SVG and PNG, `blob:` addresses, CSS `url()` with a `data:` address) | Works | Tested, 2026-12-09.  To show pictures such as icons or diagrams, deliver their SVG text or base64 data through a data source (for example, an assets workbook) and draw them in the page.  Tested, 2026-12-09: confirmed in a working page, with pictures shown as `data:` SVG images and shapes drawn as inline SVG from text in a workbook. |
| Native `<dialog>` element | Works | Tested, and in the lab |
| Opening SharePoint links in a new tab | Not reliable: may open in the same tab | Tested, 2026-12-12, from a page set as a site's home page: links to list forms (`NewForm.aspx`, `EditForm.aspx`, `DispForm.aspx`) with `target="_blank"` opened in the **same tab**, replacing the page.  Earlier notes from both tenants said SharePoint links opened a new tab; the conditions (site home page or a regular page, browser) haven't been compared.  Plan for the same tab, and add a `Source` parameter so SharePoint returns to the page after a save or cancel (see "Native form links" in [06-building-a-page.md](06-building-a-page.md)).  Confirmed the same day: with `Source` set to the site address, the modern list forms returned to the page afterward, and the page loaded fresh data. |
| Links to external sites | Don't work | Tested: links to sites outside SharePoint (public websites of several kinds) don't open, with or without `target="_blank"`.  Show external addresses in full as selectable text (CSS `user-select: all`) so users can copy them with Ctrl+C.  Tested: with `user-select: all`, one click selects the whole address, so right-click > Copy also works with no manual selecting. |
| Reading the page address (query string or hash) for deep links | Not available | Tested: the page's address is `about:srcdoc`, so `location.search` and `location.hash` are empty and `document.referrer` is blank.  `location.ancestorOrigins` shows only the host origin.  A page can't be opened to a preset view by URL; upload a separate copy with the preset in its settings instead. |
| `window.print()` | Blocked silently | Tested: no error and no print dialog. |
| The text `<!--` inside a page's script | Breaks the page (likely) | Tested, 2026-12-10: a page whose script contained the literal string `'<!--'` (in a tokenizer) showed only a white screen; building the string from pieces (`'<' + '!' + '-' + '-'`) fixed it with no other change.  The viewer probably strips comment-like text from the source.  Keep `<!--`, `-->` and `<!doctype` out of scripts and JSON blocks.  An HTML comment outside the scripts, at the top of the page, is fine. |
| Ctrl+P or right-click Print on an in-page print view | Prints only the visible screen | Tested, 2026-12-08: the browser prints what is on screen, not the full page.  An earlier report that this worked was a testing error.  Opening the HTML file directly from its library behaves the same: SharePoint wraps it in the same viewer shell as a page that embeds it.  The browser can't print a full multi-page report from a page in the viewer.  Use the copy-to-Word route in the next row. |
| Copying a page into Word for printing | Works | Tested, 2026-12-08: in a plain copy view, Ctrl+A and Ctrl+C, then in desktop Word right-click > Paste: Keep Source Formatting (or Alt, H, V, K, one key at a time).  Headings (h1, h2, h3), fonts, bullets, bold, and tables come through, and the reader prints from Word.  Plain Ctrl+V keeps less formatting; Ctrl+K held together opens Word's Insert Link dialog instead.  Tables need a 100% width and percentage column widths or they run off the page.  See "Printing through Word" in [06-building-a-page.md](06-building-a-page.md). |
| More room on small screens: `?env=WebView` or `?env=Embedded` on the page address | Works (unofficial) | Tested, 2026-12-11, seen by a site owner: `WebView` hides the site header and navigation but keeps the suite bar and the command bar; `Embedded` also hides the suite bar, keeping the site collection's shared top navigation bar and the command bar.  Either gave a page that needed "Collapse navigation" on a laptop enough room.  Undocumented (Teams uses `WebView`); readers lose the site navigation.  See "Room on small screens" in [06-building-a-page.md](06-building-a-page.md). |
| An HTML page as the site's home page | Works | Tested, 2026-12-12, seen by a site owner: an HTML page in the site's Site Pages library, published and set as the home page of a new site.  The site's own address opens it in the viewer, inside the usual site header and navigation.  In Site Pages the file gets the page command bar with Draft and "Publish page", like a modern page.  Not yet checked by a reader without edit rights.  See "A page as the site's home page" in [06-building-a-page.md](06-building-a-page.md). |
| `window.open` (any address) | Blocked | Tested: returns `null` for a generated blob page, a SharePoint site address and an external site alike. |
| Downloading generated content (`<a download>` with a blob) | Doesn't work | Tested: no file saved. |
| Large workbook text cells | Work | Tested: 38 rows with multi-line cells of up to about 5,600 characters arrived intact (character totals and line breaks matched the source). |
| `localStorage`, `sessionStorage` | Blocked | Tested, and in the lab: `SecurityError` |
| Clipboard writes | Blocked | Tested: `NotAllowedError`.  Selecting text and pressing Ctrl+C works. |
| Your own network calls (`fetch`, Graph, REST, which is Representational State Transfer) | Not available | Published contract (reported); not exercised |
| Framing authenticated SharePoint forms inside the page | Not tested; expected to fail | Published contract (reported) blocks framing |

## Approved libraries

| Library | Version | Status |
| --- | --- | --- |
| Chart.js | 2.9.4 | Works (both tenants) |
| React and ReactDOM | 17.0.1 | Works (both tenants) |
| Mermaid | 11.15.0 | Works (both tenants) |
| D3 (`d3`) | 7.9.0, per the host's guidance; `d3.version` reads as unknown | Works (tested 2026-12-18): an interactive world map with drag, zoom, and transitions |
| TopoJSON client (`topojson-client`) | 3.1.0, per the host's guidance | Works (tested 2026-12-18) |
| World map data (`world-countries-110m`) | world-atlas 2.0.2, per the host's guidance | Works (tested 2026-12-18): 177 country shapes with names, 174 of them with an ISO numeric ID |

Declare libraries by name only, for example `["d3", "topojson-client", "world-countries-110m"]`.  The host's published guidance (December 2026) says it ignores any version you give, supplies the one it currently supports, and allows at most six entries.  The versions shown for Chart.js, React, and Mermaid are the ones that loaded in early December 2026 and may have changed since.

The guidance also lists Three.js, Babylon.js, U.S. county map data, GSAP, Lucide, Floating UI, and Fluent UI, which were not tested here.  Check the host's current list at `https://<tenant>.sharepoint.com/_html` before using one.

## Live data

| Source | Status | Evidence |
| --- | --- | --- |
| Custom list | Works | Tested: several lists, up to 208 rows |
| Document library as a list | Works | Tested: library columns plus the hidden file path column `FileRef` |
| Same list used twice with different keys | Works | Tested |
| Excel workbook (.xlsx) | Works | Tested, and in the lab, including a Microsoft Forms response workbook |
| Two Excel workbooks in one page | Works | Tested, 2026-12-09: two workbooks from the same library, about 5.6 MB and 2.2 MB of delivered text, loaded together; every character total matched the generator.  Large text can be split across cells (each cell holds at most 32,767 characters) and joined in the page. |
| A list and workbooks in one page | Works | Tested, 2026-12-10: one custom list read with four workbooks from the same site; every source loaded and the workbook character totals still matched.  Each result is filed under its own `spItemUrl` key, and the list result arrives in the usual `rows` format. |
| A list written by a scheduled Power Automate flow | Works | Tested, 2026-12-10: a daily flow fetches a public RSS feed with the premium HTTP action and keeps a SharePoint list in step (add, update, delete), and a page reads that list beside hand-uploaded workbooks.  See "Outside data through scheduled flows" in [06-building-a-page.md](06-building-a-page.md). |
| HTML text in a plain-text "Multiple lines of text" column | Works, unchanged | Tested, 2026-12-10: two rows, 280 and 24,796 characters, arrived with every tag and entity (`&nbsp;`, `&amp;`, `&lt;`) intact.  Only carriage returns were gone (line breaks arrive as `\n`).  Rich-text columns were not tested; SharePoint may rewrite HTML in them. |
| A list as the master copy of hand-edited content | Works | Tested, 2026-12-11: several dozen items (bodies up to about 5,600 characters of markdown) maintained in lists, with a Draft, Published, Retired status column; a Yes/No toggle and status changes show at the next refresh.  See "Content people edit in a list" in [06-building-a-page.md](06-building-a-page.md). |
| Ten sources in one page | Works | Tested, 2026-12-11: four workbooks and six lists, 9.6 million characters, every source loaded.  The page's own reading and building took 0.15 seconds; most of the wait is the host's fetching, before the page opens. |
| Creating a list from an Excel table | Works, with limits | Tested, 2026-12-10 and 2026-12-11: columns become `field_1` onward; Yes/No and lookups don't import; a `Type` header is refused.  See "Creating a list from Excel" in [06-building-a-page.md](06-building-a-page.md). |
| CSV (comma-separated values) and text files | Published | Not tested |
| Word, PDF (Portable Document Format), and .aspx page content | Not supported | Published formats are text, CSV, and Excel only |
| Site Pages library columns | Not tested | Expected to work like a document library |
| Lookup additional fields with long names | Work | Tested, 2026-12-12: SharePoint builds an additional field's internal name from the lookup's **display** name and cuts it at 32 characters.  For a lookup displayed as "Directory Person," EntraID became `Directory_x0020_Person_x003a__x0` and Email `Directory_x0020_Person_x003a__x00`.  Both arrived correctly (8 of 8 rows matched).  Read the names from the Resource Inspector; don't build them by hand. |
| "Enforce unique values" or "Restrict delete" on a list | Caution: save errors | Tested, 2026-12-12, not isolated: after Title was set to unique on two lists (both also targets of lookups with Restrict delete), every new item in the modern New form failed with "Couldn't create the list item ... because it was deleted."  Copies of the row appeared and vanished, and some items saved anyway.  A list with neither setting saved normally.  Turning off both cleared it.  Which setting caused it is unknown; check for duplicates in the page instead. |
| Lookup columns, single and multiple value | Work, as display text | Tested, 2026-12-11: a lookup arrives as the target item's display text, and a multiple-value lookup as texts joined by `; `.  A lookup's additional field (another column of the target, such as a region's country codes) can be selected and arrives the same way, in matching order.  No IDs: `...Id` and `Field/Sub` select forms return empty values without an error.  Formats in `05-value-formats.md`. |
| Requesting 250 rows from a 208-item list | Works, all rows, no warning | Tested |
| Requesting fewer rows than the list holds | Works, with a host warning | Tested, 2026-12-12: `top` 250 on a 268-item list returned exactly the first 250 rows, with the warning "Showing the first 250 rows of a larger list — totals and counts may be incomplete."  The host honors a `top` smaller than the list, so set `top` well above the list's size. |
| Leaving `top` out | Works, all rows | Tested, 2026-12-12: a 268-item list returned all 268 rows with no warning, as did `top` 500, 1000, and 5000.  Later the same day the same list, grown to more than 1,000 items, loaded in full with `top` 5000.  The ceiling is at least 1,000 rows; the real ceiling is still unknown.  All 20 text, yes/no, and date columns of the same list came to 76.8 KB (about 0.3 KB a row). |
| A placeholder `listId` with a correct `listServerRelativeUrl` | Works | Tested, 2026-12-12: six sources whose `listId` (and `spItemUrl`) still held placeholder text loaded the list by its path, with results identical to a rerun using the real GUID.  The host finds the list by the path when one is given.  Still give both; a wrong path with a right GUID is untested. |
| A list view through `viewId` | Ignored | Tested, 2026-12-11: three views of a four-row list (one filtered to a person column equal to `[Me]`, one to Status equal to Open) each returned all four rows, with no warning.  Without `select`, every field arrived (76, including system fields), not the view's columns.  A GUID with or without braces behaved the same.  A page always gets the whole list, limited only by the viewer's permissions; filter in the page. |
| Every field (`select` left out) | Works | Tested, 2026-12-11: about 76 fields per item, system fields included.  Dates in this form show as `12/11/2026 5:16 AM` (no seconds), and `Created_x0020_Date` as `1;#2026-12-11 05:16:01`.  Name the fields you need instead. |

## Editing and refresh

| Capability | Status | Evidence |
| --- | --- | --- |
| Links to native view and edit forms by item ID | Works | Tested (links) and lab (edit, save, refresh) |
| Refresh message after a native edit | Works | Lab.  Not yet repeated in the main test tenant. |
| Deleting an item through a form link | Not available | Tested, 2026-12-14: the form opened from the page has no Delete control.  Link to the list instead, where the user selects the item and chooses Delete. |
| New-item form link | Opens | Creating an item from it was not separately checked |
| Pre-filling new-item fields from the URL (address) | Failed | Lab.  Don't rely on it. |

## Discovery

| Capability | Status | Evidence |
| --- | --- | --- |
| Bookmarklets on SharePoint pages | Work | Tested |
| Resource Inspector on lists, libraries, and workbooks | Works | Tested, across site collections and subsites |
| Worksheet names through the inspector | Not available | Read them in Excel or let the page read them from the data |
| Microsoft Graph Explorer for identifiers | Failed | Lab: access denied.  Use the inspector instead. |
