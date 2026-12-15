import type { SymbolLiveData } from '#lib/server/dataStore/dataStore.ts';

export interface DataSource {
	getSymbolsLiveData(symbols: string[]): Promise<Record<string, SymbolLiveData>>;
	checkMarketStatus(): Promise<{ isLive: boolean; nextChange: Date }>;
	// TODO - offline mode just waits for market to open now. could instead get historical data of symbols and show that or something
}
