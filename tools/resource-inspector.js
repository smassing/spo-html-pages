/*
  SharePoint Resource Inspector, version 1.1.
  Read-only bookmarklet. Paste list, library, or file URLs; it collects the
  identifiers an HTML viewer app needs and fills in the paste-back template
  from docs/03-finding-identifiers.md. It reads metadata only: no record contents and
  no download URLs.

  Build rules (the build script joins lines with spaces):
  - End every statement with a semicolon. Use block comments only.
  - Do not use the percent sign or the hash character anywhere in this file.
  - Keep every string on one line.
  Build: node tools/build-bookmarklet.js
*/
(function () {
  'use strict';
  var PANEL_ID = 'spri-panel';
  var existing = document.getElementById(PANEL_ID);
  if (existing) { existing.remove(); return; }

  var ORIGIN = location.origin;
  var SKIP = ['LinkTitle', 'LinkTitleNoMenu', 'LinkTitle2', 'Edit', 'DocIcon', 'SelectTitle', 'ItemChildCount', 'FolderChildCount', '_UIVersionString', 'AppAuthor', 'AppEditor', 'ComplianceAssetId', '_ComplianceFlags', '_ComplianceTag', '_ComplianceTagWrittenTime', '_ComplianceTagUserId', '_IsRecord', '_ColorTag', '_DisplayName', 'LinkFilename', 'LinkFilenameNoMenu', '_CommentCount', '_LikeCount', '_CommentFlags', '_CheckinComment', 'ParentVersionString', 'ParentLeafName', '_CopySource', 'CheckoutUser'];
  var LIST_SELECT = '$select=Id,Title,ItemCount,BaseTemplate,DefaultViewUrl,RootFolder/ServerRelativeUrl&$expand=RootFolder';
  var webCache = {};

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) { e.style.cssText = css; }
    if (text != null) { e.textContent = text; }
    return e;
  }

  function encPath(p) {
    return p.split('/').map(encodeURIComponent).join('/');
  }

  function alias(s) {
    return encodeURIComponent("'" + s.replace(/'/g, "''") + "'");
  }

  function base(web) {
    return web.ServerRelativeUrl === '/' ? ORIGIN : ORIGIN + encPath(web.ServerRelativeUrl);
  }

  async function get(url, v2) {
    var r = await fetch(url, { headers: { Accept: v2 ? 'application/json' : 'application/json;odata=nometadata' }, credentials: 'include' });
    if (!r.ok) {
      var msg = 'HTTP ' + r.status;
      try {
        var j = await r.json();
        var m = (j['odata.error'] && j['odata.error'].message) || (j.error && j.error.message);
        if (m && typeof m === 'object') { m = m.value; }
        if (m) { msg += ' ' + String(m).slice(0, 160); }
      } catch (e) { }
      throw new Error(msg);
    }
    return r.json();
  }

  function remember(key, web) {
    webCache[key.toLowerCase()] = web;
    webCache[web.ServerRelativeUrl.toLowerCase()] = web;
  }

  async function findWeb(path) {
    var segs = path.split('/').filter(Boolean);
    var lastError = null;
    for (var i = segs.length; i >= 0; i--) {
      var p = '/' + segs.slice(0, i).join('/');
      if (webCache[p.toLowerCase()]) { return webCache[p.toLowerCase()]; }
      try {
        var w = await get((p === '/' ? ORIGIN : ORIGIN + encPath(p)) + '/_api/web?$select=Id,Title,Url,ServerRelativeUrl');
        remember(p, w);
        return w;
      } catch (e) { lastError = e; }
    }
    throw new Error('No SharePoint site found for this address' + (lastError ? ' (' + lastError.message + ')' : ''));
  }

  function parse(raw) {
    var u = new URL(raw.trim());
    if (u.origin !== ORIGIN) { throw new Error('This address is on ' + u.origin + '. Run the inspector from a page on that site.'); }
    var path = decodeURIComponent(u.pathname);
    var share = path.match(/^\/:[a-z]:\/([a-z])(\/.*)$/i);
    if (share) {
      if (share[1].toLowerCase() !== 'r') { throw new Error('Sharing links are not supported. Open the item and copy the address bar URL instead.'); }
      path = share[2];
    }
    var lower = path.toLowerCase();
    var li = lower.indexOf('/_layouts/');
    if (li >= 0) {
      var webPath = path.slice(0, li) || '/';
      var doc = u.searchParams.get('sourcedoc');
      if (doc) { return { kind: 'fileid', webPath: webPath, id: doc.replace(/[{}]/g, '') }; }
      var listId = u.searchParams.get('List') || u.searchParams.get('list');
      if (listId) { return { kind: 'listid', webPath: webPath, id: listId.replace(/[{}]/g, '') }; }
      throw new Error('This settings or system page does not identify a list or file. Paste the list view or file URL instead.');
    }
    var segs = path.split('/').filter(Boolean);
    var last = segs[segs.length - 1] || '';
    if (/\.[a-z0-9]+$/i.test(last) && !/\.aspx$/i.test(last)) { return { kind: 'file', webPath: path, path: path }; }
    var folderId = u.searchParams.get('id');
    if (folderId && folderId.charAt(0) === '/') { path = folderId; segs = path.split('/').filter(Boolean); }
    while (segs.length && (/\.aspx$/i.test(segs[segs.length - 1]) || segs[segs.length - 1].toLowerCase() === 'forms')) { segs.pop(); }
    return { kind: 'list', webPath: '/' + segs.join('/'), path: '/' + segs.join('/') };
  }

  async function listByPath(web, path) {
    var segs = path.split('/').filter(Boolean);
    var min = web.ServerRelativeUrl.split('/').filter(Boolean).length;
    var lastError = null;
    for (var i = segs.length; i > min; i--) {
      var p = '/' + segs.slice(0, i).join('/');
      try { return await get(base(web) + '/_api/web/GetList(@p)?@p=' + alias(p) + '&' + LIST_SELECT); } catch (e) { lastError = e; }
    }
    throw new Error('No list or library found at ' + path + (lastError ? ' (' + lastError.message + ')' : ''));
  }

  function siteBlock(web) {
    return ['SITE', 'Web URL: ' + web.Url, 'Web ID: ' + web.Id, 'Web title: ' + web.Title];
  }

  async function listBlock(web, list) {
    var lb = base(web) + "/_api/web/lists(guid'" + list.Id + "')";
    var isLib = list.BaseTemplate === 101;
    var out = [(isLib ? 'LIBRARY: ' : 'LIST: ') + list.Title];
    out.push((isLib ? 'Library' : 'List') + ' view URL: ' + ORIGIN + list.DefaultViewUrl);
    out.push((isLib ? 'Library' : 'List') + ' path: ' + list.RootFolder.ServerRelativeUrl);
    out.push((isLib ? 'Library' : 'List') + ' GUID: ' + list.Id);
    out.push('Base template: ' + list.BaseTemplate);
    out.push('Item count: ' + list.ItemCount);
    try {
      var forms = (await get(lb + '/Forms?$select=FormType,ServerRelativeUrl')).value;
      var names = { 4: 'Display', 6: 'Edit', 8: 'New' };
      forms.forEach(function (f) { if (names[f.FormType]) { out.push(names[f.FormType] + ' form: ' + ORIGIN + f.ServerRelativeUrl); } });
    } catch (e) { out.push('Forms: (not retrieved: ' + e.message + ')'); }
    var fields;
    try {
      fields = (await get(lb + "/fields?$select=InternalName,Title,TypeAsString,Required,ReadOnlyField&$filter=Hidden eq false")).value;
    } catch (e) {
      out.push('Fields: (not retrieved: ' + e.message + ')');
      return out;
    }
    var skipped = 0;
    var lines = [];
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (SKIP.indexOf(f.InternalName) >= 0) { skipped++; continue; }
      var extra = '';
      var fb = lb + '/fields/getbyinternalnameortitle(@n)?@n=' + alias(f.InternalName);
      if (/^(Choice|MultiChoice)$/.test(f.TypeAsString)) {
        try { extra = 'Choices: ' + ((await get(fb + '&$select=Choices')).Choices || []).join('; '); } catch (e) { extra = 'Choices: (not retrieved)'; }
      } else if (/^Lookup/.test(f.TypeAsString)) {
        try {
          var lk = await get(fb + '&$select=LookupList,LookupField');
          var target = lk.LookupList || '';
          var gid = target.replace(/[{}]/g, '');
          if (gid) {
            try { target = (await get(base(web) + "/_api/web/lists(guid'" + gid + "')?$select=Title")).Title + ' (' + gid + ')'; } catch (e) { target = gid; }
          }
          extra = 'Lookup: ' + (target || '(no target list)') + ' . ' + lk.LookupField;
        } catch (e) { extra = 'Lookup: (not retrieved)'; }
      }
      lines.push('- ' + f.InternalName + ' | ' + f.Title + ' | ' + f.TypeAsString + ' | ' + (f.Required ? 'required' : 'optional') + (f.ReadOnlyField ? ' | read-only' : '') + (extra ? ' | ' + extra : ''));
    }
    out.push('Fields (InternalName | Title | Type | Required | Choices or lookup target):');
    out = out.concat(lines);
    if (skipped) { out.push('(' + skipped + ' system fields left out)'); }
    out.push('Fields the app needs:');
    return out;
  }

  async function fileBlock(web, file) {
    var isXl = /\.(xlsx|xlsm|xlsb|xls)$/i.test(file.Name);
    var out = [(isXl ? 'WORKBOOK: ' : 'FILE: ') + file.Name];
    var dir = file.ServerRelativeUrl.slice(0, file.ServerRelativeUrl.lastIndexOf('/'));
    var lib = null;
    try { lib = await listByPath(web, dir); } catch (e) { out.push('Library: (not found: ' + e.message + ')'); }
    if (lib) { out.push('Library name: ' + lib.Title, 'Library GUID: ' + lib.Id); }
    out.push('File path: ' + file.ServerRelativeUrl, 'File UniqueId: ' + file.UniqueId);
    var drive = null;
    var item = null;
    if (lib) {
      try {
        var root = lib.RootFolder.ServerRelativeUrl.toLowerCase();
        var drives = (await get(base(web) + '/_api/v2.0/drives?$select=id,name,webUrl', true)).value;
        drive = drives.filter(function (d) { return decodeURIComponent(new URL(d.webUrl).pathname).replace(/\/$/, '').toLowerCase() === root; })[0] || null;
        if (!drive) { out.push('Drive ID: (no drive matched the library)'); }
      } catch (e) { out.push('Drive ID: (not retrieved: ' + e.message + ')'); }
    }
    if (drive) {
      out.push('Drive ID: ' + drive.id);
      try {
        var rel = file.ServerRelativeUrl.slice(lib.RootFolder.ServerRelativeUrl.length);
        item = await get(base(web) + '/_api/v2.0/drives/' + encodeURIComponent(drive.id) + '/root:' + encPath(rel) + '?$select=id,name,parentReference', true);
        out.push('Item ID: ' + item.id);
        if (item.parentReference && item.parentReference.driveId && item.parentReference.driveId !== drive.id) { out.push('Parent drive ID differs: ' + item.parentReference.driveId); }
      } catch (e) { out.push('Item ID: (not retrieved: ' + e.message + ')'); }
    }
    if (isXl) {
      var sheets = '(not available; read the names in Excel)';
      if (drive && item) {
        try {
          var ws = (await get(base(web) + '/_api/v2.0/drives/' + encodeURIComponent(drive.id) + '/items/' + encodeURIComponent(item.id) + '/workbook/worksheets?$select=name', true)).value;
          if (ws && ws.length) { sheets = ws.map(function (w) { return w.name; }).join('; '); }
        } catch (e) { }
      }
      out.push('Worksheet names: ' + sheets, 'Data range:', 'Row 1 is a header: yes/no');
    }
    return out;
  }

  async function inspect(raw, printed) {
    var t = parse(raw);
    var web = await findWeb(t.webPath);
    var out = [];
    if (!printed[web.Id]) { printed[web.Id] = true; out = out.concat(siteBlock(web), ['']); }
    var FILE_SELECT = '?$select=UniqueId,Name,ServerRelativeUrl';
    if (t.kind === 'file') {
      out = out.concat(await fileBlock(web, await get(base(web) + '/_api/web/GetFileByServerRelativeUrl(@p)' + FILE_SELECT + '&@p=' + alias(t.path))));
    } else if (t.kind === 'fileid') {
      out = out.concat(await fileBlock(web, await get(base(web) + "/_api/web/GetFileById('" + t.id + "')" + FILE_SELECT)));
    } else if (t.kind === 'listid') {
      out = out.concat(await listBlock(web, await get(base(web) + "/_api/web/lists(guid'" + t.id + "')?" + LIST_SELECT)));
    } else {
      out = out.concat(await listBlock(web, await listByPath(web, t.path)));
    }
    return out;
  }

  var panel = el('div', 'position:fixed;top:16px;right:16px;width:700px;max-height:calc(100vh - 32px);overflow:auto;z-index:2147483647;background:white;color:black;border:1px solid gray;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.35);padding:14px;font:14px Segoe UI,sans-serif;box-sizing:border-box');
  panel.id = PANEL_ID;
  var boxCss = 'display:block;width:670px;box-sizing:border-box;font:12px Consolas,monospace;margin:4px 0 8px 0;padding:6px';
  var btnCss = 'margin-right:8px;padding:4px 12px;font:14px Segoe UI,sans-serif;cursor:pointer';
  panel.append(el('div', 'font-weight:600;font-size:16px;margin-bottom:4px', 'SharePoint Resource Inspector'));
  panel.append(el('div', 'font-size:12px;color:dimgray', 'Read-only. Paste list, library, or file URLs from this tenant, one per line. Output contains metadata only.'));
  var input = el('textarea', boxCss + ';height:90px');
  input.value = location.href;
  var go = el('button', btnCss, 'Discover');
  var copy = el('button', btnCss, 'Copy results');
  var close = el('button', btnCss, 'Close');
  var status = el('div', 'font-size:12px;color:dimgray;margin:6px 0', '');
  var output = el('textarea', boxCss + ';height:360px');
  output.readOnly = true;
  panel.append(input, go, copy, close, status, output);
  document.body.append(panel);
  input.focus();

  close.onclick = function () { panel.remove(); };
  copy.onclick = async function () {
    output.select();
    try { await navigator.clipboard.writeText(output.value); copy.textContent = 'Copied'; } catch (e) { document.execCommand('copy'); copy.textContent = 'Copied (fallback)'; }
    setTimeout(function () { copy.textContent = 'Copy results'; }, 2000);
  };
  go.onclick = async function () {
    var urls = input.value.split(/\s+/).filter(function (s) { return /^https:/i.test(s); });
    if (!urls.length) { status.textContent = 'Paste at least one https address.'; return; }
    go.disabled = true;
    var printed = {};
    var all = ['Generated by SharePoint Resource Inspector v1.1 on ' + new Date().toISOString().slice(0, 10), ''];
    var failures = 0;
    for (var i = 0; i < urls.length; i++) {
      status.textContent = 'Working on ' + (i + 1) + ' of ' + urls.length + '...';
      try { all = all.concat(await inspect(urls[i], printed)); } catch (e) { failures++; all.push('ERROR for ' + urls[i], e.message); }
      all.push('');
    }
    all.push('APP NOTES', 'Purpose:', 'Who uses it:', 'Edits wanted (none / edit links / new-item links):', 'Sensitive fields or audience limits:');
    output.value = all.join('\n');
    status.textContent = 'Done: ' + urls.length + ' address(es), ' + failures + ' failed.';
    go.disabled = false;
  };
})();
