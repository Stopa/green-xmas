import type { DataSource } from './dataSource.ts';
import type { SymbolLiveData } from '#lib/server/dataStore/dataStore.ts';
import { Logger } from '#lib/server/logger.ts';

interface ApcaSymbolData {
	p: number; // price
	t: string; // time
}

export class Apca extends Logger implements DataSource {
	private readonly apca_key: string;
	private readonly apca_secret: string;
	constructor(apca_key: string, apca_secret: string, debug: boolean = false) {
		super(debug);
		this.apca_key = apca_key;
		this.apca_secret = apca_secret;
	}

	private fetch(url: string): Promise<Response> {
		return fetch(url, {
			headers: {
				'APCA-API-KEY-ID': this.apca_key,
				'APCA-API-SECRET-KEY': this.apca_secret
			}
		});
	}

	async checkMarketStatus(): Promise<{ isLive: boolean; nextChange: Date }> {
		const response = await this.fetch(`https://paper-api.alpaca.markets/v3/clock?markets=IEX`);
		const { clocks } = (await response.json()) as {
			clocks: Array<{
				phase: 'closed' | 'overnight' | 'pre' | 'core' | 'lunch' | 'post';
				phase_until: string;
			}>;
		};
		return {
			isLive: ['pre', 'core', 'post'].includes(clocks[0].phase),
			nextChange: new Date(clocks[0].phase_until)
		};
	}

	async getSymbolsLiveData(symbols: string[]): Promise<Record<string, SymbolLiveData>> {
		this.log('getSymbolsLiveData');
		// no error handling, we crash like men
		const response = await this.fetch(
			`https://data.alpaca.markets/v2/stocks/trades/latest?symbols=${symbols.join(',')}&feed=iex`
		);

		const { trades } = (await response.json()) as { trades: Record<string, ApcaSymbolData> };
		const tradesSorted = Object.entries(trades).sort((a, b) => a[0].localeCompare(b[0]));
		const result: Record<string, SymbolLiveData> = {};
		for (const [symbol, symbolData] of tradesSorted) {
			result[symbol] = {
				currValue: symbolData.p,
				changedAt: new Date(symbolData.t)
			};
		}

		this.log('getSymbolsLiveData: response gotten');
		return result;
	}
}
