import type {DataStore, SymbolLiveData} from "./dataStore";

export interface DataShape {
    configuration: {},
    liveData: Record<string, SymbolLiveData>
}

export class InMemoryDataStore implements DataStore {
    private data: DataShape;
    constructor() {
        this.data = {
            configuration: {},
            liveData: {}
        };
    }
    getConfigurationValue(key: keyof DataShape['configuration']): any {
        return this.data.configuration[key];
    }
    setConfigurationValue<T extends keyof DataShape['configuration']>(key: T, value:  DataShape[T]): void {
        this.data.configuration[key] = value;
    }
    getAllLiveData(): Record<string, SymbolLiveData> {
        return this.data.liveData;
    }
    setAllLiveData(value:Record<string, SymbolLiveData>): void {
        this.data.liveData = value;
    }
}