import type {DataStore} from "#lib/server/dataStore/dataStore";

export class Renderer {
    constructor(dataStore: DataStore, settings: Record): Renderer;
    tick(): void;
    start(): void;
}