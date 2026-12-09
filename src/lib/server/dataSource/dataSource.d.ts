import type {SymbolLiveData} from "#lib/server/dataStore/dataStore";

export class DataSource {
    async getSymbolsLiveData(symbols: string[]): Record<string, SymbolLiveData>;
    // TODO - for "offline mode" when markets are asleep
    // async getSymbolHistoricalData(symbol: string): any
}