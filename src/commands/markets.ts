import { getClient } from "../client";
import * as out from "../output";

export async function pricesCommand() {
  const client = getClient();
  const prices = await client.getPrices();
  const entries = Object.entries(prices).sort((a, b) => a[0].localeCompare(b[0]));

  out.heading("Prices");
  out.table(
    ["Symbol", "Mid Price"],
    entries.map(([sym, px]) => [sym, px]),
  );
  console.log();
}

export async function marketsCommand() {
  const client = getClient();
  const { universe } = await client.getMarkets();

  out.heading(`Markets (${universe.length})`);
  out.table(
    ["Symbol", "Max Leverage", "Size Decimals"],
    universe.map((m) => [m.name, `${m.maxLeverage}x`, String(m.szDecimals)]),
  );
  console.log();
}

export async function bookCommand(args: string[]) {
  const coin = args[0];
  if (!coin) {
    out.error("Usage: matrix book <coin>");
    process.exit(1);
  }

  const client = getClient();
  const book = await client.getOrderbook(coin.toUpperCase());

  const bids = book.levels[0].slice(0, 10);
  const asks = book.levels[1].slice(0, 10);

  out.heading(`${book.coin} Order Book`);
  console.log();

  out.info("  Asks");
  for (const ask of asks.reverse()) {
    console.log(`    \x1b[31m${ask.px.padStart(14)}\x1b[0m  ${ask.sz.padStart(12)}  (${ask.n})`);
  }
  console.log("  ─────────────────────────────────");
  for (const bid of bids) {
    console.log(`    \x1b[32m${bid.px.padStart(14)}\x1b[0m  ${bid.sz.padStart(12)}  (${bid.n})`);
  }
  out.info("  Bids");
  console.log();
}

export async function candlesCommand(args: string[]) {
  const coin = args[0];
  const interval = args[1] || "1h";
  if (!coin) {
    out.error("Usage: matrix candles <coin> [interval]");
    process.exit(1);
  }

  const client = getClient();
  const candles = await client.getCandles(coin.toUpperCase(), { interval });

  const recent = candles.slice(-20);
  out.heading(`${coin.toUpperCase()} Candles (${interval})`);
  out.table(
    ["Time", "Open", "High", "Low", "Close", "Volume"],
    recent.map((c) => [
      new Date(c.t).toISOString().replace("T", " ").slice(0, 16),
      c.o,
      c.h,
      c.l,
      c.c,
      c.v,
    ]),
  );
  console.log();
}
