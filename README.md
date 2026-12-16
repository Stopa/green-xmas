> I'm dreaming of a green Christmas...

- Bing Crosby if he was a stock trader maybe

# Green Xmas

Christmas is a time to unplug and spend some quality time with your friends and family by the Christmas tree. Unfortunately this makes it easy to lose sight of what's truly important — capital gains.

This project watches stock prices and updates the lights on your Christmas tree live, so you don't lose out on anything.

## Features

- Polls Alpaca API for latest trades of your selected stock symbols every 1.5 seconds
- Visualizes change in price
- Automatically detects market hours, WLED controller falls back to previous preset when market isn't active

### WLED control

The app talks to a WLED controller on your network to update the Christmas lights live in response to market fluctuations. When the price of a symbol goes down, a strip of LEDs animates red. When it goes up, the same strip animates green.



https://github.com/user-attachments/assets/0ade7795-e225-4047-a08e-54d28f80b946



### Web interface

There is also a web app that shows the latest price and flashes the symbol red or green when the price changes.

![Screenshot of the web interface, displaying an ASCII art of a Christmas tree on a dark background with a list of symbols and their latest prices on the right](/assets/screenshot.png)

## Setup

### Prerequisites

- a WLED controller that you can reach via network
- an addressable LED strip connected to it
- Node 26
- [Alpaca account](https://alpaca.markets/) (or feel free to make your own [data source](./src/lib/server/dataSource/dataSource.ts), I just used Alpaca because it's free)

### Setup steps

1. Install dependencies: `npm install`
2. Create `.env` from [.env.example](.env.example) - supply your Alpaca credentials, WLED controller's IP address, and the list of symbols you want to track

> The symbols will be sorted alphabetically. The LED count is divided by the number of symbols to give each symbol an equal strip. Leftover LEDs are kept dark at the start of the strip. Errors like having more symbols than LEDs are not handled. LED count defaults to 100, you can change it in the [server hook code](/src/hooks.server.ts:43). Supports up to 480 LEDs, over that and you'll need to break the the DDP packet into chunks (see [renderer code](/src/lib/server/renderer/WledRenderer.ts:110)). With Alpaca data source, only stocks listed on [IEX](https://www.iex.io/) are supported.

3. Run in dev mode: `npm run dev` or run it in a Docker container: `docker compose up -d --build`

## Humanslop certified

This project is genuine home-grown humanslop code, meticulously typed out one keystroke at a time.

Happy holidays!
