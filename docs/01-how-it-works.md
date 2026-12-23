# How it works

The SharePoint Online HTML viewer opens an uploaded HTML (HyperText Markup Language) file inside a locked-down frame.  Before your script runs, the host reads the data sources listed in your file, fetches them as the viewing user, and puts the results in a global object your code reads.  Your page then does everything else locally: parsing, filtering, sorting, charts, and layout.

## The pieces

- **Your page.**  One UTF-8 file with inline CSS (Cascading Style Sheets) and JavaScript.  No build step.  Images and CSS files can come along through a folder upload; see [06-building-a-page.md](06-building-a-page.md).
- **The data source list.**  A JSON (JavaScript Object Notation) block in the page head that names each list, library, or file to load.  See [04-live-data-reference.md](04-live-data-reference.md).
- **The library list.**  An optional JSON block naming approved script libraries, such as Chart.js, React, and Mermaid, which the host loads for you.
- **The results.**  `window.__LD_RESULTS__`, keyed by each source's `spItemUrl`.
- **SharePoint itself.**  It stores the data, checks permissions, and provides the native forms for creating and editing items.

## The sandbox

The page runs in a sandboxed frame without same-origin rights.  In practice that means:

- No `localStorage` or `sessionStorage`.  Both throw a `SecurityError` (confirmed in testing).
- No clipboard writes.  `navigator.clipboard` exists, but `writeText` fails with `NotAllowedError` (confirmed).  Show text the user can select and copy with Ctrl+C.
- No network calls of your own.  An earlier review of the viewer's published contract found a content security policy of `connect-src 'none'` and `frame-src 'none'`, so `fetch` to SharePoint REST (Representational State Transfer) endpoints or Microsoft Graph is not available from the page, and authenticated SharePoint forms can't be framed inside it.  Neither was separately exercised; build as if they hold.  Data comes only through the data source list.
- No reaching into the parent SharePoint page.

Keep page state in memory and expect a refresh to reset it.

## Who can see the data

The host fetches each source with the viewing user's own SharePoint permissions.  A page grants no access.  Someone who cannot open the list in SharePoint gets no data from the page, and the uploaded file itself holds only identifiers, field names, and layout.  So where you store the page does not need to match the data's audience; the source list's permissions decide who sees what.

Two related points:

- A page can make data easier to browse.  If a list is readable by more people than it should be, fix the list's permissions.
- This behavior follows from the published host rules and is consistent with every test so far, but a test with a user who lacks list access has not been run yet.  See [08-open-questions.md](08-open-questions.md).

Client-side filtering is never a security control.  Don't load data a user shouldn't see and then hide it.

## Editing data

The page cannot write to SharePoint.  The proven pattern is:

1.  The page links to the item's native form: `.../Lists/<list>/EditForm.aspx?ID=<id>&Source=<page address>`.  Expect it to open in the same tab (tested 2026-12-12), even with `target="_blank"`.
2.  The user edits and saves in SharePoint, which handles validation and permissions.
3.  SharePoint returns to the `Source` address, and the page loads fresh data.  If the form opened in a new tab instead, the user returns to the page and clicks a refresh button.
4.  The refresh button asks the host to reload its data, and the change appears.

The refresh button sends one message to the host:

```js
window.parent.postMessage({ type: 'ka-html-viewer-refresh' }, '*');
```

That is the only host message known to work.  The host accepts at most one refresh every 5 seconds.  Don't invent other message types.

The form opened this way has no Delete control, so link to the list itself for deleting: the user selects the item there and chooses Delete.

New items work the same way through `NewForm.aspx`.  Pre-filling new-item fields through the URL (address) did not work in testing, so a related item's parent must be chosen by hand in the form.  Libraries use `Upload.aspx` for new items, and the Resource Inspector reports the correct form addresses for each list.

## What is not in play

This kit does not use SharePoint Framework (SPFx) web parts, classic script editor parts, Power Apps, Power Automate, Copilot, or any external hosting.  Those are separate approaches with their own approvals and limits.  A page never calls Power Automate itself; a separate scheduled flow could still write outside data to a list or file the page reads, as proposed in [06-building-a-page.md](06-building-a-page.md) ("Outside data through scheduled flows").
