export interface SymbolLiveData {
    prevValue?: number;
    currValue: number;
    changedAt: Date;
}

export class DataStore {
    getConfigurationValue(key: string): any;
    setConfigurationValue(key: string, value:any): void;
    getAllLiveData(): Record<string, SymbolLiveData>;
    setAllLiveData(value: Record<string, SymbolLiveData>): void;
}