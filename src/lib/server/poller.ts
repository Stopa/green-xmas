// poll apca ca every 1.5s and update local shared state

import type {DataSource} from "#lib/server/dataSource/dataSource";
import type {DataStore} from "#lib/server/dataStore/dataStore";

export class Poller {
    dataStore: DataStore;
    dataSource: DataSource;
    symbols: string[];
    constructor(dataSource: DataSource, dataStore: DataStore, symbols: string[]) {
        this.dataSource = dataSource;
        this.dataStore = dataStore;
        this.symbols = symbols;
    }
    start() {}
    pause() {}
    async poll() {
        const oldData = this.dataStore.getAllLiveData();
        const newData = await this.dataSource.getSymbolsLiveData(this.symbols);
        const finalData = {};
        for (const symbol in newData) {
            const newSymbol = newData[symbol];
            const oldSymbol = oldData[symbol];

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
    }
}