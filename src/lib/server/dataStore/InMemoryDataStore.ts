import type { DataStore, SymbolLiveData } from './dataStore.ts';
import { Logger } from '#lib/server/logger.ts';

export interface DataShape {
	configuration: object; // TODO: stuff like if it's off-hours now and which mode is selected in the potential UI
	liveData: Record<string, SymbolLiveData>;
}

export class InMemoryDataStore extends Logger implements DataStore {
	private data: DataShape;
	#listeners = new Set<() => void>();
	constructor(debug: boolean = false) {
		super(debug);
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
		this.log('getAllLiveData');
		return this.data.liveData;
	}
	setAllLiveData(value: Record<string, SymbolLiveData>): void {
		this.log('setAllLiveData');
		this.data.liveData = value;
		for (const listener of this.#listeners) {
			listener();
		}
	}
	onChange(listener: () => void) {
		this.#listeners.add(listener);
		return () => void this.#listeners.delete(listener);
	}
}

// export instance to access from remote function as well as hook
export const dataStore = new InMemoryDataStore(false);
