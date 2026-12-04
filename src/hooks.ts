import type { Reroute } from '@sveltejs/kit';

// Spike: a translated path is mapped to the internal (Spanish) route.
const table: Record<string, string> = {
	'/en/square': '/en/cuadro',
	'/en/square/build': '/en/cuadro/construir',
	'/it/quadrato/costruire': '/it/cuadro/construir'
};

export const reroute: Reroute = ({ url }) => table[url.pathname];
