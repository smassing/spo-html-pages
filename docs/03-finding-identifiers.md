# Finding identifiers

A page needs a few exact identifiers for each data source: the site address, the list's GUID (globally unique identifier), the list path, the internal names of the fields, and for workbooks the drive and item IDs.  The Resource Inspector collects all of them in one pass.  The manual steps below do the same thing by hand and are the fallback if a bookmarklet is blocked.

Collect metadata only.  The inspector never reads record contents or download links, and its output is safe to paste into a chat with a coding assistant.

## The Resource Inspector

The inspector is a bookmarklet: a browser favorite that runs a short read-only script on the SharePoint page you're viewing, using your existing sign-in.

### Set it up

1.  Show the favorites bar (Ctrl+Shift+B in Edge or Chrome).
2.  Press Ctrl+D on any page, save the favorite to the favorites bar, then right-click it and choose **Edit**.
3.  Name it **SP Inspector**.
4.  Open [../tools/resource-inspector-bookmarklet.txt](../tools/resource-inspector-bookmarklet.txt), copy the whole line that starts with `javascript:`, and paste it as the favorite's URL (address).
5.  Save.

If you want to confirm bookmarklets run at all first, [../tools/bookmarklet-check.txt](../tools/bookmarklet-check.txt) is a one-line check that shows the current site's title and ID.

### Use it

1.  Open any page on the SharePoint site that holds your data.
2.  Click **SP Inspector**.  A panel opens with the current page's address filled in.
3.  Paste more addresses, one per line.
4.  Click **Discover**, then select the output and press Ctrl+C, or click **Copy results**.  Click the bookmark again or **Close** to close the panel.

It accepts:

- List or library views (`AllItems.aspx` or any view)
- Library folder views
- Direct file addresses
- Excel for the web addresses (`Doc.aspx?sourcedoc=...`)
- Settings pages that carry a `List=` parameter

It refuses sharing links (`/:x:/g/...`) and other tenants, each with a message, and keeps going with the other addresses.

### What you get

For each site, list, and workbook, a block in this shape:

```text
SITE
Web URL: https://TENANT.sharepoint.com/sites/SITE/SUBSITE
Web ID: 00000000-0000-0000-0000-000000000000
Web title: Subsite

LIST: Requests
List view URL: .../Lists/Requests/AllItems.aspx
List path: /sites/SITE/SUBSITE/Lists/Requests
List GUID: 00000000-0000-0000-0000-000000000000
Base template: 100
Item count: 208
Display form: .../DispForm.aspx
Edit form: .../EditForm.aspx
New form: .../NewForm.aspx
Fields (InternalName | Title | Type | Required | Choices or lookup target):
- Title | Title | Text | required
- Status | Status | Choice | optional | Choices: New; Approved; Denied
- Start_x0020_Date | Start Date | DateTime | optional
Fields the app needs:

WORKBOOK: Report.xlsx
Library name: Documents
File path: /sites/SITE/Shared Documents/Report.xlsx
Drive ID: b!...
Item ID: 01...
Worksheet names: (not available; read the names in Excel)
Data range:
Row 1 is a header: yes/no

APP NOTES
Purpose:
Who uses it:
Edits wanted (none / edit links / new-item links):
Sensitive fields or audience limits:
```

Base template 100 is a list and 101 is a document library.  About 30 system fields that never matter to a page are left out; the output says how many.

Use the internal name, not the display title.  They often differ: `Start Date` is `Start_x0020_Date`, and a column displayed as `OrigID` can still be `ID` internally.

### Multiple tenants

The inspector isn't tied to one tenant.  It reads the tenant from the page you're on and contains no tenant address, so the same bookmark works in every SharePoint Online tenant you can sign in to.

Each run covers one tenant.  If you paste an address from another tenant, the inspector says so and skips it, because the browser only sends your sign-in to the site you're on.  Open a page in the tenant that holds the data, then click the bookmark.

When you start using a new tenant:

- Click the bookmarklet check once to confirm that tenant's policies allow bookmarklets.
- Sign in to the tenant in the same browser profile as the bookmark.  If your accounts live in separate profiles, add the bookmark to each.
- Run `test-pages/capability-test.html` there before hosting pages.  Whether the HTML (HyperText Markup Language) viewer is enabled is a separate question for each tenant.

### Changing the inspector

Edit [../tools/resource-inspector.js](../tools/resource-inspector.js), then run `node tools/build-bookmarklet.js` to regenerate the one-line bookmarklet.  The source must follow the rules in its header: semicolons after every statement, block comments only, and no `%` or `#` characters anywhere, because those break bookmarklet addresses.  The build script refuses a file that breaks them and checks the syntax.

## Manual steps

Open each address below in the browser's address bar while signed in to SharePoint.  These are GET requests and change nothing.  Classic REST (Representational State Transfer) responses may display as XML (Extensible Markup Language); look for the element named in the step, such as `<d:Id>`.  `/_api/v2.0/` responses are JSON (JavaScript Object Notation).

| Placeholder | Meaning |
| --- | --- |
| `WEB` | Full address of the site or subsite, such as `https://TENANT.sharepoint.com/sites/SITE/SUBSITE` |
| `LIST_PATH` | Server-relative path of the list or library, such as `/sites/SITE/SUBSITE/Lists/Requests` |
| `LIST_GUID` | From step 2 |
| `DRIVE_ID` | From step 5 |

1.  Site: `WEB/_api/web?$select=Id,Title,Url`
2.  List or library: `WEB/_api/web/GetList('LIST_PATH')?$select=Id,Title,ItemCount`
3.  Fields: `WEB/_api/web/lists(guid'LIST_GUID')/fields?$select=InternalName,Title,TypeAsString,Required&$filter=Hidden eq false`
4.  Choices for one field: `WEB/_api/web/lists(guid'LIST_GUID')/fields/getbyinternalnameortitle('FIELD')?$select=Choices`
5.  Drives (libraries) for workbooks: `WEB/_api/v2.0/drives?$select=id,name,webUrl`.  Match the library by `webUrl` and copy its `id`.
6.  Workbook item: `WEB/_api/v2.0/drives/DRIVE_ID/root:/Folder/Report.xlsx?$select=id,name,parentReference`.  Copy `id`.

Steps 1 through 6 are what the inspector runs, and all were proven in testing.  Lookup targets use `?$select=LookupList,LookupField` on the field, which is not yet proven.

Don't confuse these pairs: the file's `UniqueId` GUID is not the drive item ID, and the library GUID is not the drive ID.

Never paste a whole `/_api/v2.0/` folder listing anywhere.  Those listings include `@content.downloadUrl` links with temporary access tokens.  The `$select` in step 6 leaves them out.

Microsoft Graph Explorer returned access denied for these lookups in the lab, even after consent.  Don't grant extra permissions just to get identifiers; the browser steps above are enough.
