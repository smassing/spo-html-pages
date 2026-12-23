# Instructions for AI coding assistants

These instructions are for an AI (artificial intelligence) coding assistant that builds pages for the SharePoint Online HTML (HyperText Markup Language) viewer with this kit.  Read [docs/01-how-it-works.md](docs/01-how-it-works.md), [docs/04-live-data-reference.md](docs/04-live-data-reference.md), and [docs/05-value-formats.md](docs/05-value-formats.md) before writing a page, and check [docs/02-what-works.md](docs/02-what-works.md) and [docs/06-building-a-page.md](docs/06-building-a-page.md) for anything the page relies on.

## What to ask the person for

- Resource Inspector output for every list, library, and workbook the page uses.  Ask for metadata, not records.
- What the page is for, who uses it, and whether it needs edit or new-item links.
- For workbooks: the sheet name and the data range, if the inspector didn't supply them.
- Which fields are sensitive and should be left out.

If the person is troubleshooting, work one step at a time and wait for each result.

## What to produce

A complete, uploadable HTML file, not fragments.  Start from [templates/list-dashboard.html](templates/list-dashboard.html) when it fits.

## Rules

- One file with inline CSS (Cascading Style Sheets) and JavaScript, a `ka-livedata-manifest` block, and an optional `ka-lib-manifest` block.  No external scripts or fonts.  Images can be built into the page (inline SVG or `data:` addresses) or brought in with **Upload HTML folder**, which also accepts CSS files.  Write those images in the HTML or CSS; addresses set by JavaScript are blocked.
- Build the data source block exactly as shown in the live data reference, using identifiers from the inspector.  Use internal field names in `select`.  Keep each `spItemUrl` unique and use the same string as the lookup key in code.
- Read results from `window.__LD_RESULTS__`.  Handle a missing global, a missing result, a result with `error`, an empty result, and a `warning` separately, with a plain message for each.
- Every list value is a display string.  Convert values with the functions in [patterns/live-data-values.js](patterns/live-data-values.js).
- Insert data only with `textContent` or `createElement`.  Never use `innerHTML` or `eval` with data.
- Don't use `fetch`, `XMLHttpRequest`, `localStorage`, `sessionStorage`, or clipboard writes.  They are blocked.  For copyable text, use a selectable text box.
- Edits go through native SharePoint forms (`DispForm.aspx`, `EditForm.aspx`, `NewForm.aspx`, or the library's `Forms/` pages), linked with `target="_blank"` and `rel="noopener noreferrer"`.  They may still open in the same tab, so add `Source=<page address>` (the page's address is written into its settings, because the page can't read it) and keep a refresh button.  Validate IDs with `/^\d+$/`.  See "Native form links" in [docs/06-building-a-page.md](docs/06-building-a-page.md).  Those forms have no Delete control; if people need to delete items, link to the list.
- The only host message is `window.parent.postMessage({ type: 'ka-html-viewer-refresh' }, '*')`.  Don't invent others.
- Set `top` well above the list's expected size, and don't use `viewId`: the viewer ignores it and returns every row the user can read, so filter and sort in the page.
- Lookups arrive as display text with no IDs.  Text columns that held ISO dates arrive as `M/D/YYYY HH:mm:ss` in UTC; parse them with `SpValue.isoText`.
- Keep the literal text `<!--`, `-->`, and `<!doctype` out of scripts and JSON blocks; it can blank the page.  Build such strings from pieces.
- Don't use `window.open`, `window.print()`, `<a download>`, clickable external links, or the page address (`location.search`, `location.hash`).  None work in the viewer.  Show external addresses as selectable text, and offer printing through a copy view pasted into Word.
- Use only the libraries listed in [docs/02-what-works.md](docs/02-what-works.md) unless the person confirms another is allowed.  Declare them by name without versions, six at most, and don't depend on a particular version.
- Don't pre-fill new-item forms through the URL (address), don't frame SharePoint forms inside the page, and don't suggest Microsoft Graph Explorer for identifiers.  All three failed or are blocked.
- Don't request fields the page doesn't use.  Never put real record data in the page source.
- Make controls keyboard accessible, give tables header cells, and give charts a text alternative.

## Honesty about testing

You cannot run the page in the viewer.  Say which parts you checked (syntax, a local run with sample data) and which need the person's upload to confirm.  Never say a page works in SharePoint until the person reports that it does.  Label anything that depends on an untested item in [docs/08-open-questions.md](docs/08-open-questions.md).
