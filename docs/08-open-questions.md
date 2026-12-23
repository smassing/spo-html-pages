# Open questions

## Not yet tested

- **Users without access.**  A user who cannot read the source list should get no data.  This follows from the host's design but has not been confirmed.  Item-level permissions are also untested.
- **Images after a folder upload.**  Whether replacing an image in Site Assets updates the page, whether readers without edit rights see the images, and whether JavaScript can reuse an image after it loads.
- **Library images written directly in the HTML.**  An `<img>` in the HTML that points at a file in an ordinary document library may work; only addresses set by JavaScript were tested.
- **The refresh message after an edit.**  Proven in the lab; not yet repeated in the main test tenant.  (Form links with `Source` returning to the page are confirmed there.)
- **Other field types.**  Managed metadata, hyperlink, currency, and person fields that allow multiple people.
- **Which time zone date-and-time columns follow.**  They arrive in local time, but the site and the browser matched in testing.  Try a reader in another time zone.
- **Date formats** on sites with other regional settings.
- **The `top` ceiling.**  At least 1,000 (tested 2026-12-12 with a list of more than 1,000 items); the real ceiling is unknown.  Retest with a larger list.
- **New tab or same tab.**  SharePoint form links with `target="_blank"` opened in the same tab from a page set as a site's home page (tested 2026-12-12), though earlier notes said new tabs worked.  Compare a regular Site Pages page, and other browsers.  (`Source` is confirmed: the modern forms return to the page.)
- **New-form save errors with unique or restricted columns.**  "Couldn't create the list item ... because it was deleted" appeared with Enforce unique values on Title and Restrict delete on lookups to the list; turning both off cleared it.  Test each setting alone to find the cause.
- **A wrong path with a right GUID.**  A placeholder `listId` with a correct `listServerRelativeUrl` works; the reverse is untested.
- **Site Pages library** as a list source.
- **CSV (comma-separated values) and text files** as sources.
- **The standard RSS connector** as a flow source: whether it returns a feed's namespaced fields.  The proven flow uses the premium HTTP action.  See "Outside data through scheduled flows" in [06-building-a-page.md](06-building-a-page.md).
- **Flow-written files** (rather than lists) as page sources.
- **Framing a native SharePoint form** in a slide-out panel inside the page.  The published contract suggests it is blocked.  One quick test is reasonable; don't build around it.
- **Library versions.**  Which Chart.js, React, and Mermaid versions the host supplies now.  Pages written for Chart.js 2.9.4 could break under a newer major version.
- **The host's own guidance** at `https://<tenant>.sharepoint.com/_html`.  It may not be available in every tenant, and most of the libraries it lists are untested here.

If you test any of these, add the result to [02-what-works.md](02-what-works.md) and [../CHANGELOG.md](../CHANGELOG.md).

## Don't repeat these

- **Pre-filling new-item fields through the URL (address).**  It failed.  New related items need the parent chosen by hand in the form.
- **Microsoft Graph Explorer for identifiers.**  It returned access denied even after consent.  Use the Resource Inspector, and don't grant extra Graph permissions to get identifiers.
- **Copy buttons and browser storage in pages.**  Both are blocked by the sandbox.
- **Print buttons, new-tab exports and downloads.**  `window.print()`, `window.open` (any address, including SharePoint), and `<a download>` all fail.  Ctrl+P and right-click Print print only the visible screen, even from an in-page print view.  For printable output, use a plain copy view and paste into Word (see "Printing through Word" in [06-building-a-page.md](06-building-a-page.md)).
- **Clickable links to external sites.**  They don't open from the viewer.  Show the full address as selectable text instead.
- **Deep links through the page address.**  The page is `about:srcdoc` and can't see the query string or hash.
- **A browser-style `User-Agent` in a flow's HTTP action.**  Bot protection on some public sites returns a challenge page instead of the data.  Send none.
- **List views through `viewId`.**  The viewer ignores the view's filter and columns, `[Me]` included.  Filter in the page.
- **Lookup IDs through `select`.**  `RegionId` and `Region/Title` are accepted but arrive empty.  Use the lookup's display text, or add an additional field to the lookup (see [05-value-formats.md](05-value-formats.md)).
- **Alert dialogs for bookmarklet output.**  Their text can't be copied.  Use an on-page panel with a text box.

## Ideas not yet built

- A Site Pages browser that lists pages with their metadata.
- A starter template for workbooks, alongside the list template.
- An inspector option to generate the data source block directly from its output.
