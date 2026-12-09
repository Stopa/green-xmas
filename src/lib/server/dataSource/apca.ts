import type {DataSource} from "./dataSource";
import type {SymbolLiveData} from "#lib/server/dataStore/dataStore";

interface ApcaSymbolData {
    p: string; // price
    t: string; // time
}

export class Apca implements DataSource {
    private apca_key: string;
    private apca_secret: string;

    constructor(apca_key: string, apca_secret:string) {
        this.apca_key = apca_key;
        this.apca_secret = apca_secret;
    }

    async getSymbolsLiveData(symbols: string[]): Promise<Record<string, SymbolLiveData>> {
        // no error handling, we crash like men
        const response = await fetch(
            `https://data.alpaca.markets/v2/stocks/trades/latest?symbols=${symbols.join(',')}&feed=iex`,
            {
                headers: {
                    'APCA-API-KEY-ID': this.apca_key,
                    'APCA-API-SECRET-KEY': this.apca_secret
                }
            }
        );

        const {trades}:{trades:Record<string,ApcaSymbolData>} = await response.json();
        const result: Record<string, SymbolLiveData> = {};
        for (const symbol in trades) {
            const symbolData = trades[symbol];
            result[symbol] = {
                currValue: symbolData.p,
                changedAt: new Date(symbolData.t)
            };
        }

        return result;
    }
}