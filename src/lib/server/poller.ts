// poll apca ca every 1.5s and update local shared state

import type {DataSource} from "#lib/server/dataSource/dataSource";
import type {DataStore} from "#lib/server/dataStore/dataStore";

export class Poller {
    private dataStore: DataStore;
    private dataSource: DataSource;
    private symbols: string[];
    private simulateMarket:boolean; // for off-hours end-to-end testing, wiggle data around
    private live:boolean=false;
    constructor(dataSource: DataSource, dataStore: DataStore, symbols: string[], simulateMarket:boolean=false) {
        this.dataSource = dataSource;
        this.dataStore = dataStore;
        this.symbols = symbols;
        this.simulateMarket = simulateMarket;
    }
    start() {
        this.live = true;
        this.poll();
    }
    pause() {
        this.live = false;
    }
    async poll() {
        if(!this.live) { return;}
        const oldData = this.dataStore.getAllLiveData();
        const newData = await this.dataSource.getSymbolsLiveData(this.symbols);
        const finalData = {};
        for (const symbol in newData) {
            const newSymbol = newData[symbol];
            const oldSymbol = oldData[symbol];

            if (this.simulateMarket && Math.random() > 0.7) {
                newSymbol.changedAt = new Date();

                const aiMentionedInEarningsCall = Math.random() > 0.5;
                newSymbol.currValue =+ aiMentionedInEarningsCall ? 1 : -1;
            }

            if (newSymbol.changedAt > oldSymbol.changedAt) {
                finalData[symbol] = {
                    ...newSymbol,
                    prevValue: oldSymbol.currPrice
                };
            } else {
                finalData[symbol] = newSymbol;
            }
        }
        this.dataStore.setAllLiveData(finalData);
        setTimeout(this.poll, 1500);
    }
}