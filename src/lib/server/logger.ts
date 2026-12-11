export class Logger {
	private readonly debug: boolean;
	constructor(debug: boolean) {
		this.debug = debug;
	}
	log(msg: string) {
		if (this.debug) {
			console.log(`[${this.constructor.name}] -- ${msg}`);
		}
	}
}
