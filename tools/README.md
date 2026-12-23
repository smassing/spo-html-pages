# Tools

| File | Purpose |
| --- | --- |
| `resource-inspector-bookmarklet.txt` | The Resource Inspector as a one-line bookmarklet.  Copy the line that starts with `javascript:` into a browser favorite's address.  Generated; don't edit by hand. |
| `resource-inspector.js` | Readable source of the inspector |
| `build-bookmarklet.js` | Builds the bookmarklet from the source |
| `bookmarklet-check.txt` | One-line check that bookmarklets run and can read SharePoint; shows the current site's title and ID |

Setup and use are in [../docs/03-finding-identifiers.md](../docs/03-finding-identifiers.md).

## Rebuilding the bookmarklet

After changing `resource-inspector.js`, run this from the kit folder with Node.js installed:

```text
node tools/build-bookmarklet.js
```

The script strips comments, joins the code into one line, checks the syntax, and refuses characters that break bookmarklet addresses (`%`, `#`, `//`, and non-ASCII characters, where ASCII is the American Standard Code for Information Interchange).  Write the source with a semicolon after every statement and block comments only.

## What the inspector does

It makes read-only GET requests to the current tenant with your sign-in: the site, the list and its forms, the visible fields, choice values, lookup targets, the library's drive, and the workbook's drive item.  It reads no list items and never shows download addresses.  Results appear in an on-page panel; nothing is sent anywhere else.
