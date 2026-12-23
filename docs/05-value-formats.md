# Value formats

The host turns every list value into a display string before your page sees it.  IDs, numbers, dates, Yes/No fields, and people all arrive as text, so a page has to convert them.  The formats below were measured on a 208-item list in the main test tenant, on a site with United States regional settings.

| Field type | Arrives as | Example |
| --- | --- | --- |
| Single line of text, multiple lines of text | The text | `Laptop refresh` |
| Yes/No (Boolean) | `Yes` or `No` | `Yes` |
| Choice | The choice label | `Approved` |
| Multiple choice | Labels joined by a semicolon and a space | `Office 365; VPN; Local File Server` |
| Date only | `M/D/YYYY` | `9/15/2025` |
| Date and time | `M/D/YYYY h:mm AM` or `PM` | `12/1/2025 3:04 PM` |
| Number, ID, Counter | Plain digits | `208` |
| Attachments | `0` or `1` | `1` |
| Person (Created By, Modified By) | Display name only | `First Last` |
| Empty | Empty string | `` |
| Lookup (single value) | The target item's display text (the looked-up column), not its ID.  Tested 2026-12-11. | `Europe` |
| Lookup (multiple values) | Display texts joined by a semicolon and a space, in the order stored on the item (not sorted) | `Europe; Central America; Middle East` |
| Lookup additional field (for example `Region_x003a__x0020_Codes`) | The target's other column, as text; for a multiple-value lookup, joined by a semicolon and a space in the same order as the lookup's values | `FR DE IT ES; MX GT BZ HN` |
| Text holding an ISO date and time (for example, a flow's `utcNow()`, or a feed's published or updated date that a flow copied in) | Reformatted as `M/D/YYYY HH:mm:ss`, 24-hour, with the zone dropped.  The value is still the UTC time the text held.  This happens to any such text column, not only time stamps.  Tested 2026-12-10 and 2026-12-11. | `12/11/2026 06:01:08` |

Things to design around:

- Person fields carry no email address or ID.  A page can show who created an item, but it can't link to the person or reliably match them across lists.
- A page that looks for ISO dates (`YYYY-MM-DD`) in a text column finds none in the viewer, because the text has been reformatted.  In testing this blanked every date from a news feed in a page that worked in local testing, where the raw ISO text was used.  Parse both forms (see `SpValue.isoText` below), and read the result as UTC.
- Dates follow the site's regional settings.  A site set to another locale may send another format, so check before reusing a parser.
- Date-and-time columns, such as Modified, arrive in local time (tested 2026-12-13).  The site and the browser were set to the same time zone, so it isn't known which of the two decides.  Treat these values as local, unlike reformatted ISO text, which is UTC.  Before doing date arithmetic, compare one item's Modified time on your page with what SharePoint shows, especially if readers are in other time zones.
- Numbers of 1,000 or more were not observed.  The helper below strips commas in case they appear.
- Lookups carry no ID.  `RegionId` and the expand form `Region/Title` are accepted in `select` but arrive empty for every row, with no error or warning.  Join lists on the display text instead: keep the target column's values unique and free of semicolons.  To read another column of the target, add it as an additional field on the lookup (the inspector lists it with its internal name) and select that.
- An empty lookup arrives as an empty string.
- An additional field's internal name comes from the lookup's display name and is cut at 32 characters, for example `Directory_x0020_Person_x003a__x0`.  Copy it from the Resource Inspector.
- A field name the host can't serve may come back empty rather than failing, so check new field names on a test page before relying on them.
- Managed metadata, hyperlink, and currency fields were not tested.  Run the value-format test page on your list first if you use them.

## Parsing helpers

[../patterns/live-data-values.js](../patterns/live-data-values.js) has small functions to copy into a page:

```js
SpValue.bool('Yes');                      // true
SpValue.multi('Office 365; VPN');         // ['Office 365', 'VPN']
SpValue.number('1,234');                  // 1234
SpValue.date('12/1/2025 3:04 PM');        // Date, local time
SpValue.isoText('12/11/2026 06:01:08');   // Date, read as UTC (reformatted ISO text; untouched ISO also accepted)
SpValue.records(result);                  // [{ ID: '1', Title: '...' }, ...]
```

`SpValue.date` and `SpValue.isoText` return `null` for anything they don't recognize, so check for that before comparing dates.  Use `date` for SharePoint date columns and `isoText` for text columns that held ISO dates.

## Checking your own list

[../test-pages/value-formats-test.html](../test-pages/value-formats-test.html) reports how each field in your list arrives without showing any records.  It masks dates, numbers, and names into patterns (letters become `A`, digits become `9`) and shows Yes/No and choice values as they are.  Fill in your list's settings and the fields to check, upload it, and read the report.
