import { getClient, getAddress } from "../client";
import * as out from "../output";
import { parseFlags } from "../args";

export async function statsCommand() {
  const client = getClient();
  const result = await client.getStats();

  out.heading("Platform Statistics");
  out.kv("Total Users", result.stats.totalUsers);
  out.kv("Active Users", result.stats.activeUsers);
  out.kv("24h Volume", `$${result.stats.totalVolume24h.toLocaleString()}`);
  out.kv("24h Trades", result.stats.totalTrades24h);
  out.kv("Open Interest", `$${result.stats.totalOpenInterest.toLocaleString()}`);
  out.kv("Total Acct Value", `$${result.stats.totalAccountValue.toLocaleString()}`);

  if (result.markets.length > 0) {
    console.log();
    out.heading("Top Markets");
    out.table(
      ["Coin", "Volume 24h", "Open Interest", "Trades", "Traders"],
      result.markets.slice(0, 10).map((m) => [
        m.coin,
        `$${m.volume24h.toLocaleString()}`,
        `$${m.openInterest.toLocaleString()}`,
        String(m.trades24h),
        String(m.traders),
      ]),
    );
  }
  console.log();
}

export async function leaderboardCommand() {
  const client = getClient();
  const result = await client.getLeaderboard();

  out.heading("Leaderboard");
  out.table(
    ["Rank", "Address", "Acct Value", "PnL", "Volume", "Win Rate"],
    result.leaderboard.slice(0, 20).map((e) => [
      String(e.rank),
      e.walletAddress.slice(0, 8) + "..." + e.walletAddress.slice(-4),
      `$${e.accountValue.toLocaleString()}`,
      out.pnlColor(e.totalPnl.toFixed(2)),
      `$${e.totalVolume.toLocaleString()}`,
      `${e.winRate.toFixed(1)}%`,
    ]),
  );
  console.log();
}

export async function pointsCommand(args: string[]) {
  const flags = parseFlags(args);
  const client = getClient();
  const address = getAddress(flags["address"]);

  const result = await client.getPoints(address);
  const p = result.points;

  out.heading("Points");
  out.kv("Total Points", p.totalPoints);
  out.kv("Claimed", p.claimedPoints);
  out.kv("Available", p.availablePoints);
  out.kv("Tier", p.tier.toUpperCase());
  out.kv("Tier Multiplier", `${p.tierMultiplier}x`);
  out.kv("Maker Vol (30d)", `$${p.makerVolume30d.toLocaleString()}`);
  out.kv("Taker Vol (30d)", `$${p.takerVolume30d.toLocaleString()}`);
  console.log();
}
