import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	ALPACA_KEY: {},
	ALPACA_SECRET: {},
	SYMBOLS: {
		public: true
	},
	WLED_HOST: {}
});
