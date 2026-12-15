// poll apca ca every 1.5s and update local shared state

import type { DataSource } from '#lib/server/dataSource/dataSource.ts';
import type { DataStore, SymbolLiveData } from '#lib/server/dataStore/dataStore.ts';
import { Logger } from '#lib/server/logger.ts';
import { ANIMATION_TIME } from '#lib/server/renderer/WledRenderer.ts';

interface PollerProps {
	dataSource: DataSource;
	dataStore: DataStore;
	symbols: string[];
	simulateMarket?: boolean;
	debug?: boolean;
}

export class Poller extends Logger {
	private dataStore: DataStore;
	private dataSource: DataSource;
	private readonly symbols: string[];
	private readonly simulateMarket: boolean; // for off-hours end-to-end testing, wiggle data around
	private live: boolean = false;
	constructor({
		dataSource,
		dataStore,
		symbols,
		simulateMarket = false,
		debug = false
	}: PollerProps) {
		super(debug);
		this.dataSource = dataSource;
		this.dataStore = dataStore;
		this.symbols = symbols;
		this.simulateMarket = simulateMarket;
	}
	start() {
		this.log('start');
		if (!this.live) {
			this.live = true;
			void this.poll();
		}
	}
	pause() {
		this.log('pause');
		this.live = false;
	}
	public poll: () => Promise<void> = async () => {
		this.log('poll');
		if (!this.live) {
			return;
		}
		const oldData = this.dataStore.getAllLiveData();
		const newData = await this.dataSource.getSymbolsLiveData(this.symbols);
		const finalData: Record<string, SymbolLiveData> = {};
		for (const symbol in newData) {
			const newSymbol = newData[symbol];
			const oldSymbol = oldData[symbol];

			if (this.simulateMarket && oldSymbol) {
				// lucky symbol to have a simulated change!
				if (Math.random() > 0.7) {
					this.log(`wiggling ${symbol}`);
					const aiMentionedInEarningsCall = Math.random() > 0.5;

					finalData[symbol] = {
						...oldSymbol,
						changedAt: new Date(),
						currValue: oldSymbol.currValue + (aiMentionedInEarningsCall ? 1 : -1),
						prevValue: oldSymbol.currValue
					};
				} else {
					finalData[symbol] = oldSymbol;
					Object.assign(oldSymbol, newSymbol);
				}
				continue;
			}

			if (newSymbol.changedAt > oldSymbol?.changedAt) {
				this.log(`${symbol} CHANGED`);
				const now = new Date().getTime() - ANIMATION_TIME;
				finalData[symbol] = {
					...newSymbol,
					prevValue: oldSymbol.currValue,
					changedAt: new Date(Math.max(newSymbol.changedAt.getTime(), now)) // manipulate market data to make prettier animations : )
				};
			} else {
				finalData[symbol] = newSymbol;
			}
		}
		this.dataStore.setAllLiveData(finalData);
		setTimeout(() => void this.poll(), 1500);
	};
}
