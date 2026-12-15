import { query } from '$app/server';
import { dataStore } from '#lib/server/dataStore/InMemoryDataStore.ts';
import { ANIMATION_TIME } from '#lib/server/renderer/WledRenderer.ts';

function nextChange() {
	return new Promise<void>((resolve) => {
		const off = dataStore.onChange(() => {
			off();
			resolve();
		});
	});
}

export const getSymbols = query.live(async function* () {
	while (true) {
		const change = nextChange(); // subscribe to next update
		const now = new Date().getTime() - ANIMATION_TIME;
		yield Object.entries(dataStore.getAllLiveData())
			.sort(([symbolA], [symbolB]) => symbolB.localeCompare(symbolA))
			.map(([symbol, symbolData]) => {
				const symbolChangeTime = symbolData.changedAt.getTime();
				return [
					symbol,
					{
						...symbolData,
						color: now > symbolChangeTime && now - symbolChangeTime < ANIMATION_TIME
					}
				] as const;
			}); // get current state
		await change; // wait for next update
	}
});
