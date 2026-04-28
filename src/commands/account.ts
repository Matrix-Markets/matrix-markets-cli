import { getClient, getAddress } from "../client";
import * as out from "../output";
import { parseFlags } from "../args";

export async function balanceCommand(args: string[]) {
  const flags = parseFlags(args);
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const state = await client.getAccountState(address);
  const s = state.crossMarginSummary;

  out.heading("Account Balance");
  out.kv("Account Value", `$${s.accountValue}`);
  out.kv("Margin Used", `$${s.totalMarginUsed}`);
  out.kv("Notional Position", `$${s.totalNtlPos}`);
  out.kv("Raw USD", `$${s.totalRawUsd}`);
  out.kv("Withdrawable", `$${state.withdrawable}`);
  console.log();
}

export async function positionsCommand(args: string[]) {
  const flags = parseFlags(args);
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const state = await client.getAccountState(address);
  const positions = state.assetPositions.filter(
    (p) => parseFloat(p.position.szi) !== 0,
  );

  if (positions.length === 0) {
    out.dim("No open positions.");
    return;
  }

  out.heading(`Positions (${positions.length})`);
  out.table(
    ["Coin", "Side", "Size", "Entry", "Mark Value", "uPnL", "Leverage", "Liq Price"],
    positions.map((ap) => {
      const p = ap.position;
      const size = parseFloat(p.szi);
      const side = size > 0 ? "LONG" : "SHORT";
      return [
        p.coin,
        side,
        p.szi,
        p.entryPx,
        `$${p.positionValue}`,
        out.pnlColor(p.unrealizedPnl),
        `${p.leverage.value}x ${p.leverage.type}`,
        p.liquidationPx,
      ];
    }),
  );
  console.log();
}

export async function fillsCommand(args: string[]) {
  const flags = parseFlags(args);
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const fills = await client.getFills(address);
  const recent = fills.slice(0, 20);

  if (recent.length === 0) {
    out.dim("No recent fills.");
    return;
  }

  out.heading(`Recent Fills (${recent.length})`);
  out.table(
    ["Time", "Coin", "Side", "Price", "Size", "Fee"],
    recent.map((f) => [
      new Date(f.time).toISOString().replace("T", " ").slice(0, 19),
      f.coin,
      out.sideColor(f.side),
      f.px,
      f.sz,
      `$${f.fee}`,
    ]),
  );
  console.log();
}

export async function fundingCommand(args: string[]) {
  const flags = parseFlags(args);
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const funding = await client.getFunding(address);
  const recent = funding.slice(0, 20);

  if (recent.length === 0) {
    out.dim("No funding history.");
    return;
  }

  out.heading(`Funding History (${recent.length})`);
  out.table(
    ["Time", "Coin", "Payment", "Size", "Rate"],
    recent.map((f) => [
      new Date(f.time).toISOString().replace("T", " ").slice(0, 19),
      f.delta.coin,
      out.pnlColor(f.delta.usdc),
      f.delta.szi,
      f.delta.fundingRate,
    ]),
  );
  console.log();
}
