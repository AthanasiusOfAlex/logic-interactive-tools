import { defineParams } from '@sveltejs/kit/params';
import { prefixedLangs, type Lang } from './lib/i18n/routes.ts';

export const params = defineParams({
	lang: (param): Lang | undefined => prefixedLangs().find((lang) => lang === param)
});
