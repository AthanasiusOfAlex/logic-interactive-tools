import { defineParams } from '@sveltejs/kit/params';

export const params = defineParams({
	lang: (param) => (param === 'en' || param === 'it' ? param : undefined)
});
