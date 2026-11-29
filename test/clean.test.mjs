import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanText, htmlToText, stripStyles, countText, DEFAULTS } from "../src/clean.js";

/** Node has no DOMParser, so tests build the same node shape from simple, well-formed HTML. */
function parse(html) {
  const VOID = new Set(["br", "hr", "img", "meta", "link", "input", "wbr"]);
  const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00A0", rsquo: "\u2019", lsquo: "\u2018", ldquo: "\u201C", rdquo: "\u201D", mdash: "\u2014", ndash: "\u2013" };
  const decode = (s) =>
    s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m),
    );
  const root = { nodeType: 9, nodeName: "#document", childNodes: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)[^>]*?(\/?)>|([^<]+)/g;
  let rawUntil = null;
  for (const m of html.matchAll(re)) {
    const top = stack[stack.length - 1];
    if (rawUntil && !(m[1] && m[2]?.toLowerCase() === rawUntil)) {
      top.childNodes.push({ nodeType: 3, nodeName: "#text", nodeValue: m[0] });
      continue;
    }
    if (m[4] !== undefined) top.childNodes.push({ nodeType: 3, nodeName: "#text", nodeValue: decode(m[4]) });
    else if (m[2]) {
      const tag = m[2].toLowerCase();
      if (m[1]) {
        rawUntil = null;
        const i = stack.map((n) => n.nodeName.toLowerCase()).lastIndexOf(tag);
        if (i > 0) stack.length = i;
      } else {
        const el = { nodeType: 1, nodeName: tag.toUpperCase(), childNodes: [] };
        top.childNodes.push(el);
        if (!VOID.has(tag) && !m[3]) stack.push(el);
        if (tag === "script" || tag === "style") rawUntil = tag;
      }
    }
  }
  return root;
}

const all = (v) => Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, v]));

test("defaults keep line breaks and collapse spaces", () => {
  assert.equal(cleanText("  Hello   world \n\tsecond\t\tline  "), "Hello world\nsecond line");
});

test("Windows and old Mac line endings become \\n", () => {
  assert.equal(cleanText("one\r\ntwo\rthree"), "one\ntwo\nthree");
});

test("keepLineBreaks off joins everything into one line", () => {
  assert.equal(cleanText("first line\nsecond line\n\nnew paragraph", { keepLineBreaks: false }), "first line second line new paragraph");
});

test("removeEmptyLines drops blank and whitespace-only lines", () => {
  assert.equal(cleanText("a\n\n   \nb\n\n\nc", { removeEmptyLines: true }), "a\nb\nc");
  assert.equal(cleanText("a\n\nb"), "a\n\nb");
});

test("collapseSpaces off keeps runs of spaces and tabs", () => {
  assert.equal(cleanText("a    b\t\tc", { collapseSpaces: false }), "a    b\t\tc");
});

test("trimLines off keeps edge spaces", () => {
  assert.equal(cleanText("  a  \n  b  ", { trimLines: false, collapseSpaces: false }), "  a  \n  b  ");
  assert.equal(cleanText("  a  \n  b  ", { trimLines: false }), " a \n b ");
});

test("straightenQuotes turns smart punctuation into ASCII", () => {
  const smart = "\u201CIt\u2019s fine,\u201D she said \u2014 2010\u20132026\u2026 \u2018ok\u2019";
  assert.equal(cleanText(smart, { straightenQuotes: true }), "\"It's fine,\" she said - 2010-2026... 'ok'");
  assert.equal(cleanText(smart), smart);
});

test("removeInvisible drops zero-width characters and turns NBSP into spaces", () => {
  const dirty = "zero\u200Bwidth\u2060joined\uFEFF soft\u00ADhyphen a\u00A0b c\u202Fd";
  assert.equal(cleanText(dirty), "zerowidthjoined softhyphen a b c d");
  assert.equal(cleanText("a\u00A0\u00A0b"), "a b");
  assert.equal(cleanText(dirty, { removeInvisible: false }), dirty);
});

test("emoji stay intact, joined sequences included", () => {
  const emoji = "Ship it \u{1F680} \u{1F468}\u200D\u{1F469}\u200D\u{1F467} \u{1F3F3}\uFE0F\u200D\u{1F308} \u2764\uFE0F";
  assert.equal(cleanText(emoji), emoji);
  assert.equal(cleanText(emoji, { straightenQuotes: true }), emoji);
});

test("with every cleaning option off only line endings change", () => {
  assert.equal(cleanText("  a\u00A0\r\n\u201Cb\u201D  ", { ...all(false), keepLineBreaks: true }), "  a\u00A0\n\u201Cb\u201D  ");
});

test("htmlToText keeps paragraphs, line breaks and list items, drops styling", () => {
  const html = `<html><head><style>p{color:red}</style><title>x</title></head><body>
<h1 style="font-family:Georgia">Title</h1>
<p style="color:#c00;font-size:20px">Some <b>bold</b> and <a href="https://example.com">a link</a>.</p>
<p>Line one<br>Line two</p>
<ul><li>First</li><li>Second</li></ul>
<script>alert(1)</script>
</body></html>`;
  assert.equal(htmlToText(parse(html)), "Title\n\nSome bold and a link.\n\nLine one\nLine two\n\nFirst\nSecond");
});

test("htmlToText from Word-style markup with NBSP and nested spans", () => {
  const html = `<div class=WordSection1><p class=MsoNormal><span style='font-size:11pt;font-family:Calibri'>Dear&nbsp;team,<o:p></o:p></span></p>
<p class=MsoNormal><span style='color:#1F497D'>Thanks&nbsp;&mdash; see you.</span></p></div>`;
  const text = htmlToText(parse(html));
  assert.equal(text, "Dear\u00A0team,\n\nThanks\u00A0\u2014 see you.");
  assert.equal(cleanText(text, { straightenQuotes: true }), "Dear team,\n\nThanks - see you.");
});

test("htmlToText splits table cells with tabs and keeps pre whitespace", () => {
  const html = "<table><tr><td>a</td><td>b</td></tr><tr><th>c</th><td>d</td></tr></table><pre>  x\n  y</pre>";
  assert.equal(htmlToText(parse(html)), "a\tb\nc\td\n\n  x\n  y");
});

test("countText counts graphemes, words and lines", () => {
  assert.deepEqual(countText(""), { characters: 0, words: 0, lines: 0 });
  assert.deepEqual(countText("Merhaba d\u00FCnya\n\u{1F468}\u200D\u{1F469}\u200D\u{1F467} ok"), { characters: 18, words: 3, lines: 2 });
});

test("stripStyles removes style attributes and style blocks, keeps text", () => {
  const html = `<style>p{color:red}</style><p style="color:red" class=a>Hi <span style='font-size:20px'>there</span> <b style=bold>you</b></p>`;
  assert.equal(stripStyles(html), '<p class=a>Hi <span>there</span> <b>you</b></p>');
  assert.equal(htmlToText(parse(stripStyles(html))), "Hi there you");
});
