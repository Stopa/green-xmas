import type { ServerInit } from '@sveltejs/kit/hooks';
import { dataStore } from '#lib/server/dataStore/InMemoryDataStore.ts';
import { Apca } from '#lib/server/dataSource/apca.ts';
import { ALPACA_KEY, ALPACA_SECRET, WLED_HOST } from '$app/env/private';
import { SYMBOLS } from '$app/env/public';
import { Poller } from '#lib/server/poller.ts';
import { WledRenderer } from '#lib/server/renderer/WledRenderer.ts';
import type { DataSource } from '#lib/server/dataSource/dataSource.ts';

const debug = false;

async function checkMarketStatus(
	dataSource: DataSource,
	services: Array<{ start(): void; pause(): void }>
) {
	const marketStatus = await dataSource.checkMarketStatus();

	if (marketStatus.isLive) {
		console.log('Market is live, starting services');
		services.map((s) => s.start());
	} else {
		console.log('Market is sleep, stopping services');
		services.map((s) => s.pause());
	}

	const nextCheckInMs = marketStatus.nextChange.getTime() - new Date().getTime();

	console.log(
		`Setting next check to ${marketStatus.nextChange.toLocaleTimeString()} (${nextCheckInMs} ms from now)`
	);
	setTimeout(() => void checkMarketStatus(dataSource, services), nextCheckInMs);
}

export const init: ServerInit = () => {
	const dataSource = new Apca(ALPACA_KEY, ALPACA_SECRET, debug);
	const poller = new Poller({
		dataSource,
		dataStore,
		debug,
		simulateMarket: false,
		symbols: SYMBOLS.split(',')
	});
	const renderer = new WledRenderer(dataStore, { wledHost: WLED_HOST, ledCount: 100, debug });

	void checkMarketStatus(dataSource, [poller, renderer]);

	process.on('sveltekit:shutdown', () => process.exit(0));
};
