import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/markdown-html-converter.ts';
const t = (s) => ({ nodeType: 3, nodeName: '#text', textContent: s, childNodes: [] });
const e = (tag, attrs, ...kids) => ({ nodeType: 1, nodeName: tag.toUpperCase(), textContent: kids.map((k) => k.textContent).join(''), childNodes: kids, getAttribute: (n) => (attrs && n in attrs ? attrs[n] : null) });
const h = L.mdToHtml('# Title\n\nHello **bold** and *it* with `code`.\n\n- one\n- two\n\n1. a\n2. b\n\n> quote\n\n[link](https://example.com)');
ok(h.includes('<h1 id="title">Title</h1>'), 'heading');
ok(h.includes('<strong>bold</strong>') && h.includes('<em>it</em>') && h.includes('<code>code</code>'), 'inline marks');
ok(h.includes('<ul><li>one</li><li>two</li></ul>') && h.includes('<ol><li>a</li><li>b</li></ol>'), 'lists');
ok(h.includes('<blockquote><p>quote</p></blockquote>') && h.includes('<a href="https://example.com">link</a>'), 'quote and link');
ok(L.mdToHtml('![cat](https://x.org/cat.png)').includes('<img src="https://x.org/cat.png" alt="cat">'), 'image kept');
ok(!L.mdToHtml('![x](javascript:alert(1))').includes('<img'), 'javascript image dropped');
const bad = L.mdToHtml('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>');
ok(!bad.includes('<script') && !bad.includes('<img'), 'raw html escaped');
ok(L.mdToHtml('| a | b |\n|---|---|\n| 1 | 2 |').includes('<table>'), 'table');
ok(L.mdToHtml('```js\nlet a = 1 < 2;\n```').includes('<pre><code class="lang-js">let a = 1 &lt; 2;'), 'code block escaped');
const dom = e('body', {}, e('h2', {}, t('Hi')), e('p', {}, t('A '), e('strong', {}, t('bold')), t(' and '), e('a', { href: 'https://e.com' }, t('link')), t('.')),
  e('ul', {}, e('li', {}, t('x')), e('li', {}, t('y'), e('ul', {}, e('li', {}, t('z'))))),
  e('table', {}, e('thead', {}, e('tr', {}, e('th', {}, t('A')), e('th', {}, t('B')))), e('tbody', {}, e('tr', {}, e('td', {}, t('1')), e('td', {}, t('2'))))),
  e('script', {}, t('evil()')));
const md = L.htmlToMarkdown(dom);
eq(md, '## Hi\n\nA **bold** and [link](https://e.com).\n\n- x\n- y\n  - z\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n', 'html to markdown');
ok(L.htmlDocument('<p>x</p>', 'T').startsWith('<!DOCTYPE html>'), 'full document');
eq(L.stripHeadingIds('<h2 id="a-b">A b</h2>'), '<h2>A b</h2>', 'strip heading ids');
