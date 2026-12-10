export interface SymbolLiveData {
	prevValue?: number;
	currValue: number;
	changedAt: Date;
}

export class DataStore {
	// @ts-expect-error: shut up eslint
	getConfigurationValue(key: string): any;
	// @ts-expect-error: shut up eslint
	setConfigurationValue(key: string, value: any): void;
	getAllLiveData(): Record<string, SymbolLiveData>;
	setAllLiveData(value: Record<string, SymbolLiveData>): void;
}
