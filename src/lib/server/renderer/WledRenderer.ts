import * as dgram from "node:dgram";
import type {Renderer} from "./renderer";
import type {DataStore, SymbolLiveData} from "#lib/server/dataStore/dataStore";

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
    private socket?: dgram.Socket;
    private live: boolean = false;
    sequence: number = 0;
    constructor(dataStore: DataStore, settings: WledRendererSettings) {
        this.dataStore = dataStore;
        this.settings = settings;

        const socket = dgram.createSocket('udp4');
        socket.connect(4048, this.settings.wledHost, () => {
            this.socket = socket;
        });
    }
    start() {
        this.live = true;
        this.tick();
    }
    stop() {
        this.live = false;
    }
    tick() {
        if (!this.live) return;
        // prepare pixels from data from datastore, send to wled host over udp
        const data = this.dataStore.getAllLiveData();
        const dataEntries = Object.entries(data);
        const stripLength = Math.floor(this.settings.ledCount / dataEntries.length);
        const pixelData = new Uint8Array(100*this.settings.ledCount);
        const now = new Date().getTime();
        dataEntries.forEach(([symbol, symbolData]: [string, SymbolLiveData], index) => {
            // nothing to show for tickers that haven't updated
            if (!symbolData.prevValue) return;
            // nothing to show for tickers that haven't updated _in a while_
            if (now - symbolData.changedAt > ANIMATION_TIME) return;

            const startIndex = index * stripLength*3;
            const color = symbolData.prevValue < symbolData.currValue ? GREEN : RED;
            pixelData.set(Array(stripLength*3).fill(color).flat(), startIndex)
            // TODO: find color brightness based on time since update, scale value accordingly
        });
        const header = Buffer.alloc(10);
        // hardcoding a bunch of larger frame handling stuff because i only bought 100 LEDs
        header[0] = 0x41; // show immediately
        header[1] = this.sequence = (this.sequence % 15) + 1;
        header[2] = 0x0b; // rgb, 8 bits per channel
        header[3] = 0x01; // default output
        header.writeUInt32BE(0,4); // offset in bytes?
        header.writeUInt16BE(pixelData.length, 8);
        if (this.socket) {
            this.socket.send(Buffer.concat([header, pixelData]));
        }
        setTimeout(this.tick, 1000 / 30); // 30 fps
    }
}