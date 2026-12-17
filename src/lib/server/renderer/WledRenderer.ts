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
export const ANIMATION_TIME = 1000; // ms
const ANIMATION_BREAKPOINT = 0.4;

function fractionBetween(target: number, floor: number, ceil: number): number {
	return (target - floor) / (ceil - floor);
}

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
		if (!this.live) {
			this.live = true;
			this.tick();
		}
	}
	pause() {
		this.live = false;
	}
	public tick: () => void = () => {
		this.log('tick');
		if (!this.live) return;
		// prepare pixels from data from datastore, send to wled host over udp
		const data = this.dataStore.getAllLiveData();
		const dataEntries = Object.entries(data).sort((a, b) => a[0].localeCompare(b[0]));
		const stripLength = Math.floor(this.settings.ledCount / dataEntries.length);
		const stripOffset = (this.settings.ledCount - stripLength * dataEntries.length) * 3;
		const pixelStep = 1 / stripLength;
		const pixelData = new Uint8Array(3 * this.settings.ledCount);
		const now = new Date().getTime() - ANIMATION_TIME;
		dataEntries.forEach(([symbol, symbolData]: [string, SymbolLiveData], index) => {
			const symbolChangeTime = symbolData.changedAt.getTime();
			// nothing to show for tickers that haven't updated
			if (!symbolData.prevValue) return;
			// nothing to show for tickers that haven't updated _in a while_
			if (now - symbolChangeTime > ANIMATION_TIME) return;
			// nothing to show for tickers that haven't updated _yet_ ; )
			if (now < symbolChangeTime) return;

			const symbolGoUp = symbolData.prevValue < symbolData.currValue;

			this.log(`${symbol} go ${symbolGoUp ? 'UP' : 'DOWN'}`);

			const startIndex = index * stripLength * 3 + stripOffset;
			const color = symbolGoUp ? GREEN : RED;
			const animationProgress = fractionBetween(
				now,
				symbolChangeTime,
				symbolChangeTime + ANIMATION_TIME
			);
			this.log(`animationProgress: ${animationProgress}`);
			const stripPixelData = Array(stripLength)
				.fill(color)
				.map((pixelColor: number[], pixelIndex) => {
					let blendProgress: number;
					let stripProgress = fractionBetween(pixelIndex, 0, stripLength);
					if (animationProgress > ANIMATION_BREAKPOINT) {
						// fade all out
						const fadeProgress = fractionBetween(animationProgress, ANIMATION_BREAKPOINT, 1);
						blendProgress = 1 - fadeProgress;
					} else {
						// gradually fade strip in
						const fadeProgress = fractionBetween(animationProgress, 0, ANIMATION_BREAKPOINT);
						if (!symbolGoUp) {
							// fade reds in reverse
							stripProgress = 1 - stripProgress - pixelStep;
						}

						const floor = stripProgress;
						const ceil = stripProgress + pixelStep;
						if (fadeProgress < floor) blendProgress = 0;
						else if (fadeProgress > ceil) blendProgress = 1;
						else blendProgress = fractionBetween(fadeProgress, floor, ceil);
					}
					this.log(`stripProgress: ${stripProgress}`);
					this.log(`blendProgress: ${blendProgress}`);
					return pixelColor.map((channel) => channel * blendProgress);
				})
				.flat();
			pixelData.set(stripPixelData, startIndex);
		});
		const header = Buffer.alloc(10);
		// hardcoding a bunch of larger frame handling stuff because i only bought 100 LEDs
		header[0] = 0x41; // show immediately
		header[1] = this.sequence = (this.sequence % 15) + 1; // let wled controller drop out of sequence packets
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
