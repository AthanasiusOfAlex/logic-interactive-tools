"""Compare the prerendered HTML of two builds, tag by tag.

Normalised: the names of the hashed assets (and with them the node numbers),
the CSS scope classes, the id and version of the build, blank lines, and the
list of modulepreload links (compared apart, as a count).
The gate of a refactor that must leave the Spanish pages as they are
(Phase 4, M2). The reference is a build of `main` in a scratch worktree:

    git worktree add --detach <dir> main
    ln -s "$PWD/node_modules" <dir>/node_modules
    (cd <dir> && npm run build) && cp -R <dir>/build <ref>
    git worktree remove --force <dir>
    npm run build && python3 scripts/compare-builds.py <ref> build

With --ignore-markers the comments by which Svelte finds its blocks when it
hydrates (`<!--[-->`, `<!--[-1-->`, `<!--]-->`, `<!---->`) are left out too: a
block that renders nothing, like the language switcher while there is one
language, leaves only those behind (and, between two tags, the white space
beside them), and a student cannot see them.

usage: compare-builds.py [--ignore-markers] <dir-a> <dir-b>
"""
import pathlib, re, sys, difflib

args = [x for x in sys.argv[1:] if x != '--ignore-markers']
IGNORE_MARKERS = len(args) != len(sys.argv[1:])

def norm(html):
    if IGNORE_MARKERS:
        html = re.sub(r'(?<=>)\s*(?:<!--(?:\[!?-?\d*|\])?-->\s*)+(?=<)', '', html)  # between two tags, with the white space beside them
        html = re.sub(r'<!--(?:\[!?-?\d*|\])?-->', '', html)
    html = re.sub(r'_app/immutable/(entry|chunks|nodes|assets)/[^"\'\s)]+', r'_app/immutable/\1/X', html)
    html = re.sub(r'svelte-[a-z0-9]+', 'svelte-X', html)
    html = re.sub(r'__sveltekit_\w+', '__sveltekit_X', html)
    html = re.sub(r'version: "\d+"', 'version: "X"', html)
    html = re.sub(r'<!--[a-z0-9]{5,8}-->', '<!--H-->', html)  # the hash of a <svelte:head>, made from the path of its file
    html = html.replace('>', '>\n')
    lines = [l for l in html.split('\n') if l.strip()]
    preloads = [l for l in lines if 'rel="modulepreload"' in l]
    rest = [l for l in lines if 'rel="modulepreload"' not in l]
    return rest, len(preloads)

a, b = map(pathlib.Path, args[:2])
fa = sorted(p.relative_to(a) for p in a.rglob('*.html'))
fb = sorted(p.relative_to(b) for p in b.rglob('*.html'))
print(f'{len(fa)} pages in {a.name}, {len(fb)} in {b.name}')
if fa != fb:
    print('DIFFERENT SET OF PAGES:', set(fa) ^ set(fb))
bad = 0
same = []
for f in fa:
    if f not in fb: continue
    ra, pa = norm((a / f).read_text())
    rb, pb = norm((b / f).read_text())
    if ra != rb:
        bad += 1
        print(f'DIFF {f}')
        for l in list(difflib.unified_diff(ra, rb, lineterm='', n=1))[:30]:
            print('   ', l[:300])
    else:
        same.append(f'{f} ({len(ra)} lines; preloads {pa}->{pb})')
print('same:', '; '.join(same))
print('RESULT:', 'all pages equal' if bad == 0 and fa == fb else f'{bad} pages differ')
sys.exit(1 if bad or fa != fb else 0)
