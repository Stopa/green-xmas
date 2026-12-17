import { query } from '$app/server';
import { dataStore } from '#lib/server/dataStore/InMemoryDataStore.ts';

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
		yield Object.entries(dataStore.getAllLiveData()).sort(([symbolA], [symbolB]) =>
			symbolB.localeCompare(symbolA)
		); // get current state
		await change; // wait for next update
	}
});
