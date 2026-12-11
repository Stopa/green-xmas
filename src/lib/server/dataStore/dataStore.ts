export interface SymbolLiveData {
	prevValue?: number;
	currValue: number;
	changedAt: Date;
}

export interface DataStore {
	// eslint-disable-next-line
	getConfigurationValue(key: string): any;
	// eslint-disable-next-line
	setConfigurationValue(key: string, value: any): void;
	getAllLiveData(): Record<string, SymbolLiveData>;
	setAllLiveData(value: Record<string, SymbolLiveData>): void;
}
