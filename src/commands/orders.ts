import { getClient, getAddress } from "../client";
import * as out from "../output";
import { parseFlags } from "../args";

export async function orderCommand(args: string[]) {
  const side = args[0]; // buy or sell
  const coin = args[1];
  const size = args[2];

  if (!side || !coin || !size) {
    out.error("Usage: matrix order <buy|sell> <coin> <size> [--price <price>] [--type <gtc|ioc>] [--reduce-only] [--address <addr>]");
    process.exit(1);
  }

  const flags = parseFlags(args.slice(3));
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const isBuy = side.toLowerCase() === "buy";
  const price = flags["price"] ? parseFloat(flags["price"]) : undefined;
  const orderType = flags["type"] || "gtc";
  const reduceOnly = "reduce-only" in flags;

  if (price === undefined) {
    // Market order — use a far price to sweep
    const prices = await client.getPrices();
    const midStr = prices[coin.toUpperCase()];
    if (!midStr) {
      out.error(`Unknown symbol: ${coin.toUpperCase()}`);
      process.exit(1);
    }
    const mid = parseFloat(midStr);
    // Use 5% slippage for market-like behavior
    const marketPrice = isBuy
      ? Math.round(mid * 1.05 * 100) / 100
      : Math.round(mid * 0.95 * 100) / 100;

    out.warn(`No --price specified, using IOC at ${marketPrice} (5% slippage from mid ${midStr})`);

    const result = await client.placeOrder({
      coin: coin.toUpperCase(),
      isBuy,
      price: marketPrice,
      size: parseFloat(size),
      orderType: "ioc",
      reduceOnly: reduceOnly || undefined,
      userAddress: address,
    });

    printOrderResult(result, coin.toUpperCase(), isBuy, marketPrice, parseFloat(size));
    return;
  }

  const result = await client.placeOrder({
    coin: coin.toUpperCase(),
    isBuy,
    price,
    size: parseFloat(size),
    orderType: orderType as "gtc" | "ioc" | "limit",
    reduceOnly: reduceOnly || undefined,
    userAddress: address,
  });

  printOrderResult(result, coin.toUpperCase(), isBuy, price, parseFloat(size));
}

function printOrderResult(
  result: { success: boolean; oid?: number; status?: string; error?: string | null },
  coin: string,
  isBuy: boolean,
  price: number,
  size: number,
) {
  if (result.success) {
    const side = isBuy ? "\x1b[32mBUY\x1b[0m" : "\x1b[31mSELL\x1b[0m";
    out.success(`Order placed successfully`);
    out.kv("OID", result.oid ?? "-");
    out.kv("Status", result.status ?? "-");
    out.kv("Side", side);
    out.kv("Coin", coin);
    out.kv("Size", size);
    out.kv("Price", price);
  } else {
    out.error(`Order failed: ${result.error || "unknown error"}`);
  }
  console.log();
}

export async function cancelCommand(args: string[]) {
  const oid = args[0];
  if (!oid) {
    out.error("Usage: matrix cancel <oid> --coin <coin> [--address <addr>]");
    process.exit(1);
  }

  const flags = parseFlags(args.slice(1));
  const coin = flags["coin"];
  if (!coin) {
    out.error("--coin is required for cancellation");
    process.exit(1);
  }

  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const result = await client.cancelOrder(parseInt(oid), {
    coin: coin.toUpperCase(),
    userAddress: address,
  });

  if (result.success) {
    out.success(`Order ${result.oid} cancelled (${result.status})`);
  } else {
    out.error("Cancel failed");
  }
}

export async function openOrdersCommand(args: string[]) {
  const flags = parseFlags(args);
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const orders = await client.getOpenOrders(address);

  if (orders.length === 0) {
    out.dim("No open orders.");
    return;
  }

  out.heading(`Open Orders (${orders.length})`);
  out.table(
    ["OID", "Coin", "Side", "Price", "Size", "Orig Size", "Time"],
    orders.map((o) => [
      String(o.oid),
      o.coin,
      out.sideColor(o.side),
      o.limitPx,
      o.sz,
      o.origSz,
      new Date(o.timestamp).toISOString().replace("T", " ").slice(0, 19),
    ]),
  );
  console.log();
}

export async function tpslCommand(args: string[]) {
  const coin = args[0];
  const size = args[1];
  if (!coin || !size) {
    out.error("Usage: matrix tpsl <coin> <size> --long|--short [--tp <price>] [--sl <price>] [--address <addr>]");
    process.exit(1);
  }

  const flags = parseFlags(args.slice(2));
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const isLong = "long" in flags;
  const isShort = "short" in flags;
  if (!isLong && !isShort) {
    out.error("Must specify --long or --short");
    process.exit(1);
  }

  const tp = flags["tp"] ? parseFloat(flags["tp"]) : undefined;
  const sl = flags["sl"] ? parseFloat(flags["sl"]) : undefined;
  if (!tp && !sl) {
    out.error("Must specify at least --tp or --sl");
    process.exit(1);
  }

  const result = await client.placeTpSl({
    coin: coin.toUpperCase(),
    isLong,
    size: parseFloat(size),
    takeProfit: tp,
    stopLoss: sl,
    userAddress: address,
  });

  if (result.success) {
    out.success("TP/SL orders placed");
    if (result.tpOid) out.kv("TP OID", result.tpOid);
    if (result.slOid) out.kv("SL OID", result.slOid);
  } else {
    out.error(`TP/SL failed: ${result.error || "unknown error"}`);
  }
  console.log();
}

export async function leverageCommand(args: string[]) {
  const coin = args[0];
  const lev = args[1];
  if (!coin || !lev) {
    out.error("Usage: matrix leverage <coin> <leverage> [--cross] [--address <addr>]");
    process.exit(1);
  }

  const flags = parseFlags(args.slice(2));
  const client = getClient(true);
  const address = getAddress(flags["address"]);
  const isCross = "cross" in flags;

  const result = await client.setLeverage({
    coin: coin.toUpperCase(),
    leverage: parseInt(lev),
    isCross,
    userAddress: address,
  });

  if (result.success) {
    out.success(`Leverage set: ${result.leverage}x ${result.isCross ? "cross" : "isolated"} on ${coin.toUpperCase()}`);
  }
}
