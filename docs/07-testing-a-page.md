# Testing a page

## Test pages

These pages live in [../test-pages/](../test-pages/).  Each one reports structure and status only, so its report is safe to share.  Fill in the settings marked `TENANT`, `SITE`, and the GUIDs (globally unique identifiers), upload the page, and open it in the HTML (HyperText Markup Language) viewer.

| Page | What it checks | Settings needed |
| --- | --- | --- |
| `capability-test.html` | The viewer runs your page: script, layout, canvas, dialog, storage | None |
| `live-data-test.html` | One list and one workbook load; libraries load; form links; refresh; clipboard | A list and a workbook |
| `value-formats-test.html` | How each field type in a list arrives, with values masked | A list and its field names |

Start with the capability test on any new site or after a viewer change.  Expected results are all PASS except `localStorage` and `sessionStorage`, which fail by design.

The reports are in a text box.  Select the text and press Ctrl+C, because copy buttons are blocked.

## Before you share a page

- Opens in the viewer in the target site.
- Counts and a few values match what SharePoint shows for the same list.
- Shows the host warning when the list is larger than `top`, and the warning is gone when `top` covers the list.
- Shows a clear message when a source is missing, fails, or is empty.
- Filters, sorting, and search work with empty values.
- Dates show the right day; compare one date-and-time value with SharePoint.
- View and edit links open the right item; after saving and clicking refresh, the change appears.
- A user with read-only access sees the edit link but SharePoint refuses the save.
- A user without access to the list sees no data.  (This test is still pending for the kit as a whole, so please report your result.)
- Works with the keyboard alone and at narrow widths.
- The file contains no secrets, tokens, download addresses, or copied record data.
- The source file and the previous good version are saved.

## Troubleshooting

| Symptom | Check first |
| --- | --- |
| No HTML upload or viewer option | The viewer may not be enabled for that site or tenant; check with your SharePoint administrator |
| Page shows but says no live data | It isn't open in the viewer, or the data source block's JSON (JavaScript Object Notation) is invalid |
| One source missing | The `spItemUrl` key in code doesn't match the block, or the user lacks access |
| Every source missing | More than 32 sources, or invalid JSON in the block |
| Wrong or empty columns | Internal names in `select`; compare with the inspector output |
| Workbook missing | Drive and item IDs, `fileName` extension, and access |
| Sheet not found | Read the sheet names from the content; hidden sheets are included |
| Chart or diagram missing | The library's name in the block, no more than six entries, and whether the host now supplies a newer version |
| Edit does not show | Refresh clicked less than 5 seconds after the last one, or the save failed in SharePoint |
| Copy button fails | Expected.  Use a selectable text box. |
