// Renders the publication list from publications.bib (plain BibTeX).
// Everything is built with DOM nodes and textContent, never innerHTML.
(function () {
  "use strict";

  var box = document.getElementById("pubs");
  if (!box) return;
  var mode = box.getAttribute("data-mode") || "all";            // "selected" or "all"
  var src = box.getAttribute("data-source") || "publications.bib";

  /* ------------------------------------------------------------------ BibTeX parsing */

  var macros = {};                       // @string definitions

  function matchClose(t, i) {            // index of the bracket that closes t[i], or -1
    var open = t[i], depth = 0;
    for (var k = i; k < t.length; k++) {
      var c = t[k];
      if (c === "\\") { k++; continue; }
      if (c === "{") depth++;
      else if (c === "}") { depth--; if (open === "{" && depth === 0) return k; }
      else if (c === ")" && open === "(" && depth === 0) return k;
    }
    return -1;
  }

  function skipSpace(s, j) {
    while (j < s.length && /\s/.test(s[j])) j++;
    return j;
  }

  function readValue(s, j) {             // one field value: {..}, "..", number or macro, joined by #
    var out = "";
    while (j < s.length) {
      j = skipSpace(s, j);
      var c = s[j];
      if (c === "{") {
        var e = matchClose(s, j);
        if (e < 0) e = s.length;
        out += s.slice(j + 1, e);
        j = e + 1;
      } else if (c === '"') {
        var k = j + 1, d = 0;
        while (k < s.length && !(s[k] === '"' && d === 0)) {
          if (s[k] === "\\") k++;
          else if (s[k] === "{") d++;
          else if (s[k] === "}") d--;
          k++;
        }
        out += s.slice(j + 1, k);
        j = k + 1;
      } else {
        var m = /^[A-Za-z0-9_\-:.]+/.exec(s.slice(j));
        if (!m) break;
        var known = macros[m[0].toLowerCase()];
        out += known !== undefined ? known : m[0];
        j += m[0].length;
      }
      j = skipSpace(s, j);
      if (s[j] === "#") { j++; continue; }
      break;
    }
    return { text: out, next: j };
  }

  function parseBody(body, entry) {
    var comma = body.indexOf(",");
    if (comma < 0) { entry.key = body.trim(); return; }
    entry.key = body.slice(0, comma).trim();
    var j = comma + 1;
    while (j < body.length) {
      while (j < body.length && /[\s,]/.test(body[j])) j++;
      var m = /^([A-Za-z][A-Za-z0-9_\-:]*)\s*=\s*/.exec(body.slice(j));
      if (!m) break;
      var name = m[1].toLowerCase();
      j += m[0].length;
      var v = readValue(body, j);
      entry.fields[name] = v.text;
      j = v.next;
    }
  }

  function parseBib(text) {
    var entries = [], i = 0;
    while ((i = text.indexOf("@", i)) >= 0) {
      var start = i++;
      var m = /^[A-Za-z]+/.exec(text.slice(i, i + 40));
      if (!m) continue;
      var type = m[0].toLowerCase();
      i = skipSpace(text, i + m[0].length);
      if (text[i] !== "{" && text[i] !== "(") continue;
      var end = matchClose(text, i);
      if (end < 0) break;
      var body = text.slice(i + 1, end);
      i = end + 1;
      if (type === "string") {
        var sm = /^\s*([A-Za-z][A-Za-z0-9_\-:]*)\s*=\s*/.exec(body);
        if (sm) macros[sm[1].toLowerCase()] = readValue(body, sm[0].length).text;
        continue;
      }
      if (type === "comment" || type === "preamble") continue;
      var entry = { type: type, key: "", fields: {}, raw: text.slice(start, end + 1) };
      parseBody(body, entry);
      entries.push(entry);
    }
    return entries;
  }

  /* ------------------------------------------------------------------ text cleanup */

  var ACCENT = {
    "'": "́", "`": "̀", "^": "̂", '"': "̈", "~": "̃",
    "=": "̄", ".": "̇", c: "̧", v: "̌", u: "̆", H: "̋"
  };

  function clean(s) {                    // LaTeX-ish BibTeX text -> plain Unicode text
    s = s.replace(/\\i(?![A-Za-z])/g, "i").replace(/\\j(?![A-Za-z])/g, "j");
    s = s.replace(/\\([`'^"~=.])\s*\{?\s*([A-Za-z])\s*\}?/g, function (m, a, l) { return l + ACCENT[a]; });
    s = s.replace(/\\([cvuH])\s*\{\s*([A-Za-z])\s*\}/g, function (m, a, l) { return l + ACCENT[a]; });
    s = s.replace(/\\([cvuH])\s+([A-Za-z])/g, function (m, a, l) { return l + ACCENT[a]; });
    s = s.replace(/\\ss(?![A-Za-z])/g, "ß").replace(/\\o(?![A-Za-z])/g, "ø").replace(/\\O(?![A-Za-z])/g, "Ø");
    s = s.replace(/\\([&%_$#])/g, "$1");
    s = s.replace(/-{2,}/g, function (m) { return m.length === 2 ? "–" : "—"; });
    s = s.replace(/~/g, " ").replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
    return s.normalize("NFC");
  }

  function initials(given) {
    return given.split(/[\s ]+/).filter(Boolean).map(function (w) {
      if (/^([A-ZÀ-Þ]\.)+$/.test(w)) return w;                  // already "P." or "R.L."
      if (!/^[A-ZÀ-Þ]/.test(w)) return "";                      // particles: de, van, ...
      return w.split("-").map(function (p) { return p.charAt(0) + "."; }).join("-");
    }).filter(Boolean).join(" ");
  }

  function formatAuthors(raw) {
    return raw.split(/\s+and\s+/i).map(function (a) {
      a = clean(a);
      if (a.toLowerCase() === "others") return "et al.";
      var last, given;
      if (a.indexOf(",") >= 0) {
        var parts = a.split(",").map(function (p) { return p.trim(); });
        last = parts[0];
        given = parts[parts.length - 1];
        if (parts.length === 3) last += " " + parts[1];
        if (parts.length === 1) given = "";
      } else {
        var tok = a.split(" ");
        last = tok.pop();
        given = tok.join(" ");
      }
      var ini = initials(given);
      return ini ? last + ", " + ini : last;
    }).join(", ");
  }

  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u.trim() : ""; }

  function venueLine(f) {
    var venue = f.journal || f.booktitle || f.publisher || f.school || f.institution || f.howpublished || "";
    var parts = [];
    if (venue) parts.push(clean(venue));
    if (f.volume) parts.push(clean(f.volume) + (f.number ? "(" + clean(f.number) + ")" : "") + (f.pages ? ":" + clean(f.pages) : ""));
    else if (f.pages) parts.push("pp. " + clean(f.pages));
    if (f.address) parts.push(clean(f.address));
    if (f.year) parts.push(clean(f.year));
    return parts.length ? parts.join(", ") + "." : "";
  }

  function rawForDisplay(raw) {          // hide our own site-only field from the copyable entry
    return raw.replace(/^[ \t]*selected[ \t]*=.*\n?/gim, "").trim();
  }

  /* ------------------------------------------------------------------ rendering */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function linkTo(label, href) {
    var a = el("a", null, label);
    a.href = href;
    return a;
  }

  function renderBibBlock(e) {
    var text = rawForDisplay(e.raw);
    var d = el("details", "bib");
    d.appendChild(el("summary", null, "BibTeX"));
    var pre = el("pre");
    var code = el("code", null, text);
    pre.appendChild(code);
    d.appendChild(pre);
    var btn = el("button", "copy", "Copy");
    btn.type = "button";
    btn.addEventListener("click", function () {
      var done = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1500); };
      var manual = function () {
        var r = document.createRange();
        r.selectNodeContents(code);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        btn.textContent = "Selected: press Ctrl+C";
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual);
      else manual();
    });
    d.appendChild(btn);
    return d;
  }

  function renderItem(e) {
    var f = e.fields, li = el("li");
    li.appendChild(el("span", "t", clean(f.title || e.key)));
    if (f.author) li.appendChild(el("span", "a", formatAuthors(f.author)));
    var v = el("span", "v");
    var line = venueLine(f);
    if (line) v.appendChild(document.createTextNode(line + " "));
    var links = [];
    var url = safeUrl(f.url) || (f.doi ? "https://doi.org/" + encodeURI(clean(f.doi)) : "");
    if (url) links.push(linkTo("Paper", url));
    var pdf = safeUrl(f.pdf);
    if (pdf) links.push(linkTo("PDF", pdf));
    links.forEach(function (a, k) {
      if (k) v.appendChild(document.createTextNode(" · "));
      v.appendChild(a);
    });
    li.appendChild(v);
    li.appendChild(renderBibBlock(e));
    return li;
  }

  function isSelected(e) { return /^(true|yes|1)$/i.test((e.fields.selected || "").trim()); }

  function render(entries) {
    var sorted = entries.map(function (e, i) { return { e: e, i: i, y: parseInt(e.fields.year, 10) || 0 }; })
      .sort(function (a, b) { return (b.y - a.y) || (a.i - b.i); });
    var list = sorted.map(function (x) { return x.e; });
    box.textContent = "";

    if (mode === "selected") {
      var sel = list.filter(isSelected);
      if (!sel.length) sel = list.slice(0, 3);
      var ul = el("ul", "plain pubs");
      sel.forEach(function (e) { ul.appendChild(renderItem(e)); });
      box.appendChild(ul);
      return;
    }

    var groups = [], byYear = {};
    sorted.forEach(function (x) {
      var label = x.y ? String(x.y) : "Other";
      if (!byYear[label]) { byYear[label] = []; groups.push(label); }
      byYear[label].push(x.e);
    });
    groups.forEach(function (label) {
      var h = el("h2", null, label);
      h.id = "y" + label;
      box.appendChild(h);
      var ul = el("ul", "plain pubs");
      byYear[label].forEach(function (e) { ul.appendChild(renderItem(e)); });
      box.appendChild(ul);
    });
  }

  function fail() {
    box.textContent = "";
    var p = el("p", "notice", "The publication list could not be loaded. ");
    p.appendChild(linkTo("Open the BibTeX file", src));
    p.appendChild(document.createTextNode("."));
    box.appendChild(p);
  }

  fetch(src, { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (t) {
      var entries = parseBib(t);
      if (!entries.length) throw new Error("empty");
      render(entries);
    })
    .catch(fail);
})();
