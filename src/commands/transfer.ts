import { getClient, getAddress } from "../client";
import * as out from "../output";
import { parseFlags } from "../args";

export async function withdrawCommand(args: string[]) {
  const amount = args[0];
  const destination = args[1];
  if (!amount || !destination) {
    out.error("Usage: matrix withdraw <amount> <destination> [--address <addr>]");
    process.exit(1);
  }

  const flags = parseFlags(args.slice(2));
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const result = await client.withdraw({
    userAddress: address,
    destination,
    amount,
  });

  if (result.success) {
    out.success(result.message);
  }
}

export async function transferCommand(args: string[]) {
  const amount = args[0];
  const destination = args[1];
  if (!amount || !destination) {
    out.error("Usage: matrix transfer <amount> <destination> [--address <addr>]");
    process.exit(1);
  }

  const flags = parseFlags(args.slice(2));
  const client = getClient(true);
  const address = getAddress(flags["address"]);

  const result = await client.transfer({
    userAddress: address,
    destination,
    amount,
  });

  if (result.success) {
    out.success(result.message);
  }
}
