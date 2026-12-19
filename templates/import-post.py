#!/usr/bin/env python3
"""Turns one saved blog post of keeptravelling.africa into the JSON that templates/blog.mjs reads.

  python3 templates/import-post.py post.html [more.html ...]
      --list posts.json   list with title, date and author per slug (keys s, t, d, a); the blog page itself does not carry them
      --out DIR           where the JSON goes        (default templates/data/blog)
      --img DIR           folder for the pictures    (default assets/site/post)
      --src PATH          the same folder as seen from the site root (default assets/site/post)
      --get               also download the pictures that are missing, one at a time

The words stay as they are: paragraphs, headings, lists, links and bold. The first picture of the slider on top becomes the
lead print and is taken out of the text, so no picture shows twice.
Afterwards set lead by hand to the post's featured picture (the Canva one on the blog card) and put the slider picture back in the text. Anything the script does not know is printed, never dropped in silence."""
import argparse, html, json, os, re, subprocess, sys, time
from html.parser import HTMLParser

VOID = {'img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'wbr'}
INLINE = {'a', 'strong', 'b', 'em', 'i', 'br', 'sup', 'sub', 'u', 'span', 'mark', 'small', 'code', 's'}
BLOCK = {'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote', 'figcaption', 'summary', 'td', 'th'}

class Node:
    def __init__(s, tag, at, up): s.tag, s.at, s.up, s.kids = tag, at, up, []
    def has(s, c): return c in (s.at.get('class') or '').split()
    def walk(s):
        for k in s.kids:
            if isinstance(k, Node): yield k; yield from k.walk()
    def text(s): return ''.join(k if isinstance(k, str) else k.text() for k in s.kids)

class Tree(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=True); s.root = s.cur = Node('root', {}, None)
    def handle_starttag(s, t, at):
        if t in ('p',) + tuple('h%d' % i for i in range(1, 7)) and s.cur.tag == 'p': s.cur = s.cur.up
        n = Node(t, dict(at), s.cur); s.cur.kids.append(n)
        if t not in VOID: s.cur = n
    def handle_startendtag(s, t, at): s.cur.kids.append(Node(t, dict(at), s.cur))
    def handle_endtag(s, t):
        n = s.cur
        while n and n.tag != t: n = n.up
        if n and n.up: s.cur = n.up
    def handle_data(s, d): s.cur.kids.append(d)

def inline(n):
    """inner html with only links, bold, italics and breaks left"""
    o = ''
    for k in n.kids:
        if isinstance(k, str): o += html.escape(k.replace('\xa0', ' '), quote=False); continue
        if k.tag in ('script', 'style', 'img', 'svg'): continue
        x = inline(k)
        if k.tag == 'br': o += '<br>'
        elif not x.strip(): o += x
        elif k.tag == 'a' and k.at.get('href'): o += f'<a href="{html.escape(k.at["href"])}">{x}</a>'
        elif k.tag in ('strong', 'b'): o += f'<strong>{x}</strong>'
        elif k.tag in ('em', 'i'): o += f'<em>{x}</em>'
        elif k.tag in ('sup', 'sub'): o += f'<{k.tag}>{x}</{k.tag}>'
        else: o += x
    return o

def tidy(x):
    x = re.sub(r'\s+', ' ', x); x = re.sub(r'(?:\s*<br>\s*)+$', '', re.sub(r'^(?:\s*<br>\s*)+', '', x))
    return x.strip()

def picture(n):
    a = n.at; u = next((a[k] for k in ('data-src', 'data-lazy-src', 'src') if a.get(k) and not a[k].startswith('data:')), None)
    return u and {'t': 'img', 'u': u, 'w': int(re.sub(r'\D', '', a.get('width') or '') or 0), 'h': int(re.sub(r'\D', '', a.get('height') or '') or 0), 'alt': (a.get('alt') or '').strip()}

def blocks(n, out, warn):
    loose = ''
    def flush():
        nonlocal loose
        x = tidy(loose); loose = ''
        if x: out.append({'t': 'p', 'x': x})
    for k in n.kids:
        if isinstance(k, str): loose += html.escape(k, quote=False); continue
        t = k.tag
        if t in INLINE and not any(c.tag in ('img', 'p', 'div') for c in k.walk()) and not k.has('wp-block-button__link'):
            w = Node('w', {}, None); w.kids = [k]; loose += inline(w); continue
        flush()
        if t == 'script':
            m = re.search(r'buzzsprout\.com/(\d+)/(?:episodes/)?([\w-]+?)\.js', (k.at.get('data-src') or k.at.get('src') or ''))
            if m: out.append({'t': 'pod', 'u': f'https://www.buzzsprout.com/{m[1]}/episodes/{m[2]}'})
            continue
        if t in ('style', 'noscript', 'svg', 'hr', 'br', 'template'): continue
        if t == 'img':
            p = picture(k); p and out.append(p); continue
        if t == 'iframe':
            u = k.at.get('data-src') or k.at.get('src') or ''
            if 'buzzsprout' in u: out.append({'t': 'pod', 'u': u.split('?')[0]})
            else: out.append({'t': 'frame', 'u': u, 'title': k.at.get('title') or ''}); warn.append('iframe ' + u)
            continue
        if t in ('ul', 'ol'):
            it = [tidy(inline(l)) for l in k.kids if isinstance(l, Node) and l.tag == 'li']; it = [i for i in it if i]
            if it: out.append({'t': t, 'x': it})
            continue
        if t == 'blockquote':
            ps = [tidy(inline(c)) for c in k.walk() if c.tag in ('p', 'cite')] or [tidy(inline(k))]
            out.append({'t': 'quote', 'x': '<br>'.join(p for p in ps if p)}); continue
        if t == 'a' and (k.has('wp-block-button__link') or k.has('elementor-button')):
            x = re.sub(r'\s*[→➜]\s*$', '', k.text()).strip()
            if x: out.append({'t': 'cta', 'x': x, 'href': k.at.get('href') or ''})
            continue
        if t in BLOCK:
            for c in k.walk():                                   # a picture that sits inside a paragraph
                if c.tag == 'img': p = picture(c); p and out.append(p)
            x = tidy(inline(k))
            if not x: continue
            if t[0] == 'h' and t[1:].isdigit(): out.append({'t': 'h2' if t in ('h1', 'h2') else 'h3', 'x': re.sub(r'</?strong>', '', x)})
            else: out.append({'t': 'p', 'x': x})
            continue
        if t == 'table': warn.append('table, rows become paragraphs')
        blocks(k, out, warn)
    flush()

def size(b, path, warn):
    if os.path.exists(path):
        try:
            from PIL import Image
            with Image.open(path) as i: b['w'], b['h'] = i.size
        except ImportError:                                      # no Pillow: macOS knows the size too
            r = subprocess.run(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', path], capture_output=True, text=True).stdout
            m = re.findall(r'pixel(?:Width|Height): (\d+)', r)
            if len(m) == 2: b['w'], b['h'] = map(int, m)
        except Exception as e: print('  ! cannot read', path, e)

    if not b['w'] or not b['h']: warn.append('size unknown, set w and h by hand: ' + path)

def convert(f, a, posts):
    src = open(f, encoding='utf8').read(); t = Tree(); t.feed(src)
    nodes = list(t.root.walk()); warn = []
    body = next((n for n in nodes if (n.at.get('data-widget_type') or '').startswith('theme-post-content')), None) or next((n for n in nodes if n.has('entry-content')), None)
    if not body: sys.exit(f'{f}: no post content found')
    meta = {n.at.get('name') or n.at.get('property'): n.at.get('content') for n in nodes if n.tag == 'meta'}
    url = next((n.at['href'] for n in nodes if n.tag == 'link' and n.at.get('rel') == 'canonical'), '') or meta.get('og:url', '')
    slug = url.rstrip('/').split('/')[-1] or os.path.splitext(os.path.basename(f))[0].replace('blog_', '')
    h1 = next((n.text().strip() for n in nodes if n.tag == 'h1'), '')
    row = posts.get(slug, {})
    title = re.sub(r'\s+', ' ', h1 or row.get('t') or meta.get('og:title', ''))
    out = []; blocks(body, out, warn)
    slides = [p for n in nodes if n.tag == 'img' and n.has('swiper-slide-image') for p in [picture(n)] if p]
    pics = [b for b in out if b['t'] == 'img']
    key = lambda p: re.sub(r'-\d+x\d+(?=\.\w+$)', '', p['u'].split('?')[0])
    seen, gal = set(), []
    for p in slides:
        if p['u'].split('/')[-1] and key(p) not in seen: seen.add(key(p)); gal.append(p)
    lead = (gal or pics or [None])[0]
    used = {key(lead)} if lead else set(); keep = []
    for b in out:                                               # the lead and repeats leave the text
        if b['t'] == 'img':
            if key(b) in used: continue
            used.add(key(b))
        keep.append(b)
    late = [p for p in gal if key(p) not in used]                # slider pictures the text never shows
    if late: warn.append(f'{len(late)} slider picture(s) not in the text, put at the end'); keep += [dict(p) for p in late]
    for b in ([lead] if lead else []) + [b for b in keep if b['t'] == 'img']:
        full = key(b); name = full.split('/')[-1]; path = os.path.join(a.img, name)
        if a.get and not os.path.exists(path):
            os.makedirs(a.img, exist_ok=True); r = subprocess.run(['curl', '-fsSL', '--max-time', '40', '-o', path, full])
            if r.returncode: r = subprocess.run(['curl', '-fsSL', '--max-time', '40', '-o', path, b['u']])
            print('  +' if not r.returncode else '  ! failed', name); time.sleep(1.2)
        size(b, path, warn); b.pop('u'); b['src'] = f'{a.src}/{name}'
        if not os.path.exists(path): warn.append('picture missing: ' + full)
    if not row: warn.append('no date and author: give --list')
    d = {'title': title, 'metaTitle': next((n.text().strip() for n in nodes if n.tag == 'title'), title), 'desc': meta.get('description') or '', 'date': row.get('d') or (meta.get('article:published_time') or '')[:10], 'author': row.get('a') or ''}
    if lead: lead.pop('t', None); d['lead'] = {k: lead[k] for k in ('src', 'w', 'h', 'alt')}
    d['body'] = [{k: b[k] for k in ('t', 'src', 'w', 'h', 'alt')} if b['t'] == 'img' else b for b in keep]
    os.makedirs(a.out, exist_ok=True); o = os.path.join(a.out, slug + '.json')
    top = json.dumps({k: v for k, v in d.items() if k != 'body'}, ensure_ascii=False, indent=1)[:-2]
    open(o, 'w', encoding='utf8').write(top + ',\n "body": [\n  ' + ',\n  '.join(json.dumps(b, ensure_ascii=False) for b in d['body']) + '\n ]\n}\n')
    n = lambda k: sum(b['t'] == k for b in d['body'])
    print(f"{o}: {n('h2')} h2, {n('h3')} h3, {n('p')} p, {n('ul') + n('ol')} lists, {n('img')} pictures + {'1 lead' if lead else 'no lead'}, {n('cta')} cta, {n('pod')} episode")
    for w in warn: print('  !', w)

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('files', nargs='+'); p.add_argument('--list'); p.add_argument('--get', action='store_true')
    p.add_argument('--out', default=os.path.join(root, 'templates/data/blog')); p.add_argument('--img', default=os.path.join(root, 'assets/site/post')); p.add_argument('--src', default='assets/site/post')
    a = p.parse_args(); posts = {x['s']: x for x in json.load(open(a.list, encoding='utf8'))} if a.list else {}
    for f in a.files: convert(f, a, posts)
