/*
  Live-data value parsing for SharePoint HTML viewer pages.
  Based on the value-format test (2026-12-06, en-US site):
  every list value arrives as a display string.

    Yes/No        "Yes" | "No"
    Choice        the choice label
    Multi-choice  labels joined by "; "
    Date only     "M/D/YYYY"
    Date and time "M/D/YYYY h:mm AM" (site regional format; time zone not confirmed)
    ISO text      a text column that held ISO date text: "M/D/YYYY HH:mm:ss", 24-hour, still UTC (2026-12-10/11)
    Number        plain digits (thousands separators above 999 not yet observed)
    Attachments   "0" | "1"
    Person        display name only ("First Last"); no email or ID
    Empty         ""

  Copy these functions into a page's inline script.
*/
var SpValue = {
  bool: function (s) { return s === 'Yes' || s === '1' || s === 'true'; },
  multi: function (s) { return s ? s.split('; ').filter(Boolean) : []; },
  number: function (s) { if (s === '' || s == null) { return null; } var n = Number(String(s).replace(/,/g, '')); return isNaN(n) ? null : n; },
  date: function (s) {
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})\s*(AM|PM))?$/i.exec(String(s || '').trim());
    if (!m) { return null; }
    var h = m[4] ? Number(m[4]) : 0;
    if (m[6]) { h = h % 12 + (m[6].toUpperCase() === 'PM' ? 12 : 0); }
    return new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2]), h, m[5] ? Number(m[5]) : 0);
  },
  // A text column that held an ISO date and time (a flow's utcNow(), or a feed's published or updated
  // date) arrives reformatted as "M/D/YYYY HH:mm:ss", 24-hour, zone dropped, still UTC.  Accepts that
  // form and untouched ISO text; returns a Date (the UTC instant) or null.
  isoText: function (s) {
    s = String(s || '').trim();
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
    if (m) { return new Date(Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0))); }
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) { var d = new Date(/T.*(Z|[+-]\d{2}:?\d{2})$/.test(s) || !/T/.test(s) ? s : s + 'Z'); return isNaN(d) ? null : d; }
    return null;
  },
  records: function (result) {
    var d = JSON.parse(result.content);
    return d.rows.map(function (row) { var o = {}; d.headers.forEach(function (h, i) { o[h] = row[i]; }); return o; });
  }
};
