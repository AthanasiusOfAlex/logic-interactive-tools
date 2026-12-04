import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	ALL_LANGS,
	LANGS,
	NO_PAGE,
	ROUTE_KEYS,
	internalPath,
	langOf,
	localizedEntries,
	parsePath,
	pathFor,
	paths,
	prefixedLangs
} from './routes';

describe('pathFor and parsePath', () => {
	it('builds public paths', () => {
		expect(pathFor('cuadro/construir', 'es')).toBe('/cuadro/construir');
		expect(pathFor('cuadro/construir', 'en')).toBe('/en/square/build');
		expect(pathFor('', 'es')).toBe('/');
		expect(pathFor('', 'en')).toBe('/en');
	});

	it('round-trips for every route and language', () => {
		let n = 0;
		for (const key of ROUTE_KEYS)
			for (const lang of ALL_LANGS) {
				expect(parsePath(pathFor(key, lang), ALL_LANGS)).toEqual({ lang, key });
				n++;
			}
		expect(n).toBe(39);
	});

	it('tolerates one trailing slash', () => {
		expect(parsePath('/cuadro/', ALL_LANGS)).toEqual({ lang: 'es', key: 'cuadro' });
		expect(parsePath('/en/', ALL_LANGS)).toEqual({ lang: 'en', key: '' });
	});

	it('has no two keys with the same path in a language', () => {
		for (const lang of ALL_LANGS) {
			const seen = ROUTE_KEYS.map((k) => paths[k][lang]);
			expect(new Set(seen).size).toBe(seen.length);
		}
	});

	// The relative links of a prerendered page are computed from its internal
	// (Spanish) path, so a translation with more or fewer segments would break them.
	it('gives every translation as many segments as the Spanish path', () => {
		for (const key of ROUTE_KEYS) {
			for (const lang of ALL_LANGS) {
				expect(paths[key][lang].split('/').length, `${key} in ${lang}`).toBe(key.split('/').length);
			}
		}
	});

	it('knows only the given languages', () => {
		expect(parsePath('/cuadro', ['es'])).toEqual({ lang: 'es', key: 'cuadro' });
		expect(parsePath('/en/square/build', ['es'])).toBeNull();
		expect(parsePath('/en/square/build', ['es', 'en'])).toEqual({
			lang: 'en',
			key: 'cuadro/construir'
		});
		expect(parsePath('/en/cuadro/construir', ALL_LANGS)).toBeNull();
		expect(parsePath('/xx/cuadro', ALL_LANGS)).toBeNull();
	});
});

describe('internalPath', () => {
	it('maps translated paths to the internal ones', () => {
		expect(internalPath('/en/square/build', ALL_LANGS)).toBe('/en/cuadro/construir');
		expect(internalPath('/it/quadrato/costruire', ALL_LANGS)).toBe('/it/cuadro/construir');
		expect(internalPath('/en', ALL_LANGS)).toBe('/en');
	});

	it('sends a path that is no page of its language nowhere', () => {
		for (const p of ['/en/cuadro/construir', '/en/nope', '/it/square/build', '/en/square/build/x'])
			expect(internalPath(p, ALL_LANGS)).toBe(NO_PAGE);
		expect(internalPath('/it/quadrato', ['es', 'en'])).toBeUndefined();
		expect(parsePath(NO_PAGE, ALL_LANGS)).toBeNull();
	});

	it('leaves everything else alone', () => {
		for (const p of ['/cuadro', '/xx/cuadro', '/_app/immutable/x.js', '/english', ''])
			expect(internalPath(p, ALL_LANGS)).toBeUndefined();
	});

	it('does nothing where Spanish is the only language', () => {
		for (const p of ['/', '/cuadro', '/en', '/en/square/build', '/it/quadrato'])
			expect(internalPath(p, ['es'])).toBeUndefined();
		expect(localizedEntries(['es'])).toEqual([]);
		expect(prefixedLangs(['es'])).toEqual([]);
	});

	it('offers the three languages, released on 2026-12-04', () => {
		expect(LANGS).toEqual(['es', 'en', 'it']);
		expect(internalPath('/en/square/build')).toBe('/en/cuadro/construir');
		expect(localizedEntries()).toHaveLength(26);
	});
});

describe('langOf and localizedEntries', () => {
	it('reads the first segment alone', () => {
		expect(langOf('/en/whatever', ALL_LANGS)).toBe('en');
		expect(langOf('/it', ALL_LANGS)).toBe('it');
		expect(langOf('/en/whatever', ['es'])).toBe('es');
		expect(langOf('/cuadro', ALL_LANGS)).toBe('es');
		expect(langOf('/', ['es'])).toBe('es');
	});

	it('lists every path of the prefixed languages', () => {
		const entries = localizedEntries(ALL_LANGS);
		expect(entries).toHaveLength(26);
		expect(entries).toContain('/en');
		expect(entries).toContain('/it/quadrato/costruire');
	});
});

describe('ROUTE_KEYS', () => {
	it('equals the routes on disk', () => {
		const root = join(process.cwd(), 'src/routes/[[lang=lang]]');
		const found: string[] = [];
		const walk = (dir: string, rel: string) => {
			for (const name of readdirSync(dir)) {
				const full = join(dir, name);
				if (statSync(full).isDirectory()) walk(full, rel ? `${rel}/${name}` : name);
				else if (name === '+page.svelte') found.push(rel);
			}
		};
		walk(root, '');
		expect([...found].sort()).toEqual([...ROUTE_KEYS].sort());
	});
});
