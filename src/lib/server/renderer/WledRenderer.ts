import * as dgram from "node:dgram";
import type {Renderer} from "./renderer";
import type {DataStore} from "#lib/server/dataStore/dataStore";

export interface WledRendererSettings {
    wledHost: string;
    ledCount: number;
}

const GREEN = [0,255,0];
const RED = [255,0,0];
const ANIMATION_TIME = 2000; // ms

export class WledRenderer implements Renderer {
    private dataStore: DataStore;
    private settings: WledRendererSettings;
    private socket: dgram.Socket;
    constructor(dataStore: DataStore, settings: WledRendererSettings) {
        this.dataStore = dataStore;
        this.settings = settings;

        const socket = dgram.createSocket('udp4');
        socket.connect(4048, this.settings.wledHost);
        this.socket = socket;

        return this;
    }
    tick() {
        // prepare pixels from data from datastore, send to wled host over udp
        const data = this.dataStore.getAllLiveData();
        const header = Buffer.alloc(10);
        const pixelData = new Uint8Array(100*this.settings.ledCount);
        const now = new Date().getTime();
        for (const symbol in data) {
            const symbolData = data[symbol];

            // nothing to show for tickers that haven't updated
            if (!symbolData.prevValue) continue;
            if (now - symbolData.changedAt > ANIMATION_TIME) continue;

            // TODO: find led indices based on led count and symbol count i.e. 10 symbols - each gets 10 leds
            const color = symbolData.prevValue < symbolData.currValue ? GREEN : RED;
            // TODO: find color brightness based on time since update, scale value accordingly
        }
        // TODO: prepare header
        this.socket.send(Buffer.concat([header, pixelData]));
    }
    start() {}
}