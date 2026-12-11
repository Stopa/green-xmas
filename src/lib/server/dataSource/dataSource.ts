import type { SymbolLiveData } from '#lib/server/dataStore/dataStore.ts';

export interface DataSource {
	getSymbolsLiveData(symbols: string[]): Promise<Record<string, SymbolLiveData>>;
	// TODO - for "offline mode" when markets are asleep
	// async getSymbolHistoricalData(symbol: string): any
}
