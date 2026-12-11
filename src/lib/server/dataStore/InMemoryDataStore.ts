import type { DataStore, SymbolLiveData } from './dataStore.ts';

export interface DataShape {
	configuration: object; // stuff like if it's off-hours now and which mode is selected in the potential UI
	liveData: Record<string, SymbolLiveData>;
}

export class InMemoryDataStore implements DataStore {
	private data: DataShape;
	constructor() {
		this.data = {
			configuration: {},
			liveData: {}
		};
	}
	getConfigurationValue<T extends keyof DataShape['configuration']>(key: T): DataShape[T] {
		return this.data.configuration[key];
	}
	setConfigurationValue<T extends keyof DataShape['configuration']>(
		key: T,
		value: DataShape[T]
	): void {
		this.data.configuration[key] = value;
	}
	getAllLiveData(): Record<string, SymbolLiveData> {
		return this.data.liveData;
	}
	setAllLiveData(value: Record<string, SymbolLiveData>): void {
		this.data.liveData = value;
	}
}
