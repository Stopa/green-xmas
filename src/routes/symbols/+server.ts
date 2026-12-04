import { ALPACA_KEY, ALPACA_SECRET } from '$app/env/private';
import { SYMBOLS } from '$app/env/public';

export async function GET() {
	const { body } = await fetch(
		`https://data.alpaca.markets/v2/stocks/trades/latest?symbols=${SYMBOLS}&feed=iex`,
		{
			headers: {
				'APCA-API-KEY-ID': ALPACA_KEY,
				'APCA-API-SECRET-KEY': ALPACA_SECRET
			}
		}
	);

	return new Response(body);
	/*
    trades: {
        SYMBOL: {
            t: time,
            p: price,
        }
    }
     */
}
