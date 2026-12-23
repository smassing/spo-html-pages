# Changelog

## 2026-12-23: Folder upload, hosted libraries, local times, deleting items

- **Upload HTML folder** in Site Pages brings a page's images and CSS files with it.  Images named only in `srcset`, image addresses set by JavaScript, and separate `.js` files don't work.
- Correction: the 2026-12-09 image test set every address with JavaScript, so "SharePoint image addresses are blocked" was too broad.  A library image written directly in the HTML is still untested.
- D3, the TopoJSON client, and world map data load when declared by name.  The host's published guidance says it ignores library versions and allows at most six entries.
- Date-and-time columns arrive in local time.  Whether the site or the browser sets the time zone is still open.
- Forms opened from a page have no Delete control; delete from the list instead.
- Updated `AGENTS.md`, `docs/01-how-it-works.md`, `docs/02-what-works.md`, `docs/04-live-data-reference.md`, `docs/05-value-formats.md`, `docs/06-building-a-page.md`, `docs/07-testing-a-page.md`, `docs/08-open-questions.md`, and `patterns/live-data-values.js`.

## 2026-12-12: Form links open in the same tab; Source parameter

- Correction from testing: from a page set as a site's home page, links to list forms with `target="_blank"` opened in the same tab, replacing the page.  This replaces the earlier note that SharePoint links open a new tab.  The native-form pattern now adds `Source=<page address>` so SharePoint returns to the page after save or cancel; confirmed in testing, where the modern list forms returned to the page.  Updated `docs/01-how-it-works.md`, `docs/02-what-works.md`, `docs/06-building-a-page.md`, `docs/08-open-questions.md`, and `templates/list-dashboard.html` (new `pageUrl` setting).

## 2026-12-12: Team members in flows, a larger row count, lookup field names

- Found in testing: the Teams connector's List Team members action returns one page of about 100 members per team, with no Pagination setting.  A flow over several large teams got only part of the membership.  Office 365 Groups: List group members, with Top 999 and pagination on, returned everyone.  Added "Team or group members" to "Outside data through scheduled flows" in `docs/06-building-a-page.md`.
- A list of more than 1,000 items loaded in full in the viewer with `top` 5000, so the ceiling is at least 1,000.  Updated `docs/02-what-works.md`, `docs/04-live-data-reference.md`, and `docs/08-open-questions.md`.
- Recorded that a lookup's additional-field internal names come from the lookup's display name and are cut at 32 characters, and still work.  Updated `docs/02-what-works.md` and `docs/05-value-formats.md`.
- Recorded, as a caution with the cause not isolated, New-form save errors after Enforce unique values (with Restrict delete lookups) was turned on.  Added a row to `docs/02-what-works.md` and an open question.

## 2026-12-12: Row counts and list lookup

- Tested with a 268-item list loaded six ways.  Leaving `top` out returned all 268 rows with no warning, as did `top` 500, 1000, and 5000, so the ceiling is at least 268.  `top` 250 returned exactly 250 rows with the warning "Showing the first 250 rows of a larger list — totals and counts may be incomplete."  All 20 columns came to 76.8 KB.  A page whose `listId` still held placeholder text loaded the list by `listServerRelativeUrl`, with results identical to a rerun using the real GUID.  Updated `docs/02-what-works.md`, `docs/04-live-data-reference.md`, and `docs/08-open-questions.md`.

## 2026-12-12: A page as the site's home page

- Found in testing: an HTML page in a site's Site Pages library, published and set as the home page of a new site, opens in the viewer at the site's own address, inside the usual site header and navigation.  In Site Pages the file gets the page command bar with Draft and "Publish page".  Seen by a site owner; a reader without edit rights is still to check.  Added "A page as the site's home page" to `docs/06-building-a-page.md` and a row to `docs/02-what-works.md`.

## 2026-12-11: Room on small screens

- Found in testing: on a small laptop, SharePoint's frame crowds a viewer page until the reader clicks "Collapse navigation".  Two unofficial address settings give it room: `?env=WebView` (what Teams uses for SharePoint tabs) hides the site header and navigation but keeps the suite bar, and `?env=Embedded` also hides the suite bar, keeping the site collection's shared top bar.  Owners and editors still see the command bar with either.  Added "Room on small screens" to `docs/06-building-a-page.md`, and a row to `docs/02-what-works.md`.

## 2026-12-11: ISO dates in any text column

- Found in testing: the reformatting of ISO date text to `M/D/YYYY HH:mm:ss` applies to any text column, not only flow time stamps.  A feed's updated date copied into a list by a flow arrived as `12/9/2026 ...`, so a page that parsed only `YYYY-MM-DD` showed every date as blank in the viewer while working in local testing.  Broadened the row in `docs/05-value-formats.md`, added a design note, and added `SpValue.isoText` to `patterns/live-data-values.js` (reads both forms as UTC).

## 2026-12-11: List views

- Tested `viewId` with a four-row list and views filtered to a person column equal to `[Me]` and to Status equal to Open: every view returned all four rows, and leaving out `select` returned every field rather than the view's columns.  The viewer ignores `viewId`; a page gets every row the viewer can read.  Updated `docs/02-what-works.md`, `docs/04-live-data-reference.md` and `docs/08-open-questions.md`.

## 2026-12-11: Lists as edited content, Excel import, load time

- Confirmed in testing: lists work as the master copy of content edited by hand (several dozen items), with a Draft, Published, Retired status column and version history.  Added "Content people edit in a list" to `docs/06-building-a-page.md`.
- Recorded what the New > List > From Excel import does: `field_1` internal names, long text that must be set to multiple lines, Yes/No and lookups that don't import, and the reserved `Type` column name.  Added "Creating a list from Excel" to `docs/06-building-a-page.md`.
- Measured load time with ten sources (9.6 million characters): the page's own work took 0.15 seconds, so most of the wait is the host's fetching.  Added "Load time and a loading indicator" to `docs/06-building-a-page.md`.
- Updated "Combining several sources" for lookups, and added three rows to `docs/02-what-works.md`.

## 2026-12-11: Lookup columns

- Tested with a single- and a multiple-value lookup to a small list: lookups arrive as the target's display text (multiple values joined by `; `, in stored order), and a lookup's additional field arrives the same way in matching order, so another column of the target can be read without loading the target list.  The `...Id` and `Field/Sub` forms return empty values with no error.  Updated `docs/02-what-works.md`, `docs/05-value-formats.md` and `docs/08-open-questions.md`.

## 2026-12-10: Flow time stamps; comment text in scripts

- Measured in testing: a text column holding a flow's `utcNow()` value reaches the page reformatted as `M/D/YYYY HH:mm:ss` (24-hour) with the zone dropped, for example `12/11/2026 06:01:08`.  The time is still UTC, so a page that reads it as local time is off by the UTC offset.  Added a row to `docs/05-value-formats.md`.
- Found in testing: a page whose script contained the literal text `<!--` showed only a white screen, and building the string from pieces fixed it.  The viewer probably strips comment-like text from the source.  Added a row to `docs/02-what-works.md`.

## 2026-12-10: HTML in a plain-text list column

- Confirmed in testing: HTML stored in a plain-text "Multiple lines of text" column reaches the page unchanged, including entities, up to at least 24,796 characters.  Line breaks arrive as `\n` (carriage returns removed).  This lets a flow copy HTML from an outside service into a list and leave the conversion to the page.  Added a row to `docs/02-what-works.md`.

## 2026-12-10: A list and workbooks together; flow-fed lists

- Confirmed in testing: a page read one custom list and four workbooks together, and the list was kept current by a daily Power Automate flow that fetches a public RSS feed with the HTTP action.  Added two rows to `docs/02-what-works.md`.
- Rewrote "Outside data through scheduled flows" in `docs/06-building-a-page.md` with what the test showed: `json(xml())` field names, the `User-Agent` bot-protection trap, keeping the list in step, designer quirks (no advanced mode; columns hidden under Advanced parameters), and a run-time row with a stale warning.  Updated "Combining several sources" and `docs/08-open-questions.md`.

## 2026-12-09: Two workbooks in one page

- Confirmed in testing: a page read two workbooks from the same library at once (about 5.6 MB and 2.2 MB of delivered text) with all character totals intact.  Pictures delivered as SVG text in a workbook (some as `data:` images, some drawn as inline SVG) display correctly.  Updated `docs/02-what-works.md`.

## 2026-12-09: Images

- Tested: images from SharePoint addresses (library files at full, site-relative, and `download.aspx` addresses, and SharePoint's own `/_layouts/15/images/`) are blocked by the viewer's `img-src` policy, for both `<img>` and CSS `url()`.  A blocked `<img>` still fires `load` with a 56 by 56 placeholder.  Inline SVG, `data:` addresses (SVG and PNG), and `blob:` addresses work.  Added two rows to `docs/02-what-works.md` and clarified the image rule in `AGENTS.md` and `docs/06-building-a-page.md`.

## 2026-12-08: Printing through Word

- Confirmed in testing: a plain copy view copied with Ctrl+A and Ctrl+C, then pasted into desktop Word with Paste: Keep Source Formatting (right-click, or Alt, H, V, K), keeps headings, fonts, bullets, bold, and tables, and prints well from Word.  Tables need a 100% width and percentage column widths.
- Added "Printing through Word" to `docs/06-building-a-page.md`, a row to `docs/02-what-works.md`, and a pointer in `docs/08-open-questions.md`.

## 2026-12-08: Printing correction

- Corrected the 2026-12-06 finding: Ctrl+P and right-click Print on an in-page print view print only the visible screen, not the full page.  The earlier report was a testing error.  Opening the HTML file directly from its library behaves the same, because SharePoint wraps it in the same viewer shell.  Updated `docs/02-what-works.md`, `docs/06-building-a-page.md`, and `docs/08-open-questions.md`.

## 2026-12-08: Combining several sources

- Replaced "Joining two lists" in `docs/06-building-a-page.md` with "Combining several sources": up to 32 sources of mixed kinds in one page, joining on a shared key, handling each source's result separately, and the all-or-nothing 32-source limit.  Mixing a list and a workbook in one page is marked untested and added to `docs/08-open-questions.md`.

## 2026-12-08: Outside data through scheduled flows (proposal)

- Added "Outside data through scheduled flows (untested)" to `docs/06-building-a-page.md`: because pages can't reach the internet, a scheduled Power Automate flow outside the viewer would write outside data to a SharePoint list or file that the page loads as one more source.  Covers licensing (HTTP premium; RSS and SharePoint standard, with the RSS action possibly limited to basic fields), size, permissions, data age, the 32-source limit, and a small first test.
- Clarified in `docs/01-how-it-works.md` that a page never calls Power Automate itself.
- Added the flow-fed source test and the combined-source page idea to `docs/08-open-questions.md`.

## 2026-12-06: Page address and printing findings

- Confirmed in testing: the viewer loads pages as `about:srcdoc`, so query strings and hashes can't drive deep links; `window.print()` does nothing and raises no error; long, multi-line workbook text cells arrive intact.  Recorded in `docs/02-what-works.md`.
- External links: links to non-SharePoint sites don't open from the viewer, and `window.open` returns `null` for every address, SharePoint included; show full addresses as selectable text instead.
- Printing: Ctrl+P on an in-page print view works; `window.open` on a generated blob page and `<a download>` don't.  Added to "Don't repeat these" in `docs/08-open-questions.md`.

## 2026-12-06: Multiple tenants note

- Added a "Multiple tenants" section to `docs/03-finding-identifiers.md`: the inspector works in any SharePoint Online tenant, one tenant per run, with checks to run when starting in a new tenant.

## 2026-12-06: First release

- Documentation of the HTML viewer model, capabilities, identifier discovery, the live data reference, value formats, page building, and testing.
- Resource Inspector 1.1 bookmarklet, its source, and its build script.  Proven on custom lists, document libraries, and Excel workbooks across site collections and subsites.  Version 1.1 hides document-versioning system fields.
- `patterns/live-data-values.js` with parsers for the value formats measured in testing.
- `templates/list-dashboard.html` starter page.
- Test pages for the viewer runtime, live data, and value formats.

Confirmed in testing: the viewer runtime; `localStorage`, `sessionStorage`, and clipboard writes blocked; list, library, and workbook live data; Chart.js 2.9.4, React 17.0.1, and Mermaid 11.15.0; value formats for text, Yes/No, choice, multiple choice, date, date and time, number, attachments, and person fields; 208 of 208 rows returned with `top: 250`.

Pending: access test with a user who lacks list access, and the edit-save-refresh loop in the main test tenant.
