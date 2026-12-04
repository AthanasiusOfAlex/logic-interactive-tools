import type { Reroute } from '@sveltejs/kit/hooks';
import { internalPath } from './lib/i18n/routes.ts';

// A translated public path is served by the page at its internal (Spanish) path.
export const reroute: Reroute = ({ url }) => internalPath(url.pathname);
