import type { ServerInit } from '@sveltejs/kit/hooks';
import { InMemoryDataStore } from '#lib/server/dataStore/InMemoryDataStore.ts';
import { Apca } from '#lib/server/dataSource/apca.ts';
import { ALPACA_KEY, ALPACA_SECRET, WLED_HOST } from '$app/env/private';
import { SYMBOLS } from '$app/env/public';
import { Poller } from '#lib/server/poller.ts';
import { WledRenderer } from '#lib/server/renderer/WledRenderer.ts';

const debug = false;

export const init: ServerInit = () => {
	// TODO: for offline mode: get exchange calendar info
	const dataStore = new InMemoryDataStore(false);
	const dataSource = new Apca(ALPACA_KEY, ALPACA_SECRET, debug);
	const poller = new Poller({
		dataSource,
		dataStore,
		debug,
		simulateMarket: false,
		symbols: SYMBOLS.split(',')
	});
	const renderer = new WledRenderer(dataStore, { wledHost: WLED_HOST, ledCount: 100, debug });

	poller.start();
	renderer.start();
};
