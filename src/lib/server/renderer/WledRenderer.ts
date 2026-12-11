import * as dgram from 'node:dgram';
import type { Renderer } from './renderer.ts';
import type { DataStore, SymbolLiveData } from '#lib/server/dataStore/dataStore.ts';
import { Logger } from '#lib/server/logger.ts';

export interface WledRendererSettings {
	wledHost: string;
	ledCount: number;
	debug?: boolean;
}

const GREEN = [0, 255, 0];
const RED = [255, 0, 0];
const ANIMATION_TIME = 2000; // ms

export class WledRenderer extends Logger implements Renderer {
	private readonly dataStore: DataStore;
	private readonly settings: WledRendererSettings;
	private socket?: dgram.Socket;
	private live: boolean = false;
	sequence: number = 0;
	constructor(dataStore: DataStore, settings: WledRendererSettings) {
		super(settings.debug || false);
		this.dataStore = dataStore;
		this.settings = settings;

		const socket = dgram.createSocket('udp4');
		socket.connect(4048, this.settings.wledHost, () => {
			this.log('connect');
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
	public tick: () => void = () => {
		this.log('tick');
		if (!this.live) return;
		// prepare pixels from data from datastore, send to wled host over udp
		const data = this.dataStore.getAllLiveData();
		const dataEntries = Object.entries(data);
		const stripLength = Math.floor(this.settings.ledCount / dataEntries.length);
		const pixelData = new Uint8Array(3 * this.settings.ledCount);
		const now = new Date().getTime();
		dataEntries.forEach(([symbol, symbolData]: [string, SymbolLiveData], index) => {
			// nothing to show for tickers that haven't updated
			if (!symbolData.prevValue) return;
			// nothing to show for tickers that haven't updated _in a while_
			if (now - symbolData.changedAt.getTime() > ANIMATION_TIME) return;

			this.log(`${symbol} go ${symbolData.prevValue < symbolData.currValue ? 'UP' : 'DOWN'}`);
			const startIndex = index * stripLength * 3;
			const color = symbolData.prevValue < symbolData.currValue ? GREEN : RED;
			pixelData.set(Array(stripLength).fill(color).flat(), startIndex);
			// TODO: find color brightness based on time since update, scale value accordingly
		});
		const header = Buffer.alloc(10);
		// hardcoding a bunch of larger frame handling stuff because i only bought 100 LEDs
		header[0] = 0x41; // show immediately
		header[1] = this.sequence = (this.sequence % 15) + 1;
		header[2] = 0x0b; // rgb, 8 bits per channel
		header[3] = 0x01; // default output
		header.writeUInt32BE(0, 4); // offset in bytes?
		header.writeUInt16BE(pixelData.length, 8);
		if (this.socket) {
			this.socket.send(Buffer.concat([header, pixelData]));
		}
		setTimeout(this.tick, 1000 / 30); // 30 fps
	};
}
