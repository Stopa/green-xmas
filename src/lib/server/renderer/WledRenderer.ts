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
const ANIMATION_TIME = 1000; // ms
const ANIMATION_BREAKPOINT = 0.5;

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
		this.live = true;
		this.tick();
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
		const pixelStep = 1 / stripLength;
		const pixelData = new Uint8Array(3 * this.settings.ledCount);
		const now = new Date().getTime(); // TODO: what if I take now as minus the animation time or as the time when we started the previous poll? then like i'm always rendering the past a bit but the animations should be smoother as in there should be less of a start where half of it is already filled. and/or should request historic, not latest, and if there's an "after" or whatever can set it to the latest when we had data and that should fill us in continuously? but then from that window we should still take the latest i guess. ALTERNATIVELY save frame in instance and at each tick smooth each pixel to what it's supposed to be instead of snapping it to a specific value?
		dataEntries.forEach(([symbol, symbolData]: [string, SymbolLiveData], index) => {
			// nothing to show for tickers that haven't updated
			if (!symbolData.prevValue) return;
			// nothing to show for tickers that haven't updated _in a while_
			if (now - symbolData.changedAt.getTime() > ANIMATION_TIME) return;

			const symbolGoUp = symbolData.prevValue < symbolData.currValue;

			this.log(`${symbol} go ${symbolGoUp ? 'UP' : 'DOWN'}`);

			const startIndex = index * stripLength * 3; // TODO: wait is the first one always immediately at 100% instead of fading in?
			const color = symbolGoUp ? GREEN : RED;
			const animationProgress = fractionBetween(
				now,
				symbolData.changedAt.getTime(),
				symbolData.changedAt.getTime() + ANIMATION_TIME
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
							stripProgress = 1 - stripProgress;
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
