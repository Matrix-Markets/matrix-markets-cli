#!/usr/bin/env node

import { MatrixApiError } from "matrix-markets-api";
import { configCommand } from "./commands/config";
import { pricesCommand, marketsCommand, bookCommand, candlesCommand } from "./commands/markets";
import { balanceCommand, positionsCommand, fillsCommand, fundingCommand } from "./commands/account";
import { orderCommand, cancelCommand, openOrdersCommand, tpslCommand, leverageCommand } from "./commands/orders";
import { withdrawCommand, transferCommand } from "./commands/transfer";
import { keysCommand } from "./commands/keys";
import { statsCommand, leaderboardCommand, pointsCommand } from "./commands/stats";
import * as out from "./output";

const VERSION = "1.0.0";

function printHelp() {
  console.log(`
\x1b[1mmatrix\x1b[0m — Matrix Markets CLI v${VERSION}

\x1b[1mCONFIGURATION\x1b[0m
  matrix config set-key <apiKey> <apiSecret>     Save API credentials
  matrix config set-address <walletAddress>      Set default wallet address
  matrix config set-url <baseUrl>                Set API base URL
  matrix config show                             Show current config
  matrix config clear                            Clear all config

\x1b[1mMARKET DATA\x1b[0m
  matrix prices                                  All mid prices
  matrix markets                                 List all markets
  matrix book <coin>                             Order book
  matrix candles <coin> [interval]               Candle data (1m/5m/15m/1h/4h/1d)

\x1b[1mTRADING\x1b[0m
  matrix order buy <coin> <size> [--price <px>]  Place buy order
  matrix order sell <coin> <size> [--price <px>] Place sell order
         [--type gtc|ioc] [--reduce-only]
  matrix cancel <oid> --coin <coin>              Cancel order
  matrix orders                                  List open orders
  matrix tpsl <coin> <size> --long|--short       Set TP/SL
         [--tp <price>] [--sl <price>]
  matrix leverage <coin> <leverage> [--cross]    Set leverage

\x1b[1mACCOUNT\x1b[0m
  matrix balance                                 Account balance & margin
  matrix positions                               Open positions
  matrix fills                                   Recent trades
  matrix funding                                 Funding history

\x1b[1mTRANSFERS\x1b[0m
  matrix withdraw <amount> <destination>         Withdraw USDC to Arbitrum
  matrix transfer <amount> <destination>         Transfer to HL user

\x1b[1mAPI KEYS\x1b[0m
  matrix keys create [--label <name>]            Create API key
  matrix keys list                               List API keys
  matrix keys delete <keyId>                     Revoke API key

\x1b[1mPLATFORM\x1b[0m
  matrix stats                                   Platform statistics
  matrix leaderboard                             Trading leaderboard
  matrix points                                  Your points & tier

\x1b[90mAll authenticated commands accept --address <addr> to override the default.\x1b[0m
`);
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const rest = args.slice(1);

  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return;
  }

  if (command === "--version" || command === "-v") {
    console.log(VERSION);
    return;
  }

  try {
    switch (command) {
      case "config":
        await configCommand(rest);
        break;
      case "prices":
        await pricesCommand();
        break;
      case "markets":
        await marketsCommand();
        break;
      case "book":
        await bookCommand(rest);
        break;
      case "candles":
        await candlesCommand(rest);
        break;
      case "order":
        await orderCommand(rest);
        break;
      case "cancel":
        await cancelCommand(rest);
        break;
      case "orders":
        await openOrdersCommand(rest);
        break;
      case "tpsl":
        await tpslCommand(rest);
        break;
      case "leverage":
        await leverageCommand(rest);
        break;
      case "balance":
        await balanceCommand(rest);
        break;
      case "positions":
        await positionsCommand(rest);
        break;
      case "fills":
        await fillsCommand(rest);
        break;
      case "funding":
        await fundingCommand(rest);
        break;
      case "withdraw":
        await withdrawCommand(rest);
        break;
      case "transfer":
        await transferCommand(rest);
        break;
      case "keys":
        await keysCommand(rest);
        break;
      case "stats":
        await statsCommand();
        break;
      case "leaderboard":
        await leaderboardCommand();
        break;
      case "points":
        await pointsCommand(rest);
        break;
      default:
        out.error(`Unknown command: ${command}`);
        console.log("Run `matrix help` for usage.");
        process.exit(1);
    }
  } catch (err) {
    if (err instanceof MatrixApiError) {
      out.error(`${err.message} (${err.status}${err.code ? ` ${err.code}` : ""})`);
    } else if (err instanceof Error) {
      out.error(err.message);
    }
    process.exit(1);
  }
}

main();
